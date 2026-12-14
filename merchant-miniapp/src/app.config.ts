export default {
  pages: [
    'pages/login/index',
    'pages/dashboard/index',
    'pages/product/list',
    'pages/product/detail',
    'pages/product/edit',
    'pages/order/list',
    'pages/order/detail',
    'pages/inventory/list',
    'pages/supplier/list',
    'pages/plate/list',
    'pages/ad/list',
    'pages/activity/list',
    'pages/pos/scan',
    'pages/staff/list',
    'pages/settings/index',
  ],
  window: {
    backgroundTextStyle: 'dark',
    navigationStyle: 'custom',
  },
  // 组件按需注入：减少首屏 JS 体积与启动耗时
  lazyCodeLoading: 'requiredComponents',
  tabBar: {
    custom: true,
    color: '#9A8C7E',
    selectedColor: '#FF5470',
    backgroundColor: '#FBF6EC',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/dashboard/index',
        text: '首页',
      },
      {
        pagePath: 'pages/product/list',
        text: '商品',
      },
      {
        pagePath: 'pages/order/list',
        text: '订单',
      },
      {
        pagePath: 'pages/settings/index',
        text: '设置',
      },
    ],
  },
}
