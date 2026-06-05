import { defineConfig } from '@tarojs/cli'
import type { UserConfig } from '@tarojs/cli/dist/index.d'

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
  defineConstants: {},
  copy: {
    patterns: [],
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
    webpackChain: (chain) => {},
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
      chain.plugin('html').tap((args) => {
        args[0].chunksSortMode = 'manual'
        return args
      })
    },
  },
}

export default defineConfig(config)
