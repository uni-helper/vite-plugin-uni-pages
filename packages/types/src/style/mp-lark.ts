import type { HEXColor, ThemeVar } from '../common'

/**
 * mp-lark 平台通用窗口样式（不含 PCMode）
 */
export interface MpLarkBase {
  /**
   * 导航栏背景颜色，支持 HEX 颜色
   *
   * @default "#000000"
   *
   * @desc iOS、Android
   *
   * @format color
   */
  navigationBarBackgroundColor?: HEXColor | ThemeVar

  /**
   * 导航栏标题、状态栏颜色
   *
   * @default "white"
   *
   * @desc iOS、Android
   */
  navigationBarTextStyle?: 'black' | 'white' | ThemeVar

  /**
   * 导航栏标题文字内容
   *
   * @desc iOS、Android、PC
   */
  navigationBarTitleText?: string

  /**
   * 导航栏透明设置
   *
   * "always" 一直透明
   *
   * "auto" 滑动自适应
   *
   * "none" 不透明
   *
   * @default "none"
   *
   * @desc iOS、Android
   */
  transparentTitle?: 'always' | 'auto' | 'none'

  /**
   * 导航栏样式
   *
   * "default" 默认样式
   *
   * "custom" 自定义导航栏，只保留右上角胶囊按钮
   *
   * @default "default"
   *
   * @desc iOS、Android、PC
   */
  navigationStyle?: 'default' | 'custom'

  /**
   * 窗口的背景色，支持 HEX 颜色
   *
   * @default "#FFFFFF"
   *
   * @desc iOS、Android、PC（3.14.0+）
   *
   * @format color
   */
  backgroundColor?: HEXColor | ThemeVar

  /**
   * 下拉 loading 的样式，仅支持 "dark" / "light"
   *
   * @default "dark"
   *
   * @desc iOS、Android
   */
  backgroundTextStyle?: 'dark' | 'light' | ThemeVar

  /**
   * 顶部窗口的背景色
   *
   * @default "#FFFFFF"
   *
   * @desc iOS
   *
   * @format color
   */
  backgroundColorTop?: HEXColor | ThemeVar

  /**
   * 底部窗口的背景色
   *
   * @default "#FFFFFF"
   *
   * @desc iOS
   *
   * @format color
   */
  backgroundColorBottom?: HEXColor | ThemeVar

  /**
   * 是否开启全局的下拉刷新
   *
   * @default false
   *
   * @desc iOS、Android
   */
  enablePullDownRefresh?: boolean

  /**
   * 页面上拉触底事件触发时距页面底部距离，单位为 px
   *
   * @default 50
   *
   * @desc iOS、Android
   */
  onReachBottomDistance?: number

  [x: string]: any
}

/**
 * 设置编译到 mp-lark 平台的特定样式，配置项参考 <https://open.feishu.cn/document/client-docs/gadget/introduction/global-settings#a172b7dd>
 *
 * 相应的类型是 MpLark
 *
 * @desc 飞书小程序
 */
export interface MpLark extends MpLarkBase {
  /**
   * PCMode 模式下特定的窗口配置，支持的属性与通用 window 配置属性一致，仅当在 ext 内配置了 defaultPages.PCMode 时生效
   *
   * @desc PC（3.14.0+）
   */
  PCMode?: MpLarkBase

  [x: string]: any
}
