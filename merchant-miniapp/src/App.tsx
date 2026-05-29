import { Component, type ReactNode } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthGuard from './components/AuthGuard';
import Layout from './components/Layout';
import LoginPage from './pages/login';
import DashboardPage from './pages/dashboard';
import ProductListPage from './pages/product/list';
import ProductDetailPage from './pages/product/detail';
import ProductEditPage from './pages/product/edit';
import OrderListPage from './pages/order/list';
import OrderDetailPage from './pages/order/detail';
import InventoryPage from './pages/inventory/list';
import SupplierPage from './pages/supplier/list';
import PlateListPage from './pages/plate/list';
import AdPage from './pages/ad/list';
import ActivityPage from './pages/activity/list';
import PosPage from './pages/pos/scan';
import StaffPage from './pages/staff/list';
import SettingsPage from './pages/settings';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(err: Error) { return { error: err.message + '\n' + err.stack }; }
  render() {
    if (this.state.error) {
      return <pre style={{ padding: 20, color: 'red', whiteSpace: 'pre-wrap' }}>React Error: {this.state.error}</pre>;
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <AuthGuard>
            <Layout />
          </AuthGuard>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/new" element={<ProductEditPage />} />
        <Route path="/products/:id/edit" element={<ProductEditPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/orders" element={<OrderListPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route path="/suppliers" element={<SupplierPage />} />
        <Route path="/plates" element={<PlateListPage />} />
        <Route path="/pos" element={<PosPage />} />
        <Route path="/ads" element={<AdPage />} />
        <Route path="/activities" element={<ActivityPage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
    </ErrorBoundary>
  );
}

export default App;
