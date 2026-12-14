export default {
  pages: [
    'pages/login/index',
    'pages/home/index',
    'pages/product/list',
    'pages/product/detail',
    'pages/cart/index',
    'pages/order/list',
    'pages/order/detail',
    'pages/order/confirm',
    'pages/order/payment',
    'pages/order/refund',
    'pages/tryon/entry',
    'pages/profile/index',
    'pages/profile/favorites',
    'pages/profile/address',
    'pages/profile/coupon',
    'pages/profile/history',
    'pages/category/index',
    'pages/activity/index',
    'pages/review/index',
    'pages/search/index',
    'pages/agreement/index',
  ],
  // 开启隐私校验：wx.getPrivacySetting / requirePrivacyAuthorize 可用，
  // 配合微信公众平台「用户隐私保护指引」声明后，取相册/人像等接口会走官方授权弹窗
  __usePrivacyCheck__: true,
  window: {
    backgroundTextStyle: 'dark',
    navigationStyle: 'custom',
  },
  // 组件按需注入：只注入页面实际用到的自定义组件，显著减少首屏 JS 体积与启动耗时
  lazyCodeLoading: 'requiredComponents',
  tabBar: {
    custom: true,
    color: '#9A8C7E',
    selectedColor: '#FF5470',
    backgroundColor: '#FBF6EC',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
      },
      {
        pagePath: 'pages/product/list',
        text: '商品',
      },
      {
        pagePath: 'pages/cart/index',
        text: '购物车',
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
      },
    ],
  },
}
