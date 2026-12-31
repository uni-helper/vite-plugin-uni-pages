import type { AnimationType, HEXColor, ThemeVar, TransparentColor } from '../common'
import type { AppHarmony } from './app-harmony'
import type { AppPlus } from './app-plus'
import type { H5 } from './h5'
import type { MpAlipay } from './mp-alipay'
import type { MpBaidu } from './mp-baidu'
import type { MpHarmony } from './mp-harmony'
import type { MpJd } from './mp-jd'
import type { MpKuaishou } from './mp-kuaishou'
import type { MpLark } from './mp-lark'
import type { MpQq } from './mp-qq'
import type { MpToutiao } from './mp-toutiao'
import type { MpWeixin } from './mp-weixin'
import type { MpXhs } from './mp-xhs'

export type { AppHarmony } from './app-harmony'
export type { AppPlus } from './app-plus'
export type { H5 } from './h5'
export type { MpAlipay } from './mp-alipay'
export type { MpBaidu } from './mp-baidu'
export type { MpHarmony } from './mp-harmony'
export type { MpJd } from './mp-jd'
export type { MpKuaishou } from './mp-kuaishou'
export type { MpLark } from './mp-lark'
export type { MpQq } from './mp-qq'
export type { MpToutiao } from './mp-toutiao'
export type { MpWeixin } from './mp-weixin'
export type { MpXhs } from './mp-xhs'

/**
 * globalStyle 与 pageStyle 共有的配置项
 */
interface BaseStyle {
  /**
   * 导航栏背景颜色（同状态栏背景色），支持 HEX 颜色，App 与 Web 支持 "transparent"
   *
   * @desc App 与 H5 为 #F8F8F8，小程序平台请参考相应小程序文档
   *
   * @format color
   */
  'navigationBarBackgroundColor'?: HEXColor | ThemeVar | TransparentColor

  /**
   * 导航栏标题颜色及状态栏前景颜色，仅支持 "black" / "white"
   *
   * @default "black"
   */
  'navigationBarTextStyle'?: 'black' | 'white' | ThemeVar

  /**
   * 导航栏标题文字内容
   */
  'navigationBarTitleText'?: string

  /**
   * 导航栏样式，仅支持 "default" / "custom"
   *
   * "custom" 即取消默认的原生导航栏，详见 [使用注意](https://uniapp.dcloud.net.cn/collocation/pages#customnav)
   *
   * @default "default"
   *
   * @desc 微信小程序 7.0+、百度小程序、H5、App（2.0.3+）、小红书小程序
   */
  'navigationStyle'?: 'default' | 'custom'

  /**
   * 下拉显示出来的窗口的背景色，支持 HEX 颜色，App 与 Web 支持 "transparent"
   *
   * @default "#ffffff"
   *
   * @desc globalStyle：微信小程序、小红书小程序；page style：微信小程序、百度小程序、抖音小程序、飞书小程序、京东小程序
   *
   * @format color
   */
  'backgroundColor'?: HEXColor | ThemeVar | TransparentColor

  /**
   * 下拉 loading 的样式，仅支持 "dark" / "light"
   *
   * @default "dark"
   *
   * @desc 微信小程序
   */
  'backgroundTextStyle'?: 'dark' | 'light' | ThemeVar

  /**
   * 是否开启下拉刷新，详见 [页面生命周期](https://uniapp.dcloud.net.cn/tutorial/page.html#lifecycle)
   *
   * @default false
   */
  'enablePullDownRefresh'?: boolean

  /**
   * 页面上拉触底事件触发时距页面底部距离，单位为 px，详见 [页面生命周期](https://uniapp.dcloud.net.cn/tutorial/page.html#lifecycle)
   *
   * @default 50
   */
  'onReachBottomDistance'?: number

  /**
   * 顶部窗口的背景色（bounce 回弹区域），支持 HEX 颜色
   *
   * @default "#ffffff"
   *
   * @desc 仅 iOS 平台
   *
   * @format color
   */
  'backgroundColorTop'?: HEXColor | ThemeVar

  /**
   * 底部窗口的背景色（bounce 回弹区域），支持 HEX 颜色
   *
   * @default "#ffffff"
   *
   * @desc 仅 iOS 平台
   *
   * @format color
   */
  'backgroundColorBottom'?: HEXColor | ThemeVar

  /**
   * 导航栏图片地址（替换当前文字标题）
   *
   * 支付宝小程序内必须使用 HTTPS 图片链接地址
   *
   * @desc 支付宝小程序、H5、App
   */
  'titleImage'?: string

  /**
   * 导航栏整体（前景、背景）透明设置，仅支持 "always" / "auto" / "none"
   *
   * "always" 一直透明
   *
   * "auto" 滑动自适应
   *
   * "none" 不透明
   *
   * @default "none"
   *
   * @desc 支付宝小程序、H5、App
   */
  'transparentTitle'?: 'always' | 'auto' | 'none'

  /**
   * 导航栏点击穿透
   *
   * @default "NO"
   *
   * @desc 支付宝小程序、H5
   */
  'titlePenetrate'?: 'YES' | 'NO'

  /**
   * 是否允许向下拉拽
   *
   * @default "YES"
   *
   * @desc 支付宝小程序
   */
  'allowsBounceVertical'?: 'YES' | 'NO'

  /**
   * 是否隐藏系统顶部状态栏
   *
   * @default false
   *
   * @desc uni-app x App
   */
  'hideStatusBar'?: boolean

  /**
   * 点击系统状态栏滚动条是否返回顶部
   *
   * @default false
   *
   * @desc uni-app x App
   */
  'enableBackToTop'?: boolean

  /**
   * 是否开启回弹效果，优先级高于 allowsBounceVertical
   *
   * @default false
   *
   * @desc uni-app x App
   */
  'bounces'?: boolean

  /**
   * Android 平台是否开启弹簧回弹效果
   *
   * @default false
   *
   * @desc uni-app x App-Android
   */
  'androidOverscroll'?: boolean

  /**
   * Android 平台下拉刷新前景颜色，支持 HEX 颜色
   *
   * @desc uni-app x App-Android
   *
   * @format color
   */
  'androidRefresherColor'?: HEXColor | ThemeVar

  /**
   * 是否隐藏系统底部导航栏
   *
   * 与 hideStatusBar 同时开启可实现页面全屏
   *
   * @default false
   *
   * @desc uni-app x App
   */
  'hideBottomNavigationIndicator'?: boolean

  /**
   * 页面内容是否可以渲染到虚拟按键区域
   *
   * @default false
   *
   * @desc uni-app x App-Android 4.41+
   */
  'androidThreeButtonNavigationTranslucent'?: boolean

  /**
   * 虚拟按键区域背景色，支持 HEX 颜色或 "transparent"
   *
   * @desc uni-app x App-Android
   *
   * @format color
   */
  'androidThreeButtonNavigationBackgroundColor'?: HEXColor | ThemeVar | TransparentColor

  /**
   * 虚拟按键区域前景色，仅支持 "black" / "white"
   *
   * @desc uni-app x App-Android
   */
  'androidThreeButtonNavigationStyle'?: 'black' | 'white' | ThemeVar

  /**
   * 设置编译到 App 平台的特定样式，配置项参考 [app-plus](https://uniapp.dcloud.net.cn/collocation/pages#app-plus)
   *
   * 相应的类型是 AppPlus
   *
   * @desc App
   */
  'app-plus'?: AppPlus

  /**
   * 设置编译到 App（Harmony）平台的特定样式，配置项参考 [app-harmony](https://uniapp.dcloud.net.cn/collocation/pages#app-harmony)
   *
   * 相应的类型是 AppHarmony
   *
   * @desc App（Harmony）
   */
  'app-harmony'?: AppHarmony

  /**
   * 设置编译到 H5 平台的特定样式，配置项参考 [H5](https://uniapp.dcloud.net.cn/collocation/pages#h5)
   *
   * 相应的类型是 H5
   *
   * @desc H5
   */
  'h5'?: H5

  /**
   * 设置编译到 mp-alipay 平台的特定样式，配置项参考 [MP-ALIPAY](https://uniapp.dcloud.net.cn/collocation/pages#mp-alipay)
   *
   * 相应的类型是 MpAlipay
   *
   * @desc 支付宝小程序
   */
  'mp-alipay'?: MpAlipay

  /**
   * 设置编译到 mp-weixin 平台的特定样式，配置项参考 [MP-WEIXIN](https://uniapp.dcloud.net.cn/collocation/pages#mp-weixin)
   *
   * 相应的类型是 MpWeixin
   *
   * @desc 微信小程序
   */
  'mp-weixin'?: MpWeixin

  /**
   * 设置编译到 mp-baidu 平台的特定样式，配置项参考 [MP-BAIDU](https://uniapp.dcloud.net.cn/collocation/pages.html#mp-baidu)
   *
   * 相应的类型是 MpBaidu
   *
   * @desc 百度小程序
   */
  'mp-baidu'?: MpBaidu

  /**
   * 设置编译到 mp-toutiao 平台的特定样式
   *
   * 相应的类型是 MpToutiao
   *
   * @desc 抖音小程序
   */
  'mp-toutiao'?: MpToutiao

  /**
   * 设置编译到 mp-lark 平台的特定样式
   *
   * 相应的类型是 MpLark
   *
   * @desc 飞书小程序
   */
  'mp-lark'?: MpLark

  /**
   * 设置编译到 mp-qq 平台的特定样式
   *
   * 相应的类型是 MpQq
   *
   * @desc QQ 小程序
   */
  'mp-qq'?: MpQq

  /**
   * 设置编译到 mp-kuaishou 平台的特定样式
   *
   * 相应的类型是 MpKuaishou
   *
   * @desc 快手小程序
   */
  'mp-kuaishou'?: MpKuaishou

  /**
   * 设置编译到 mp-jd 平台的特定样式
   *
   * 相应的类型是 MpJd
   *
   * @desc 京东小程序
   */
  'mp-jd'?: MpJd

  /**
   * 设置编译到 mp-xhs 平台的特定样式
   *
   * 相应的类型是 MpXhs
   *
   * @desc 小红书小程序
   */
  'mp-xhs'?: MpXhs

  /**
   * 设置编译到 mp-harmony 平台的特定样式
   *
   * 相应的类型是 MpHarmony
   *
   * @desc 鸿蒙元服务
   */
  'mp-harmony'?: MpHarmony

  /**
   * 引用小程序组件，详见 [小程序组件](https://uniapp.dcloud.net.cn/tutorial/miniprogram-subject.html#%E5%B0%8F%E7%A8%8B%E5%BA%8F%E8%87%AA%E5%AE%9A%E4%B9%89%E7%BB%84%E4%BB%B6%E6%94%AF%E6%8C%81)
   *
   * @desc App、微信小程序、支付宝小程序、百度小程序、京东小程序
   */
  'usingComponents'?: Record<string, string>

  /**
   * 当存在 leftWindow 时，默认是否显示 leftWindow，详见 [leftWindow](https://uniapp.dcloud.net.cn/collocation/pages.html#leftwindow)
   *
   * @default true
   *
   * @desc H5、Web（uni-app x）
   */
  'leftWindow'?: boolean

  /**
   * 当存在 topWindow 时，默认是否显示 topWindow，详见 [topWindow](https://uniapp.dcloud.net.cn/collocation/pages.html#topwindow)
   *
   * @default true
   *
   * @desc H5、Web（uni-app x）
   */
  'topWindow'?: boolean

  /**
   * 当存在 rightWindow 时，默认是否显示 rightWindow，详见 [rightWindow](https://uniapp.dcloud.net.cn/collocation/pages.html#rightwindow)
   *
   * @default true
   *
   * @desc H5、Web（uni-app x）
   */
  'rightWindow'?: boolean

  /**
   * 当浏览器可见区域宽度大于 maxWidth 时两侧留白，当小于等于 maxWidth 时页面铺满，单位为 px
   *
   * 不同页面支持配置不同的 maxWidth
   *
   * maxWidth = leftWindow（可选）+ page（页面主体）+ rightWindow（可选）
   *
   * 使用时，页面内 fixed 元素需要使用 --window-left 和 --window-right 来保证布局位置正确
   *
   * @desc H5（2.9.9+）
   */
  'maxWidth'?: number

  /**
   * 是否启用 ucss 样式覆盖
   *
   * @default true
   *
   * @desc uni-app x 微信小程序
   */
  'enableUcssReset'?: boolean
}

/**
 * globalStyle 节点的类型，用于设置应用的状态栏、导航条、标题、窗口背景色等
 */
export interface GlobalStyle extends BaseStyle {
  /**
   * 页面容器背景色，支持 HEX 颜色，App 与 Web 支持 "transparent"
   *
   * @default "#ffffff"
   *
   * @desc App、H5、小程序
   *
   * @format color
   */
  backgroundColorContent?: HEXColor | ThemeVar | TransparentColor

  /**
   * 横屏配置，屏幕旋转设置，仅支持 "auto" / "portrait" / "landscape"，详见 [响应显示区域变化](https://developers.weixin.qq.com/miniprogram/dev/framework/view/resizable.html)
   *
   * "auto" 自动
   *
   * "portrait" 竖屏
   *
   * "landscape" 横屏
   *
   * @default "portrait"
   *
   * @desc App 2.4.7+、微信小程序、QQ 小程序
   */
  pageOrientation?: 'auto' | 'portrait' | 'landscape'

  /**
   * 窗口显示的动画效果，详见 [窗口动画](https://uniapp.dcloud.net.cn/api/router#animation)
   *
   * @default "pop-in"
   *
   * @desc App
   */
  animationType?: AnimationType

  /**
   * 窗口显示动画的持续时间，单位为 ms
   *
   * @default 300
   *
   * @desc App
   */
  animationDuration?: number

  /**
   * 同层渲染，WebRTC（实时音视频）无法正常时尝试配置为 "seperated" 强制关掉同层渲染
   *
   * @desc 微信小程序
   */
  renderingMode?: string

  /**
   * rpx 计算所支持的最大设备宽度，单位为 px
   *
   * @default 960
   *
   * @desc App（Vue 2 且不含 nvue）、H5（2.8.12+）
   */
  rpxCalcMaxDeviceWidth?: number

  /**
   * rpx 计算使用的基准设备宽度，设备实际宽度超出 rpx 计算所支持的最大设备宽度时将按基准宽度计算，单位为 px
   *
   * @default 375
   *
   * @desc App（Vue 2 且不含 nvue）、H5（2.8.12+）
   */
  rpxCalcBaseDeviceWidth?: number

  /**
   * rpx 计算特殊处理的值，始终按实际的设备宽度计算，单位为 rpx
   *
   * @default 750
   *
   * @desc App（Vue 2 且不含 nvue）、H5（2.8.12+）
   */
  rpxCalcIncludeWidth?: number

  /**
   * 是否使用动态 rpx，屏幕大小变化会重新渲染 rpx
   *
   * @default false
   *
   * @desc App-nvue（Vue 3 固定值为 true）3.2.13+、App 5.0+
   */
  dynamicRpx?: boolean

  [x: string]: any
}

/**
 * pages 每个页面 style 节点的类型，用于设置每个页面的状态栏、导航条、标题、窗口背景色等
 *
 * 页面中配置项会覆盖 globalStyle 中相同的配置项
 */
export interface PageStyle extends BaseStyle {
  /**
   * 页面容器背景色，支持 HEX 颜色，App 与 Web 支持 "transparent"
   *
   * 会覆盖窗口背景色 backgroundColor，backgroundColor 仅在页面设置下拉刷新时才可能看到
   *
   * @default "#ffffff"
   *
   * @desc uni-app x
   *
   * @format color
   */
  backgroundColorContent?: HEXColor | ThemeVar | TransparentColor

  /**
   * 页面旋转设置
   *
   * "auto" 设备自适应
   *
   * "portrait" 竖向
   *
   * "landscape" 横向
   *
   * @default "portrait"
   *
   * @desc uni-app x Android 4.13+、uni-app x iOS 4.25+，Web 由手机浏览器控制
   */
  pageOrientation?: 'auto' | 'portrait' | 'landscape'

  /**
   * 导航栏阴影，配置参考 [导航栏阴影](https://uniapp.dcloud.net.cn/collocation/pages#navigationbarshadow)
   *
   * 微信 / 百度 / 抖音小程序需要配置："disableScroll": true
   *
   * 支付宝小程序需要配置："allowsBounceVertical": "NO"
   */
  navigationBarShadow?: {
    /**
     * 阴影颜色，支持 "grey" / "blue" / "green" / "orange" / "red" / "yellow"
     */
    colorType?: 'grey' | 'blue' | 'green' | 'orange' | 'red' | 'yellow'

    [x: string]: any
  }

  /**
   * 设置为 true 则页面整体不能上下滚动（bounce 效果），只在页面配置中有效，在 globalStyle 中设置无效
   *
   * 注意：disableScroll 设置为 true 时 enablePullDownRefresh 无效
   *
   * @default false
   *
   * @desc 微信小程序（iOS）、百度小程序（iOS）
   */
  disableScroll?: boolean

  /**
   * 是否禁用滑动返回
   *
   * @default false
   *
   * @desc App-iOS（3.4.0+）
   */
  disableSwipeBack?: boolean

  /**
   * 是否将侧滑返回手势转为页面 onBackPress 事件
   *
   * 仅在 disableSwipeBack 为 false 时生效
   *
   * @default false
   *
   * @desc uni-app x
   */
  swipeBackAsBackPress?: boolean

  [x: string]: any
}
