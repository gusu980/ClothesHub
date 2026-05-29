import { Routes, Route, Navigate } from 'react-router-dom';
import AuthGuard from './components/AuthGuard';
import Layout from './components/Layout';
import LoginPage from './pages/login';
import HomePage from './pages/home';
import CategoryPage from './pages/category/index';
import ProductListPage from './pages/product/list';
import ProductDetailPage from './pages/product/detail';
import SearchPage from './pages/search';
import CartPage from './pages/cart/index';
import ProfilePage from './pages/profile/index';
import OrderConfirmPage from './pages/order/confirm';
import OrderPaymentPage from './pages/order/payment';
import OrderDetailPage from './pages/order/detail';
import OrderListPage from './pages/order/list';
import RefundPage from './pages/order/refund';
import TryonEntryPage from './pages/tryon/entry';
import ActivityPage from './pages/activity/index';
import ReviewPage from './pages/review/index';
import AddressPage from './pages/profile/address';
import CouponPage from './pages/profile/coupon';
import FavoritesPage from './pages/profile/favorites';
import HistoryPage from './pages/profile/history';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <AuthGuard>
            <Layout />
          </AuthGuard>
        }
      >
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/category" element={<CategoryPage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/order/confirm" element={<OrderConfirmPage />} />
        <Route path="/order/payment/:id" element={<OrderPaymentPage />} />
        <Route path="/orders" element={<OrderListPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route path="/orders/:id/refund" element={<RefundPage />} />
        <Route path="/tryon" element={<TryonEntryPage />} />
        <Route path="/activity" element={<ActivityPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/address" element={<AddressPage />} />
        <Route path="/profile/coupons" element={<CouponPage />} />
        <Route path="/profile/favorites" element={<FavoritesPage />} />
        <Route path="/profile/history" element={<HistoryPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default App;
