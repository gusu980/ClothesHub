import { Component, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import AuthGuard from './components/AuthGuard';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/login';
import DashboardPage from './pages/dashboard';
import TenantListPage from './pages/tenant/list';
import TenantDetailPage from './pages/tenant/detail';
import TenantAuditPage from './pages/tenant/audit';
import TenantBillingPage from './pages/tenant/billing';
import SettingsPage from './pages/settings';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(err: Error) {
    // 仅开发环境展示错误堆栈，生产环境只展示 message
    return { error: import.meta.env.DEV ? err.message + '\n' + err.stack : err.message };
  }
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
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#667eea',
          borderRadius: 6,
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <AuthGuard>
                <AppLayout />
              </AuthGuard>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="tenant/list" element={<TenantListPage />} />
            <Route path="tenant/audit" element={<TenantAuditPage />} />
            <Route path="tenant/billing" element={<TenantBillingPage />} />
            <Route path="tenant/:id" element={<TenantDetailPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
    </ErrorBoundary>
  );
}

export default App;
