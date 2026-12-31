import type { PageStyle } from './style'

declare global {
  /**
   * 布局名称注册接口
   *
   * `@uni-helper/vite-plugin-uni-layouts` 生成的声明文件会扩展此接口，以约束页面配置中 `layout` 的可选值；
   * 未安装该插件时此接口为空，`layout` 接受任意字符串
   */
  interface UniHelperUniLayouts {}
}

/**
 * @deprecated 请使用 PageItem
 *
 * pages 数组的元素类型
 */
export interface PageMetaDatum {
  /**
   * 配置页面路径
   */
  path: string

  /**
   * 配置页面窗口表现，配置项参考 [pageStyle](https://uniapp.dcloud.net.cn/collocation/pages#style)
   */
  style?: PageStyle

  /**
   * 当前页面是否需要登录才可以访问，此配置优先级高于 uniIdRouter 下的 needLogin
   *
   * @default false
   */
  needLogin?: boolean

  [x: string]: any
}

/**
 * pages 数组的元素类型
 */
export interface PageItem {
  /**
   * 配置页面路径
   */
  path: string

  /**
   * 配置页面窗口表现，配置项参考 [pageStyle](https://uniapp.dcloud.net.cn/collocation/pages#style)
   */
  style?: PageStyle

  /**
   * 当前页面是否需要登录才可以访问，此配置优先级高于 uniIdRouter 下的 needLogin
   *
   * @default false
   */
  needLogin?: boolean

  /**
   * 页面使用的布局名称，须为 `@uni-helper/vite-plugin-uni-layouts` 扫描到的布局名；
   * 设为 `false` 表示禁用布局。未安装该插件时接受任意字符串
   *
   * @hidden ts-json-schema-generator 暂不支持此条件类型，会错误生成为 boolean 并导致
   * 字符串值校验失败；暂从 schema 中隐藏（未声明字段仍通过索引签名放行）
   */
  layout?: keyof UniHelperUniLayouts extends never ? string | boolean : keyof UniHelperUniLayouts | boolean

  [x: string]: any
}

/**
 * 设置页面路径及窗口表现
 *
 * 文档中为必填，类型上保持可选，插件可由文件扫描自动生成
 */
export type Pages = PageItem[]
