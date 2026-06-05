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
    'pages/tryon/entry',
    'pages/profile/index',
    'pages/profile/favorites',
    'pages/profile/address',
    'pages/profile/coupon',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ff6b81',
    navigationBarTitleText: 'ClothesHub',
    navigationBarTextStyle: 'white',
  },
  tabBar: {
    color: '#999999',
    selectedColor: '#ff6b81',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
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
