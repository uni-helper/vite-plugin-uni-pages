import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { parse as cjParse } from 'comment-json'
import { afterEach, describe, expect, it, vi } from 'vitest'
import UniPages, {
  createPages,
  evaluateDefinePage,
  findDefinePageMacros,
  PageContext,
} from '../packages/core/src'
import { normalizeConfigPath, PagesConfigLoader } from '../packages/core/src/config-loader'
import { buildConfigWatchPlan, ConfigWatchIndex } from '../packages/core/src/config-watch'
import { writeDeclaration } from '../packages/core/src/declaration'
import { extractTabBarProps } from '../packages/core/src/jsonc-scan'

const tempDirs: string[] = []

function makeTempDir(prefix: string): string {
  const dir = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), prefix)))
  tempDirs.push(dir)
  return dir
}

function writeFile(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content, 'utf-8')
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  for (const dir of tempDirs.splice(0))
    fs.rmSync(dir, { recursive: true, force: true })
})

describe('core pipeline edge cases', () => {
  it('resolveTabBar filters platform-suffixed pages and strips suffix from pagePath and declaration', async () => {
    const root = makeTempDir('uni-pages-tabbar-suffix-')
    writeFile(
      path.join(root, 'src/pages/index.vue'),
      `<script setup lang="ts">definePage({ type: 'home', tabBar: { text: 'Home', index: 0 } })</script><template><view/></template>`,
    )
    writeFile(
      path.join(root, 'src/pages/tabbar.h5.vue'),
      `<script setup lang="ts">definePage({ tabBar: { text: 'H5Tab', index: 1 } })</script><template><view/></template>`,
    )
    writeFile(
      path.join(root, 'src/pages/tabbar.mp-weixin.vue'),
      `<script setup lang="ts">definePage({ tabBar: { text: 'WxTab', index: 1 } })</script><template><view/></template>`,
    )

    const dtsPath = path.join(root, 'uni-pages.d.ts')
    const h5Ctx = new PageContext({ dir: 'src/pages', outDir: 'src', dts: dtsPath }, root, 'h5')
    h5Ctx.withUniPlatform = true
    await h5Ctx.updatePagesJSON()

    expect(h5Ctx.tabBar?.list).toEqual([
      { pagePath: 'pages/index', text: 'Home' },
      { pagePath: 'pages/tabbar', text: 'H5Tab' },
    ])
    const h5Dts = fs.readFileSync(dtsPath, 'utf-8')
    expect(h5Dts).toContain('"/pages/tabbar"')
    expect(h5Dts).not.toContain('tabbar.h5')
    expect(h5Dts).not.toContain('tabbar.mp-weixin')

    const wxCtx = new PageContext({ dir: 'src/pages', outDir: 'src', dts: dtsPath }, root, 'mp-weixin')
    wxCtx.withUniPlatform = true
    await wxCtx.updatePagesJSON()

    expect(wxCtx.tabBar?.list).toEqual([
      { pagePath: 'pages/index', text: 'Home' },
      { pagePath: 'pages/tabbar', text: 'WxTab' },
    ])
  })

  it('setHomePage matches suffixed-only home pages and preserves home type when suffixed page overrides base', async () => {
    const onlySuffixedRoot = makeTempDir('uni-pages-home-suffix-only-')
    writeFile(
      path.join(onlySuffixedRoot, 'src/pages/about.vue'),
      `<template><view>about</view></template>`,
    )
    writeFile(
      path.join(onlySuffixedRoot, 'src/pages/index.h5.vue'),
      `<script setup lang="ts">definePage({ style: { navigationBarTitleText: 'H5 Home' } })</script><template><view/></template>`,
    )

    const warn = vi.fn()
    const ctx1 = new PageContext({
      dir: 'src/pages',
      outDir: 'src',
      homePage: ['pages/index'],
      dts: false,
    }, onlySuffixedRoot, 'h5')
    ctx1.withUniPlatform = true
    ctx1.setLogger({ warn } as unknown as NonNullable<PageContext['logger']>)
    await ctx1.updatePagesJSON()

    expect(warn).not.toHaveBeenCalled()
    expect(ctx1.pageMetaData[0]).toMatchObject({ path: 'pages/index', type: 'home' })
    const pagesJson1 = cjParse(fs.readFileSync(path.join(onlySuffixedRoot, 'src/pages.json'), 'utf-8')) as unknown as { pages: Array<{ path: string, type?: string }> }
    expect(pagesJson1.pages[0].path).toBe('pages/index')
    expect(pagesJson1.pages[0].type).toBe('home')

    const overrideRoot = makeTempDir('uni-pages-home-suffix-override-')
    writeFile(
      path.join(overrideRoot, 'src/pages/about.vue'),
      `<template><view>about</view></template>`,
    )
    writeFile(
      path.join(overrideRoot, 'src/pages/index.vue'),
      `<script setup lang="ts">definePage({ style: { navigationBarTitleText: 'Base' } })</script><template><view/></template>`,
    )
    writeFile(
      path.join(overrideRoot, 'src/pages/index.h5.vue'),
      `<script setup lang="ts">definePage({ style: { navigationBarTitleText: 'H5 Override' } })</script><template><view/></template>`,
    )

    const ctx2 = new PageContext({
      dir: 'src/pages',
      outDir: 'src',
      homePage: ['pages/index'],
      dts: false,
    }, overrideRoot, 'h5')
    ctx2.withUniPlatform = true
    await ctx2.updatePagesJSON()

    expect(ctx2.pageMetaData[0]).toMatchObject({
      path: 'pages/index',
      type: 'home',
      style: { navigationBarTitleText: 'H5 Override' },
    })
  })

  it('transform removes every top-level definePage call across <script> and <script setup>', async () => {
    const code = [
      '<script lang="ts">',
      'definePage({ style: { navigationBarTitleText: "from script" } })',
      'export const fromPlain = 1',
      '</script>',
      '<script setup lang="ts">',
      'definePage({ style: { navigationBarTitleText: "from setup" } })',
      'const fromSetup = 2',
      '</script>',
      '<template><view /></template>',
    ].join('\n')

    expect(findDefinePageMacros(code, 'dual.vue')).toHaveLength(2)

    const plugin = UniPages({ dts: false })
    const warn = vi.fn()
    const transform = plugin.transform as (code: string, id: string) => Promise<{ code: string } | null>
    const result = await transform.call({
      warn,
    }, code, 'dual.vue')

    expect(result).not.toBeNull()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(result!.code).not.toContain('definePage(')
    expect(result!.code).toContain(';')
    expect(result!.code).toContain('export const fromPlain = 1')
    expect(result!.code).toContain('const fromSetup = 2')

    const asiCode = '<script setup lang="ts">\nconst a = 1\ndefinePage({})\nconst b = 2\n</script>'
    const asiResult = await transform.call({
      warn: vi.fn(),
    }, asiCode, 'asi.vue')
    expect(asiResult?.code).toContain('const a = 1\n;\nconst b = 2')
  })

  it('resolveTabBar does not mutate pagesGlobConfig.tabBar.list and deduplicates pagePath', async () => {
    const root = makeTempDir('uni-pages-tabbar-immut-')
    const tab1 = path.join(root, 'src/pages/tab1.vue')
    const tab2 = path.join(root, 'src/pages/tab2.vue')
    writeFile(tab1, `<script setup lang="ts">definePage({ tabBar: { pagePath: 'pages/shared', text: 'First', index: 1 } })</script><template><view/></template>`)
    writeFile(tab2, `<script setup lang="ts">definePage({ tabBar: { pagePath: 'pages/shared', text: 'Second', index: 2 } })</script><template><view/></template>`)

    const configList = [
      { pagePath: 'pages/index', text: 'Index' },
    ]
    const ctx = new PageContext({ dir: 'src/pages', outDir: 'src', dts: false }, root, 'h5')
    ctx.pagesGlobConfig = {
      tabBar: {
        list: configList,
      },
    }
    await ctx.scanAndMerge()

    const firstTabBar = await ctx.resolveTabBar()
    expect(firstTabBar?.list).toEqual([
      { pagePath: 'pages/index', text: 'Index' },
      { pagePath: 'pages/shared', text: 'First' },
    ])
    // Original config array must remain untouched
    expect(configList).toEqual([
      { pagePath: 'pages/index', text: 'Index' },
    ])

    // Remove tabBar from both pages and verify stale entries do not stick
    writeFile(tab1, `<template><view/></template>`)
    writeFile(tab2, `<template><view/></template>`)
    for (const page of ctx.pages.values())
      page.invalidate()
    await ctx.scanAndMerge()

    const secondTabBar = await ctx.resolveTabBar()
    expect(secondTabBar?.list).toEqual([
      { pagePath: 'pages/index', text: 'Index' },
    ])
    expect(secondTabBar?.list).not.toBe(configList)
  })

  it('starting without pages.config.* registers candidate paths including extensionless sources', async () => {
    const root = makeTempDir('uni-pages-missing-config-')
    const loader = new PagesConfigLoader(root)
    const loaded = await loader.load([
      { files: 'pages.config' },
      { files: 'config/custom-pages', extensions: [] },
    ])

    expect(loaded.sources).toEqual([])
    const plan = buildConfigWatchPlan({
      root,
      artifactDirectory: loader.artifactDirectory,
      sourcePaths: loader.watchInput.sources,
      dependencyPaths: loader.watchInput.dependencies,
      recoveryCandidates: loader.watchInput.recoveryCandidates,
      recoveryDirectories: loader.watchInput.recoveryDirectories,
    })
    const index = new ConfigWatchIndex(root, loader.artifactDirectory)
    index.update(plan)

    expect(index.match(path.join(root, 'pages.config.ts'), [])).toBe(normalizeConfigPath('pages.config.ts', root))
    expect(index.match(path.join(root, 'config/custom-pages'), [])).toBe(normalizeConfigPath('config/custom-pages', root))
  })

  it('mergePageMetaDataArray shallow-merges style from definePage and pages.config.ts without mutating inputs', async () => {
    const root = makeTempDir('uni-pages-style-merge-')
    writeFile(
      path.join(root, 'src/pages/index.vue'),
      `<script setup lang="ts">definePage({ style: { navigationBarTitleText: 'From Page', enablePullDownRefresh: true } })</script><template><view/></template>`,
    )

    const configStyle = { navigationBarTitleText: 'From Config' }
    const ctx = new PageContext({ dir: 'src/pages', outDir: 'src', dts: false }, root, 'h5')
    ctx.pagesGlobConfig = {
      pages: [
        { path: 'pages/index', style: configStyle },
      ],
    }
    await ctx.scanAndMerge()

    expect(ctx.pageMetaData[0].style).toEqual({
      navigationBarTitleText: 'From Config',
      enablePullDownRefresh: true,
    })
    expect(configStyle).toEqual({ navigationBarTitleText: 'From Config' })
  })

  it('evaluateDefinePage exposes process.env and times out hanging async macros', async () => {
    vi.stubEnv('UNI_PAGES_TEST_TITLE', 'FromProcessEnv')
    const envCode = [
      '<script setup lang="ts">',
      'definePage({ style: { navigationBarTitleText: process.env.UNI_PAGES_TEST_TITLE } })',
      '</script>',
    ].join('\n')

    const envMeta = await evaluateDefinePage(envCode, path.join(process.cwd(), 'env.vue'), 'h5')
    expect(envMeta).toEqual({
      type: 'page',
      style: { navigationBarTitleText: 'FromProcessEnv' },
    })

    const hangingCode = [
      '<script setup lang="ts">',
      'definePage(async () => new Promise(() => {}))',
      '</script>',
    ].join('\n')

    await expect(evaluateDefinePage(hangingCode, path.join(process.cwd(), 'hang.vue'), 'h5'))
      .rejects
      .toThrow(/EXEC SCRIPT TIMEOUT/)
  }, 5000)

  it('@uni-helper/pages-json-schema resolves from both ESM and CJS entry points', async () => {
    // Dynamic import exercises the published ESM entry point boundary at runtime
    const esmModule = await import('../packages/schema/index.mjs')
    const esmSchema = esmModule.default
    expect(esmSchema.$ref).toBe('#/definitions/PagesConfig')
    expect(esmSchema.definitions).toBeTypeOf('object')

    const req = createRequire(import.meta.url)
    const cjsSchema = req('../packages/schema/index.cjs')
    expect(cjsSchema.$ref).toBe('#/definitions/PagesConfig')
    expect(cjsSchema).toEqual(esmSchema)
  })

  it('onAfterMergePageMetaData receives platform-filtered and deduplicated final pages', async () => {
    const root = makeTempDir('uni-pages-hook-timing-')
    writeFile(path.join(root, 'src/pages/index.vue'), `<template><view/></template>`)
    writeFile(path.join(root, 'src/pages/only.h5.vue'), `<template><view/></template>`)
    writeFile(path.join(root, 'src/pages/only.mp-weixin.vue'), `<template><view/></template>`)

    let hookPaths: string[] = []
    const ctx = new PageContext({
      dir: 'src/pages',
      outDir: 'src',
      dts: false,
      onAfterMergePageMetaData: (pages) => {
        hookPaths = pages.map(page => page.path)
      },
    }, root, 'h5')
    ctx.withUniPlatform = true
    await ctx.updatePagesJSON()

    expect(hookPaths).toEqual(['pages/index', 'pages/only'])
    const written = cjParse(fs.readFileSync(path.join(root, 'src/pages.json'), 'utf-8')) as unknown as { pages: Array<{ path: string }> }
    expect(written.pages.map(page => page.path)).toEqual(hookPaths)
  })

  it('writeDeclaration retries transient EPERM errors', async () => {
    const root = makeTempDir('uni-pages-dts-eperm-')
    const dtsPath = path.join(root, 'uni-pages.d.ts')
    let attempts = 0
    const renameSpy = vi.spyOn(fs, 'rename').mockImplementation(((oldPath: fs.PathLike, newPath: fs.PathLike, callback: fs.NoParamCallback) => {
      attempts++
      if (attempts < 3) {
        const error = Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM' })
        queueMicrotask(() => callback(error))
        return
      }
      fs.renameSync(oldPath, newPath)
      queueMicrotask(() => callback(null))
    }) as typeof fs.rename)

    await writeDeclaration({
      pages: [
        { path: 'pages/index', type: 'home' },
      ],
      subPackages: [],
    }, dtsPath)

    renameSpy.mockRestore()
    expect(attempts).toBe(3)
    expect(fs.readFileSync(dtsPath, 'utf-8')).toContain('"/pages/index"')
  })

  it('createPages respects mergePages: false and applies platform suffix filtering', async () => {
    const root = makeTempDir('uni-pages-create-pages-')
    writeFile(path.join(root, 'src/pages/index.vue'), `<template><view/></template>`)
    writeFile(path.join(root, 'src/pages/only.h5.vue'), `<template><view/></template>`)
    writeFile(path.join(root, 'src/pages/only.mp-weixin.vue'), `<template><view/></template>`)

    const noMergeCtx = await createPages({ dir: 'src/pages', outDir: 'src', mergePages: false }, { root, platform: 'h5' })
    expect(noMergeCtx.pages.size).toBe(0)
    expect(noMergeCtx.pageMetaData).toEqual([])

    const platformCtx = new PageContext({ dir: 'src/pages', outDir: 'src' }, root, 'h5')
    platformCtx.withUniPlatform = true
    await platformCtx.scanAndMerge()
    expect(platformCtx.pageMetaData.map(page => page.path)).toEqual(['pages/index', 'pages/only'])
  })

  it('setHomePage keeps relative order stable for multiple home pages', async () => {
    const root = makeTempDir('uni-pages-home-sort-')
    writeFile(path.join(root, 'src/pages/a.vue'), `<template><view/></template>`)
    writeFile(path.join(root, 'src/pages/home-1.vue'), `<script setup lang="ts">definePage({ type: 'home' })</script><template><view/></template>`)
    writeFile(path.join(root, 'src/pages/b.vue'), `<template><view/></template>`)
    writeFile(path.join(root, 'src/pages/home-2.vue'), `<script setup lang="ts">definePage({ type: 'home' })</script><template><view/></template>`)

    const ctx = new PageContext({ dir: 'src/pages', outDir: 'src', dts: false }, root, 'h5')
    await ctx.scanAndMerge()

    const homes = ctx.pageMetaData.filter(page => page.type === 'home').map(page => page.path)
    const others = ctx.pageMetaData.filter(page => page.type !== 'home').map(page => page.path)
    expect(homes).toEqual(['pages/home-1', 'pages/home-2'])
    expect(ctx.pageMetaData.map(page => page.path)).toEqual([
      ...homes,
      ...others,
    ])
  })

  it('page.read resets changed flag on parse error and failed incremental write retries on next save', async () => {
    const root = makeTempDir('uni-pages-incremental-retry-')
    const pageFile = path.join(root, 'src/pages/index.vue')
    writeFile(pageFile, `<script setup lang="ts">definePage({ style: { navigationBarTitleText: 'A' } })</script><template><view/></template>`)

    const onBeforeLoadUserConfig = vi.fn()
    let failNextWrite = false
    const ctx = new PageContext({
      dir: 'src/pages',
      outDir: 'src',
      dts: false,
      onBeforeLoadUserConfig,
      onBeforeWriteFile: () => {
        if (failNextWrite) {
          failNextWrite = false
          throw new Error('transient fail')
        }
      },
    }, root, 'h5')
    ctx.setLogger({
      warn: vi.fn(),
      error: vi.fn(),
    } as unknown as NonNullable<PageContext['logger']>)
    await ctx.updatePagesJSON()
    expect(onBeforeLoadUserConfig).toHaveBeenCalledTimes(1)

    // Syntax error after initial read must not trigger full config reload
    writeFile(pageFile, `<script setup lang="ts">definePage({ style: { navigationBarTitleText: })</script><template><view/></template>`)
    await ctx.updatePagesJSON(pageFile)
    expect(onBeforeLoadUserConfig).toHaveBeenCalledTimes(1)

    // Valid edit B followed by transient write failure must retry cleanly
    writeFile(pageFile, `<script setup lang="ts">definePage({ style: { navigationBarTitleText: 'B' } })</script><template><view/></template>`)
    failNextWrite = true
    await expect(ctx.updatePagesJSON(pageFile)).rejects.toThrow('transient fail')

    await ctx.updatePagesJSON(pageFile)
    const written = cjParse(fs.readFileSync(path.join(root, 'src/pages.json'), 'utf-8')) as unknown as { pages: Array<{ style?: { navigationBarTitleText?: string } }> }
    expect(written.pages[0].style?.navigationBarTitleText).toBe('B')
  })

  it('configWatchIndex does not set expanded when only recovery candidates are added', () => {
    const root = makeTempDir('uni-pages-watch-expanded-')
    const artifactDirectory = normalizeConfigPath('.cache/uni-pages', root)
    const index = new ConfigWatchIndex(root, artifactDirectory)

    index.update(buildConfigWatchPlan({
      root,
      artifactDirectory,
      sourcePaths: [
        path.join(root, 'pages.config.ts'),
      ],
      dependencyPaths: [],
      recoveryCandidates: [],
    }))
    index.update(buildConfigWatchPlan({
      root,
      artifactDirectory,
      sourcePaths: [],
      dependencyPaths: [],
      recoveryCandidates: [
        path.join(root, 'pages.config.mts'),
        path.join(root, 'pages.config.mjs'),
      ],
    }))

    expect(index.consumeExpanded()).toBe(false)
    expect(index.match(path.join(root, 'pages.config.mjs'), [])).toBe(normalizeConfigPath('pages.config.mjs', root))

    index.update(buildConfigWatchPlan({
      root,
      artifactDirectory,
      sourcePaths: [
        path.join(root, 'pages.config.ts'),
      ],
      dependencyPaths: [
        path.join(root, 'config/helper.ts'),
      ],
      recoveryCandidates: [],
    }))
    expect(index.consumeExpanded()).toBe(true)
  })

  it('extractTabBarProps stops unquoted literals before inline comments without whitespace', () => {
    const content = [
      '{',
      '  "pages": [],',
      '  "tabBar": {',
      '    // #ifdef MP-WEIXIN',
      '    "custom": true// #endif',
      '    ,"color": "#333333",',
      '    "list": []',
      '  }',
      '}',
    ].join('\n')
    const extracted = extractTabBarProps(content)
    const customProp = extracted?.get('custom')?.[0]
    const colorProp = extracted?.get('color')?.[0]
    expect((customProp?.value as { valueOf: () => unknown } | undefined)?.valueOf()).toBe(true)
    expect(customProp?.condition).toBe('#ifdef MP-WEIXIN')
    expect(customProp?.afterComments.some(comment => comment.includes('#endif'))).toBe(true)
    expect(colorProp?.condition).toBeNull()
  })

  it('evaluateDefinePage keeps module.exports linked to exports in VM context', async () => {
    const code = [
      '<script setup lang="ts">',
      'definePage(() => ({ style: { navigationBarTitleText: String((module as any).exports === exports) } }))',
      '</script>',
    ].join('\n')
    const meta = await evaluateDefinePage(code, path.join(process.cwd(), 'exports.vue'), 'h5')
    expect(meta).toMatchObject({
      style: { navigationBarTitleText: 'true' },
    })
  })
})
