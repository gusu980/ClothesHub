/**
 * 静态资源模块声明
 * 原先由 tsconfig 的 types: ["vite/client"] 提供，vite/H5 链路移除后改为本声明，
 * 供 Taro 构建（webpack 资源处理）下的 tsx 页面导入 svg/png 等资源使用。
 */
declare module '*.svg' {
  const src: string;
  export default src;
}

declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.jpeg' {
  const src: string;
  export default src;
}

declare module '*.gif' {
  const src: string;
  export default src;
}

declare module '*.webp' {
  const src: string;
  export default src;
}