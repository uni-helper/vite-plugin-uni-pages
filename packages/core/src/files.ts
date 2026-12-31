import type { ResolvedOptions } from './types'
import fs from 'node:fs'
import path from 'node:path'
import lockfile from 'proper-lockfile'
import { escapePath, globSync } from 'tinyglobby'
import { normalizePath } from 'vite'
import { FILE_EXTENSIONS, OUTPUT_NAME } from './constant'
import { debug } from './logger'
import { getPageRules } from './page-rules'

/**
 * 判断是否为路径缺失或中间路径不是目录的文件系统错误
 *
 * @returns 错误码为 ENOENT 或 ENOTDIR 时返回 true，其他错误及空输入返回 false
 */
export function isMissingFsError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error))
    return false
  return error.code === 'ENOENT' || error.code === 'ENOTDIR'
}

/**
 * 获取扫描目录中未被排除的页面文件
 *
 * @param directory - 绝对扫描目录，或相对项目根的目录
 * @param options - 已解析的页面选项，排除规则以其中的项目根为基准
 * @returns 相对扫描目录、使用 `/` 分隔的文件路径
 */
export function getPageFiles(directory: string, options: ResolvedOptions): string[] {
  const absolute = path.resolve(options.root, directory)
  const rules = getPageRules(options)
  if (rules.isExcluded(absolute))
    return []

  const ext = FILE_EXTENSIONS.length > 1
    ? `{${FILE_EXTENSIONS.join(',')}}`
    : (FILE_EXTENSIONS[0] || '')

  const files = globSync(`${escapePath(normalizePath(absolute))}/**/*.${ext}`, {
    ignore: rules.traversalIgnores,
    expandDirectories: false,
    onlyFiles: true,
    cwd: options.root,
  })

  return files
    .map(file => path.resolve(options.root, file))
    .filter(file => !rules.isExcluded(file))
    .map(file => normalizePath(path.relative(absolute, file)))
}

/**
 * 检查文件是否为目标页面文件
 * 判断文件扩展名是否在支持的页面文件类型列表中
 *
 * @param filepath - 文件路径
 * @returns 是否为目标文件
 */
export function isTargetFile(filepath: string): boolean {
  const ext = path.extname(filepath).slice(1)
  return FILE_EXTENSIONS.includes(ext)
}

/**
 * 根据项目根目录与输出目录解析 pages.json 文件路径
 *
 * @param root - 项目根目录
 * @param outDir - 相对 root 的 pages.json 输出目录
 * @returns pages.json 绝对路径
 */
export function resolvePagesJsonPath(root: string, outDir: string): string {
  return path.join(root, outDir, OUTPUT_NAME)
}

/**
 * 确保路径存在且为可读写普通文件。
 *
 * 文件不存在时创建占位文件，占位内容会在下一次生成时被覆盖。
 * 已存在的文件不会被删除或重建，因为删除可能丢失手写内容（在目录可写时，
 * 只读文件同样可被删除）。路径不是普通文件或缺少读写权限时直接报错。
 *
 * @param path - 待检查的文件路径
 * @throws 路径存在但不是普通文件、缺少读写权限，或占位文件创建失败时抛出
 */
export function checkPagesJsonFileSync(path: fs.PathLike): void {
  try {
    fs.accessSync(path, fs.constants.F_OK)
  }
  catch {
    // 文件不存在：创建占位文件。此处失败（父目录缺失、目录不可写）时
    // 带着原始错误中止生成，而不是被吞掉后继续一次残缺的运行
    try {
      fs.writeFileSync(
        path,
        JSON.stringify({
          pages: [
            { path: '' },
          ],
        }, null, 2),
        { encoding: 'utf-8', flag: 'wx' },
      )
      return
    }
    catch (error) {
      // 其他进程可能已经生成完整内容，不能再用占位内容覆盖
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST')
        throw error
    }
  }

  const stats = fs.statSync(path)
  if (!stats.isFile()) {
    throw new Error(`[vite-plugin-uni-pages] ${path} exists but is not a regular file. Remove it manually if it is not needed; the plugin refuses to delete or overwrite it.`)
  }

  try {
    fs.accessSync(path, fs.constants.R_OK | fs.constants.W_OK)
  }
  catch {
    throw new Error(`[vite-plugin-uni-pages] ${path} is not readable and writable. The plugin rewrites pages.json on every run; fix the file permissions (e.g. chmod u+w) or remove the read-only flag. The plugin refuses to delete and recreate the file because that would lose its content.`)
  }
}

/**
 * 进程内按文件路径排序的 FIFO 等待队列。
 *
 * 同进程调用方先在队列中排队，再请求操作系统文件锁，避免并发重试导致
 * 饿死（例如 dev server 启动时大量 `add` 事件同时到达）。OS 锁负责跨进程互斥。
 */
const lockQueues = new Map<string, Promise<unknown>>()

/**
 * 获取文件独占锁后执行任务，任务完成后自动释放锁。
 *
 * 锁覆盖“读取 → 计算 → 写回”完整过程，防止其他进程读到或覆盖写入中的文件。
 * `pages.json` 依赖已有内容中的 `#ifdef` 块进行合并，必须串行化更新。
 *
 * 同进程调用方先通过 `lockQueues` 排队，再请求 OS 锁；重试仅针对跨进程锁竞争。
 *
 * @param path - 要加锁的文件路径
 * @param task - 在锁内运行的异步任务；返回值原样返回给调用方
 * @param retry - 锁被其他进程持有时的重试次数，默认 3
 * @returns `task` 的结果；重试耗尽仍未获锁时返回 `undefined`
 * @throws 权限不足、路径缺失等非竞争错误原样抛出，不重试
 */
export function withFileLock<T>(path: string, task: () => Promise<T>, retry = 3): Promise<T | undefined> {
  // 在前一个任务结束后执行（忽略其成败），保证先入先出；锁定文件路径数量有限，无需清理 Map
  const previous = lockQueues.get(path) ?? Promise.resolve()
  const current = previous
    .catch(() => {})
    .then(() => acquireAndRun(path, task, retry))
  lockQueues.set(path, current)
  return current
}

/** 获取操作系统文件锁后执行任务；若被其他进程持有则等待并重试 */
async function acquireAndRun<T>(path: string, task: () => Promise<T>, retry: number): Promise<T | undefined> {
  for (let attempt = retry; attempt > 0; attempt--) {
    let release: (() => Promise<void>) | undefined
    try {
      // proper-lockfile 4.x 默认在锁文件 10 秒未续期时视为过期并允许接管，
      // 持锁期间每 5 秒续期一次。若进程冻结超过 10 秒导致锁被接管，释放时会抛出错误
      // （onCompromised 默认 throw）。锁内仅执行毫秒级的读写合并，沿用默认参数。
      release = await lockfile.lock(path, { realpath: false })
    }
    catch (error) {
      // 仅对锁竞争（ELOCKED）重试；权限不足、父目录缺失等错误直接抛出并保留原始错误码
      if ((error as NodeJS.ErrnoException).code !== 'ELOCKED')
        throw error
      // 最后一次失败后直接返回 undefined，不再等待
      if (attempt > 1)
        await sleep(500)
      continue
    }

    try {
      return await task()
    }
    finally {
      await release() // 释放文件锁
    }
  }

  debug.error(`${path} Failed to acquire file lock, task aborted`)
  return undefined
}

/**
 * 异步休眠函数
 * @param ms - 休眠毫秒数
 * @returns 指定延时后 resolve 的 Promise
 */
function sleep(ms: number): Promise<void> {
  return new Promise<void>(resolve => setTimeout(resolve, ms))
}
