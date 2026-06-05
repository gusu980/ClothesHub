import { View, Text, Input, Button } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../../store/userStore';
import { authService } from '../../services/auth.service';

export default function LoginPage() {
  const { login: storeLogin, token } = useUserStore();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  // 已登录则跳转
  useEffect(() => {
    if (token) {
      navigate('/home', { replace: true });
    }
  }, [token, navigate]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleLogin = async () => {
    if (!phone.trim()) {
      showToast('请输入手机号');
      return;
    }
    if (!password.trim()) {
      showToast('请输入密码');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.login({ phone: phone.trim(), password });
      const { token: loginToken, user } = res.data;
      storeLogin(loginToken, user as any);
      navigate('/home', { replace: true });
    } catch (err: any) {
      showToast(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = () => {
    showToast('微信授权登录暂未开放，请使用手机号登录');
  };

  if (token) return null;

  return (
    <View style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#ff4d8f,#ff8a65)', padding: 20 }}>
      <View style={{ width: '100%', maxWidth: 360, background: '#fff', borderRadius: 12, padding: '32px 24px', textAlign: 'center' }}>
        <Text style={{ fontSize: 22, color: '#333', marginBottom: 4 }}>ClothesHub</Text>
        <Text style={{ fontSize: 12, color: '#999', marginBottom: 24 }}>你的在线试衣间</Text>

        <View style={{ marginBottom: 12 }}>
          <Input
            className="input"
            placeholder="手机号"
            value={phone}
            onInput={(e: any) => setPhone(e.detail.value)}
            style={{ marginBottom: 8 }}
          />
          <Input
            className="input"
            type="password"
            placeholder="密码"
            value={password}
            onInput={(e: any) => setPassword(e.detail.value)}
          />
        </View>

        <Button className="btn btn-primary" onClick={handleLogin} disabled={loading}>
          {loading ? '登录中...' : '登录'}
        </Button>

        <View style={{ margin: '16px 0', borderBottom: '1px solid #f0f0f0', position: 'relative' }}>
          <Text style={{ position: 'absolute', top: -8, left: '50%', transform: 'translateX(-50%)', background: '#fff', padding: '0 8px', fontSize: 12, color: '#ccc' }}>或</Text>
        </View>

        <Button className="btn btn-outline" style={{ width: '100%', borderColor: '#ff4d8f', color: '#ff4d8f' }} onClick={handleQuickLogin}>
          微信授权登录
        </Button>

        <Text style={{ fontSize: 10, color: '#bbb', marginTop: 12 }}>登录即表示同意《用户协议》和《隐私政策》</Text>
      </View>

      {/* Toast */}
      {toast && (
        <View style={{
          position: 'fixed', top: '40%', left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '10px 24px',
          borderRadius: 8, fontSize: 14, zIndex: 999, whiteSpace: 'nowrap',
        }}>
          {toast}
        </View>
      )}
    </View>
  );
}
