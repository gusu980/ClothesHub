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
    navigationBarBackgroundColor: '#1890ff',
    navigationBarTitleText: '商家管理',
    navigationBarTextStyle: 'white',
  },
  tabBar: {
    color: '#999999',
    selectedColor: '#1890ff',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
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
