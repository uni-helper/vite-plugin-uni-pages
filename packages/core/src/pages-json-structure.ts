import type { SubPackage } from '@uni-helper/uni-pages-types'
import type { CommentArray, CommentObject, CommentSymbol, CommentToken } from 'comment-json'
import type { InternalPageItem, InternalPages } from './types'
import { debug } from './logger'
import { isGenerationMarker } from './platform-variants'

/**
 * 把所有首页条目移到最前面，注释跟着条目一起移动。
 *
 * 每个平台可以在自己的 #ifdef 块里声明自己的首页，没被包裹的条目
 * 所有平台都能看到。所以一个平台的首页必须排在它可见的所有条目
 * 之前：把所有首页放到所有非首页条目前面，组内顺序不变，一次满足
 * 所有平台。
 */
export function ensureHomePageFirst(pagesArray: InternalPages | undefined, homePath: string | undefined): void {
  if (!pagesArray || pagesArray.length === 0)
    return

  // 从 pages.json 合并而来的条目可能缺少内部 `type` 标记（手写条目不含该字段）。
  // 当 homePath 的所有变体均无首页标记时，回退为按路径匹配。
  // 扫描生成的条目始终包含 `type` 标记，可直接收集各平台的首页变体。
  const isHome = pagesArray.map((page: InternalPageItem) => page.type === 'home')
  if (homePath && !pagesArray.some((page: InternalPageItem) => page.path === homePath && page.type === 'home')) {
    // 必须标记 homePath 的全部变体；若仅标记首个变体，其余平台的条件块变体
    // 会滞留在非首页条目之后
    pagesArray.forEach((page: InternalPageItem, index: number) => {
      if (page.path === homePath)
        isHome[index] = true
    })
  }

  const homeCount = isHome.filter(Boolean).length
  if (homeCount === 0)
    return

  // 首页已经都在前面了：不用移动，保持输出字节不变
  if (isHome.slice(0, homeCount).every(Boolean))
    return

  const commentArray = pagesArray as unknown as CommentArray<CommentObject>
  const length = pagesArray.length

  // `CommentArray#splice` 移动元素时会"聪明地"重排注释，但它的规则
  // 会把注释挂到错误的条目上（#ifdef/#endif 块和生成标记错位）。
  // 所以先把每个条目的注释记下来、删掉符号，让重排像普通数组一样
  // 干净地执行，最后再把注释按新位置挂回去。
  const beforeTokens: Array<CommentToken[]> = []
  const afterTokens: Array<CommentToken[]> = []
  const afterValueTokens: Array<CommentToken[]> = []
  for (let i = 0; i < length; i++) {
    beforeTokens.push(commentArray[Symbol.for(`before:${i}`) as CommentSymbol] || [])
    afterTokens.push(commentArray[Symbol.for(`after:${i}`) as CommentSymbol] || [])
    afterValueTokens.push(commentArray[Symbol.for(`after-value:${i}`) as CommentSymbol] || [])
    Reflect.deleteProperty(commentArray, Symbol.for(`before:${i}`) as CommentSymbol)
    Reflect.deleteProperty(commentArray, Symbol.for(`after:${i}`) as CommentSymbol)
    Reflect.deleteProperty(commentArray, Symbol.for(`after-value:${i}`) as CommentSymbol)
  }

  // before:0 里混着生成标记和第一个条目自己的注释（比如它的
  // #ifdef 块）：标记留在数组顶部，条目自己的注释跟着条目走
  const markerTokens = beforeTokens[0].filter(isGenerationMarker)
  beforeTokens[0] = beforeTokens[0].filter(token => !isGenerationMarker(token))

  // 稳定分区：首页在前、其余在后，两组内部都保持原来的相对顺序
  const order: number[] = []
  for (let i = 0; i < length; i++) {
    if (isHome[i])
      order.push(i)
  }
  for (let i = 0; i < length; i++) {
    if (!isHome[i])
      order.push(i)
  }
  pagesArray.splice(0, length, ...order.map(i => pagesArray[i]))

  for (let i = 0; i < length; i++) {
    const sourceIndex = order[i]
    const before = i === 0
      ? [
          ...markerTokens,
          ...beforeTokens[sourceIndex],
        ]
      : beforeTokens[sourceIndex]
    if (before.length > 0)
      commentArray[Symbol.for(`before:${i}`) as CommentSymbol] = before
    if (afterTokens[sourceIndex].length > 0)
      commentArray[Symbol.for(`after:${i}`) as CommentSymbol] = afterTokens[sourceIndex]
    if (afterValueTokens[sourceIndex].length > 0)
      commentArray[Symbol.for(`after-value:${i}`) as CommentSymbol] = afterValueTokens[sourceIndex]
  }
}

/**
 * 删除本轮扫描未命中且由插件生成的分包。
 *
 * 保留空分包会在本平台构建产物的 `app.json` 中留下指向不存在目录的 `root`。
 * 手写分包没有生成标记，保持不变。
 *
 * 倒序遍历并先删除条目注释符号再执行 splice，确保 `#ifdef` 块、用户注释及
 * `after-value:i`（`}` 与 `,` 之间的注释）一并移除；`splice` 本身只移动不删除注释。
 */
export function removeStaleSubPackages(subPackagesArray: CommentArray<CommentObject>, staleRoots: readonly string[]): void {
  for (let i = subPackagesArray.length - 1; i >= 0; i--) {
    const existing = subPackagesArray[i] as unknown as SubPackage
    if (!staleRoots.includes(existing.root))
      continue
    debug.subPages(`Removing converged sub-package root: ${existing.root}`)
    Reflect.deleteProperty(subPackagesArray, Symbol.for(`before:${i}`) as CommentSymbol)
    Reflect.deleteProperty(subPackagesArray, Symbol.for(`after:${i}`) as CommentSymbol)
    Reflect.deleteProperty(subPackagesArray, Symbol.for(`after-value:${i}`) as CommentSymbol)
    subPackagesArray.splice(i, 1)
  }
}
