import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMerchantStore } from '../../store/merchantStore';

export default function LoginPage() {
  const [tenantId, setTenantId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, token } = useMerchantStore();
  const navigate = useNavigate();

  // 已登录则跳转
  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [token, navigate]);

  const handleLogin = async () => {
    if (!tenantId.trim() || !password.trim()) {
      setError('请输入商家ID和密码');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(tenantId.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  if (token) return null;

  return (
    <div className="login-page">
      <div className="login-box">
        <h1>ClothesHub</h1>
        <p className="sub">商家管理端</p>
        {error && <div style={{ color: '#ff4d4f', fontSize: 12, marginBottom: 8, textAlign: 'center' }}>{error}</div>}
        <div className="form-item"><label>商家ID</label><input className="input" value={tenantId} onChange={e => setTenantId(e.target.value)} placeholder="如 T001" /></div>
        <div className="form-item"><label>密码</label><input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="输入密码" /></div>
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleLogin} disabled={loading}>{loading ? '登录中...' : '登 录'}</button>
      </div>
    </div>
  );
}
