import process from 'node:process'

/**
 * 返回当前构建是否为 uni-app-x 项目。
 * 编译器在启动 Vite 前设置 `UNI_APP_X=true`。
 */
export function isUniAppXProject(): boolean {
  return process.env.UNI_APP_X === 'true'
}

/**
 * 返回当前构建是否启用 uni-app-x 蒸汽模式。
 * 编译器用 `UNI_APP_X_DOM2=true` 标记蒸汽模式。条件编译也把它映射为 `VUE3-VAPOR`。
 */
export function isUniAppXVapor(): boolean {
  return process.env.UNI_APP_X_DOM2 === 'true'
}

/** 返回主包页面目录的默认值。uni-app-x 项目使用 `pages`，其他项目使用 `src/pages`。 */
export function defaultPageDir(): string {
  return isUniAppXProject()
    ? 'pages'
    : 'src/pages'
}

/** 返回输出目录的默认值。uni-app-x 项目使用 `.`，其他项目使用 `src`。 */
export function defaultOutDir(): string {
  return isUniAppXProject()
    ? '.'
    : 'src'
}
