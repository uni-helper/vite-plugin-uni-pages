# uni-app-x

<Badge type="tip" text="v0.7.0 新增" />

插件支持 uni-app-x 蒸汽模式下的 TypeScript 页面。支持范围包括 `.uvue` 页面和 `<script setup>` 里的 `definePage` 宏。

::: warning 支持范围
不支持 uni-app-x 的 VDOM 模式，也不支持 UTS 脚本。VDOM 模式的 `.uvue` 页面和 UTS 脚本不会读取页面配置。
:::

## 自动识别

插件通过编译器设置的环境变量识别 uni-app-x 项目：

| 环境变量 | 含义 |
| --- | --- |
| `UNI_APP_X=true` | 当前构建是 uni-app-x 项目 |
| `UNI_APP_X_DOM2=true` | 当前构建启用蒸汽模式 |

使用 HBuilderX 或 uni-app 编译命令时，编译器会设置这两个变量。插件不需要额外选项。

## 目录约定

uni-app-x 项目使用项目根目录结构。插件自动使用以下默认值：

| 选项 | 默认值 |
| --- | --- |
| `dir` | `'pages'` |
| `outDir` | `'.'` |

`pages.json` 生成在项目根目录。需要自定义位置时，显式传入 `dir` 和 `outDir`。

## 页面写法

在 `.uvue` 页面里使用 `<script setup>`。脚本不写 `lang` 时，插件按 TypeScript 解析：

```vue
<!-- pages/index/index.uvue -->
<template>
  <view>首页</view>
</template>

<script setup>
definePage({
  type: 'home',
  style: {
    navigationBarTitleText: '首页',
  },
} as const)
</script>
```

也可以使用 `lang="ts"`。插件支持宏参数外层的 TypeScript 类型断言，例如 `as` 和 `satisfies`。插件在转换阶段将 `definePage` 宏调用替换为分号（`;`），类型信息和宏调用不会进入运行时产物。

`.uvue` 页面只能包含一个 `<script setup>` 块。普通 `<script>` 块不会按页面配置读取。

## 不支持的模式

| 输入 | 插件行为 |
| --- | --- |
| `.uvue` 页面的 VDOM 模式 | 报告警告，跳过 `definePage` |
| `<script lang="uts">` | 报告警告，跳过 `definePage` |
| 蒸汽模式里 `.uvue` 页面的普通 `<script>` | 报告警告，跳过 `definePage` |

插件跳过 `definePage` 后，页面仍按默认配置写入 `pages.json`。页面路径会保留。

## 其它功能

以下功能在 uni-app-x 项目中继续可用：

- 用 `pages.config.ts` 编写全局配置
- 用 `definePage` 声明页面样式、`tabBar` 和按平台分支
- 扫描分包目录并生成 `subPackages`
- 生成 `uni-pages.d.ts`
- 读取 `virtual:uni-pages` 虚拟模块

## 下一步

- [definePage](./define-page.md)
- [插件选项](../api/options.md)
- [分包](../advanced/subpackages.md)
