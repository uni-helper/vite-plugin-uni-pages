import type { Logger } from 'vite'
import path from 'node:path'
import process from 'node:process'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { evaluateDefinePage, findDefinePageMacro, PageContext, resolveOptions, VitePluginUniPages } from '../packages/core/src'
import { createFixture } from './helpers/fixture'

/**
 * uni-app-x 蒸汽模式的页面支持。
 *
 * 支持范围是蒸汽模式、TypeScript 和 .uvue 页面。不支持 VDOM 模式与 UTS。
 */

interface TransformHook {
  call: (context: { warn: (message: string) => void }, code: string, id: string) => Promise<{ code: string } | null>
}

afterEach(() => {
  vi.unstubAllEnvs()
})

const uvuePage = [
  '<template><view /></template>',
  '<script setup>',
  'import type { PageMeta } from \'./types.mjs\'',
  'const title: string = \'首页\'',
  'definePage({ type: \'home\', style: { navigationBarTitleText: \'首页\' } } satisfies PageMeta)',
  '</script>',
  '',
].join('\n')

describe('uni-app-x options', () => {
  it('defaults to the project-root layout', () => {
    vi.stubEnv('UNI_APP_X', 'true')
    const fixture = createFixture('uni-pages-x-options-')

    const options = resolveOptions({}, fixture.root)

    expect(options.dir).toBe('pages')
    expect(options.outDir).toBe('.')
  })

  it('keeps explicit directory options', () => {
    vi.stubEnv('UNI_APP_X', 'true')
    const fixture = createFixture('uni-pages-x-options-override-')

    const options = resolveOptions({ dir: 'src/pages', outDir: 'src' }, fixture.root)

    expect(options.dir).toBe('src/pages')
    expect(options.outDir).toBe('src')
  })
})

describe('uni-app-x vapor uvue pages', () => {
  it('reads definePage from a TypeScript script without lang in the project root', async () => {
    vi.stubEnv('UNI_APP_X', 'true')
    vi.stubEnv('UNI_APP_X_DOM2', 'true')
    const fixture = createFixture('uni-pages-x-vapor-')
    fixture.writeConfig({})
    fixture.write('pages/index/index.uvue', uvuePage)

    const ctx = new PageContext({ dts: false }, fixture.root, 'app')
    await ctx.updatePagesJSON()

    const pagesJson = fixture.pagesJson(ctx)
    expect(pagesJson.pages?.[0]).toMatchObject({
      path: 'pages/index/index',
      type: 'home',
      style: { navigationBarTitleText: '首页' },
    })
    expect(fixture.read('pages.json')).toContain('pages/index/index')
  })

  it('removes the macro from a uvue page and keeps TypeScript syntax', async () => {
    vi.stubEnv('UNI_APP_X', 'true')
    vi.stubEnv('UNI_APP_X_DOM2', 'true')
    const fixture = createFixture('uni-pages-x-transform-')
    vi.stubEnv('VITE_ROOT_DIR', fixture.root)
    const id = fixture.write('pages/index/index.uvue', uvuePage)
    const warn = vi.fn()
    const plugin = VitePluginUniPages({ dts: false })
    const transform = plugin.transform as unknown as TransformHook

    const result = await transform.call({ warn }, uvuePage, id)

    expect(warn).not.toHaveBeenCalled()
    expect(result?.code).not.toContain('definePage')
    expect(result?.code).toContain('const title: string')
  })

  it('ignores files whose extension only ends with a page extension', async () => {
    vi.stubEnv('UNI_APP_X', 'true')
    vi.stubEnv('UNI_APP_X_DOM2', 'true')
    const fixture = createFixture('uni-pages-x-transform-ext-')
    vi.stubEnv('VITE_ROOT_DIR', fixture.root)
    const warn = vi.fn()
    const plugin = VitePluginUniPages({ dts: false })
    const transform = plugin.transform as unknown as TransformHook

    const result = await transform.call({ warn }, uvuePage, fixture.path('pages/index.notvue'))

    expect(result).toBeNull()
  })

  it('supports TypeScript assertions in the macro argument', async () => {
    const code = [
      '<template><view /></template>',
      '<script setup lang="ts">',
      'definePage({ style: { navigationBarTitleText: \'断言\' } } as const)',
      '</script>',
    ].join('\n')

    const meta = await evaluateDefinePage(code, path.join(process.cwd(), 'virtual.uvue'), 'app', { vapor: true })

    expect(meta).toEqual({
      type: 'page',
      style: { navigationBarTitleText: '断言' },
    })
  })

  it('rejects a uvue page with both setup and plain scripts', async () => {
    const file = path.join(process.cwd(), 'virtual.uvue')
    const code = [
      '<template><view /></template>',
      '<script setup>',
      'definePage({ type: \'home\' })',
      '</script>',
      '<script lang="ts">',
      'export const pageName = \'dual\'',
      '</script>',
    ].join('\n')

    await expect(evaluateDefinePage(code, file, 'app', { vapor: true }))
      .rejects
      .toThrow(/script setup/)

    const errors: unknown[] = []
    const macro = findDefinePageMacro(code, file, {
      vapor: true,
      onParseError: (_block, error) => errors.push(error),
    })

    expect(macro).toBeUndefined()
    expect(errors).toHaveLength(1)
  })

  it('rejects a plain script block in vapor mode', async () => {
    const code = [
      '<template><view /></template>',
      '<script lang="ts">',
      'definePage({ style: { navigationBarTitleText: \'options\' } })',
      '</script>',
    ].join('\n')

    await expect(evaluateDefinePage(code, path.join(process.cwd(), 'virtual.uvue'), 'app', { vapor: true }))
      .rejects
      .toThrow(/script setup/)
  })

  it('rejects uvue pages in VDOM mode', async () => {
    vi.stubEnv('UNI_APP_X', 'true')
    vi.stubEnv('UNI_APP_X_DOM2', undefined)
    const file = path.join(process.cwd(), 'virtual.uvue')
    const plain = [
      '<template><view /></template>',
      '<script setup>',
      'definePage({ style: { navigationBarTitleText: \'vdom\' } })',
      '</script>',
    ].join('\n')
    const typed = [
      '<template><view /></template>',
      '<script setup lang="ts">',
      'definePage({ style: { navigationBarTitleText: \'vdom\' } })',
      '</script>',
    ].join('\n')

    await expect(evaluateDefinePage(plain, file, 'app')).rejects.toThrow(/VDOM/)
    await expect(evaluateDefinePage(typed, file, 'app')).rejects.toThrow(/VDOM/)
  })
})

describe('uni-app-x UTS is not supported', () => {
  const utsCode = [
    '<template><view /></template>',
    '<script setup lang="uts">',
    'definePage({ style: { navigationBarTitleText: \'uts\' } })',
    '</script>',
  ].join('\n')

  it('does not evaluate or find the macro', async () => {
    const file = path.join(process.cwd(), 'virtual.uvue')

    await expect(evaluateDefinePage(utsCode, file, 'app', { vapor: true }))
      .rejects
      .toThrow(/UTS/)

    const errors: unknown[] = []
    const macro = findDefinePageMacro(utsCode, file, {
      vapor: true,
      onParseError: (_block, error) => errors.push(error),
    })

    expect(macro).toBeUndefined()
    expect(errors).toHaveLength(1)
  })

  it('warns and keeps the default page entry during generation', async () => {
    vi.stubEnv('UNI_APP_X', 'true')
    vi.stubEnv('UNI_APP_X_DOM2', 'true')
    const fixture = createFixture('uni-pages-x-uts-')
    fixture.writeConfig({})
    fixture.write('pages/uts/index.uvue', utsCode)

    const ctx = new PageContext({ dts: false }, fixture.root, 'app')
    const warn = vi.fn()
    ctx.setLogger({ warn } as unknown as Logger)
    await ctx.updatePagesJSON()

    const pagesJson = fixture.pagesJson(ctx)
    expect(pagesJson.pages?.find(page => page.path === 'pages/uts/index')).not.toHaveProperty('style')
    expect(warn.mock.calls.map(call => String(call[0])).join('\n')).toContain('UTS')
  })
})
