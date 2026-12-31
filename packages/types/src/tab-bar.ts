import type { HEXColor, ThemeVar } from './common'

/**
 * tabBar 字体图标配置
 */
export interface TabBarIconFont {
  /**
   * 字库 Unicode 码
   */
  text?: string

  /**
   * 选中后字库 Unicode 码
   */
  selectedText?: string

  /**
   * 字体图标字号，单位为 px
   */
  fontSize?: string

  /**
   * 字体图标颜色
   *
   * @format color
   */
  color?: HEXColor

  /**
   * 字体图标选中颜色
   *
   * @format color
   */
  selectedColor?: HEXColor

  [x: string]: any
}

/**
 * tabBar 项配置
 */
export interface TabBarItem {
  /**
   * 页面路径，必须在 pages 中先定义
   */
  pagePath: string

  /**
   * tab 上按钮文字，在 App 和 H5 平台为非必填，例如中间可放一个没有文字的 + 号图标
   */
  text?: string

  /**
   * 图片路径，icon 大小限制为 40 KB，建议尺寸为 81px × 81px
   *
   * 当 position 为 "top" 时，此参数无效
   *
   * 不支持网络图片，不支持字体图标
   *
   * 支持 `@xxx` 主题变量：微信小程序 darkmode（themeLocation）下可按主题切换图标，
   * uni-app 会原样透传该字段（官方文档表格只标注 String，但 darkmode 场景依赖主题变量）
   */
  iconPath?: string | ThemeVar

  /**
   * 选中时的图片路径，icon 大小限制为 40 KB，建议尺寸为 81px × 81px
   *
   * 当 position 为 "top" 时，此参数无效
   *
   * 不支持网络图片，不支持字体图标
   *
   * 支持 `@xxx` 主题变量，同 iconPath 的 darkmode 说明
   */
  selectedIconPath?: string | ThemeVar

  /**
   * 该项是否显示
   *
   * @default true
   *
   * @desc App (3.2.10+)、H5 (3.2.10+)
   */
  visible?: boolean

  /**
   * 字体图标，优先级高于 iconPath
   *
   * @desc App (3.4.4+)、H5 (3.5.3+)
   */
  iconfont?: TabBarIconFont

  [x: string]: any
}

/**
 * tabBar 中间按钮配置
 */
export interface TabBarMidButton {
  /**
   * 中间按钮的宽度，tabBar 其他项为减去此宽度后平分
   *
   * @default "80px"
   */
  width?: string

  /**
   * 中间按钮的高度，可以大于 tabBar 高度，达到中间凸起的效果
   *
   * @default "50px"
   *
   * @desc uni-app x 为 "80px"
   */
  height?: string

  /**
   * 中间按钮的文字
   */
  text?: string

  /**
   * 中间按钮的图片路径
   */
  iconPath?: string

  /**
   * 图片宽度（高度等比例缩放）
   *
   * @default "24px"
   */
  iconWidth?: string

  /**
   * 中间按钮的背景图片路径
   */
  backgroundImage?: string

  /**
   * 字体图标，优先级高于 iconPath
   *
   * @desc App (3.4.4+)
   */
  iconfont?: TabBarIconFont

  [x: string]: any
}

/**
 * 设置底部 tab 的表现
 */
export interface TabBar {
  /**
   * tab 上的文字默认颜色
   *
   * 文档中为必填，类型上保持可选，便于配置片段与插件自动合并生成
   *
   * @format color
   */
  color?: HEXColor | ThemeVar

  /**
   * tab 上的文字选中时的颜色
   *
   * 文档中为必填，类型上保持可选，便于配置片段与插件自动合并生成
   *
   * @format color
   */
  selectedColor?: HEXColor | ThemeVar

  /**
   * tab 的背景色
   *
   * 文档中为必填，类型上保持可选，便于配置片段与插件自动合并生成
   *
   * @format color
   */
  backgroundColor?: HEXColor | ThemeVar

  /**
   * tabBar 上边框的颜色，仅支持 "black" / "white"
   *
   * "black" 对应 rgba(0, 0, 0, 0.33)，"white" 对应 rgba(255, 255, 255, 0.33)；自定义颜色请使用 uni-app x 的 borderColor
   *
   * @default "black"
   *
   * @desc App 2.3.4+、H5 3.0.0+、微信小程序、小红书小程序、京东小程序
   */
  borderStyle?: 'black' | 'white' | ThemeVar

  /**
   * tabBar 上边框的颜色，优先级高于 borderStyle
   *
   * @desc uni-app x
   *
   * @format color
   */
  borderColor?: HEXColor | ThemeVar

  /**
   * iOS 高斯模糊效果，参考 [使用说明](https://uniapp.dcloud.net.cn/tutorial/app-blureffect.html)
   *
   * @default "none"
   *
   * @desc App 2.4.0+、H5 3.0.0+（只有最新版浏览器才支持）
   */
  blurEffect?: 'dark' | 'extralight' | 'light' | 'none'

  /**
   * 是否开启玻璃效果 tabBar
   *
   * iOS 26 及以上使用系统液态玻璃效果，iOS 26 以下降级为系统毛玻璃效果，启用后仅支持图片图标，不支持 iconfont
   *
   * 鸿蒙平台为开启沉浸光感效果并叠加在页面内容之上，启用后在 7.0.0(26) 之上为沉浸光感效果且为胶囊形态，在 6.1.0(23) 之上为毛玻璃效果且为胶囊形态，在更低版本为普通毛玻璃效果
   *
   * 启用后 tabBar 以悬浮方式覆盖在页面内容上方，页面排版高度包含 tabBar 覆盖区域
   *
   * @default false
   *
   * @desc uni-app x
   */
  glassEffect?: boolean

  /**
   * 鸿蒙平台沉浸光感效果的材质等级
   *
   * @default "adaptive"
   *
   * @desc uni-app x 鸿蒙 6.1.0(23)+
   */
  glassEffectMaterialLevel?: 'exquisite' | 'gentle' | 'smooth' | 'adaptive'

  /**
   * 是否禁用玻璃效果 tabBar 自动上推页面滚动内容
   *
   * @default false
   *
   * @desc uni-app x
   */
  disableGlassSafeAreaAutoFit?: boolean

  /**
   * tab 列表，最少 2 个，最多 5 个
   *
   * 文档中为必填，类型上保持可选，插件可从页面 definePage 中收集并合并
   */
  list?: TabBarItem[]

  /**
   * tab 位置
   *
   * @default "bottom"
   *
   * @desc "top" 仅微信小程序支持
   */
  position?: 'bottom' | 'top'

  /**
   * 文字默认大小
   *
   * @default "10px"
   *
   * @desc App 2.3.4+、H5 3.0.0+
   */
  fontSize?: string

  /**
   * 图标默认宽度（高度等比例缩放）
   *
   * @default "24px"
   *
   * @desc App 2.3.4+、H5 3.0.0+
   */
  iconWidth?: string

  /**
   * 图标和文字的间距
   *
   * @default "3px"
   *
   * @desc App 2.3.4+、H5 3.0.0+
   */
  spacing?: string

  /**
   * tabBar 默认高度
   *
   * @default "50px"
   *
   * @desc App 2.3.4+、H5 3.0.0+
   */
  height?: string

  /**
   * 中间按钮，仅在 list 项为偶数时有效
   *
   * @desc App 2.3.4+、H5 3.0.0+
   */
  midButton?: TabBarMidButton

  /**
   * list 设置 iconfont 属性时，需要指定字体文件路径
   *
   * @desc App 3.4.4+、H5 3.5.3+
   */
  iconfontSrc?: string

  /**
   * 设置背景图片，优先级高于 backgroundColor
   *
   * @desc App
   */
  backgroundImage?: string

  /**
   * 设置 tabBar 的背景图平铺方式
   *
   * "repeat" 背景图片在垂直方向和水平方向平铺
   *
   * "repeat-x" 背景图片在水平方向平铺，垂直方向拉伸
   *
   * "repeat-y" 背景图片在垂直方向平铺，水平方向拉伸
   *
   * "no-repeat" 背景图片在垂直方向和水平方向都拉伸
   *
   * @default "no-repeat"
   *
   * @desc App
   */
  backgroundRepeat?: 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y'

  /**
   * tabBar 上红点颜色
   *
   * @desc App
   *
   * @format color
   */
  redDotColor?: HEXColor | ThemeVar

  /**
   * 是否启用自定义 tabBar
   *
   * @desc 微信小程序、抖音小程序
   */
  custom?: boolean

  /**
   * 是否启用自定义 tabBar，启用后需要在项目根目录创建 customize-tab-bar 目录，参考 <https://opendocs.alipay.com/mini/03jry7>
   *
   * @desc 支付宝小程序
   */
  customize?: boolean

  /**
   * 是否以 Native 模式渲染自定义 tabBar
   *
   * @desc 支付宝小程序
   */
  overlay?: boolean

  [x: string]: any
}
