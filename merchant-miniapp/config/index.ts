import { defineConfig } from '@tarojs/cli'
import type { UserConfig } from '@tarojs/cli/dist/index.d'
import path from 'path'

// 共享类型包源码（workspace 内 @clotheshub/shared 指向 shared/src/index.ts）
const sharedDir = path.resolve(__dirname, '../../shared/src/index.ts')

const config: UserConfig = {
  projectName: 'clotheshub-merchant',
  date: '2026-5-29',
  designWidth: 750,
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    828: 1.81 / 2,
  },
  sourceRoot: 'src',
  outputRoot: 'dist',
  plugins: [
    '@tarojs/plugin-framework-react',
    '@tarojs/plugin-html',
  ],
  defineConstants: {
    // 构建期注入环境配置（由 src/config/env.ts 消费）
    // 生产打包：API_HOST=https://api.<你的域名> APP_ENV=prod npx taro build --type weapp
    __API_HOST__: JSON.stringify(process.env.API_HOST || 'http://localhost:3000'),
    __APP_ENV__: JSON.stringify(process.env.APP_ENV || 'dev'),
  },
  copy: {
    patterns: [
      // 搜索收录规则需原样进包（to 相对小程序根目录解析，故带 dist/ 前缀）
      { from: 'sitemap.json', to: 'dist/sitemap.json' },
    ],
    options: {},
  },
  framework: 'react',
  compiler: 'webpack5',
  mini: {
    postcss: {
      pxtransform: {
        enable: true,
        config: {},
      },
    },
    webpackChain: (chain) => {
      chain.resolve.alias.set('@clotheshub/shared', sharedDir)

      // 让 babel 也能转译 workspace 共享包（位于 src 之外，否则 webpack 直接解析 .ts 会报语法错误）
      const sharedSrc = path.resolve(__dirname, '../../shared')
      chain.module
        .rule('shared-ts')
        .test(/\.tsx?$/)
        .include.add(sharedSrc)
        .end()
        .use('babel-loader')
        .loader(require.resolve('babel-loader'))
        .options({
          presets: [require.resolve('@babel/preset-typescript')],
        })
    },
  },
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    postcss: {
      autoprefixer: {
        enable: true,
      },
      cssnano: {
        enable: true,
      },
    },
    webpackChain: (chain) => {
      chain.resolve.alias.set('@clotheshub/shared', sharedDir)

      // 让 babel 也能转译 workspace 共享包（位于 src 之外，否则 webpack 直接解析 .ts 会报语法错误）
      const sharedSrc = path.resolve(__dirname, '../../shared')
      chain.module
        .rule('shared-ts')
        .test(/\.tsx?$/)
        .include.add(sharedSrc)
        .end()
        .use('babel-loader')
        .loader(require.resolve('babel-loader'))
        .options({
          presets: [require.resolve('@babel/preset-typescript')],
        })

      chain.plugin('html').tap((args) => {
        args[0].chunksSortMode = 'manual'
        return args
      })
    },
  },
}

export default defineConfig(config)
