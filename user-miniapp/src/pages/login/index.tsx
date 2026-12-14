import { View, Text, Button, Image } from '@tarojs/components';
import { useState } from 'react';
import Taro from '@tarojs/taro';
import phoneIcon from '../../assets/icons/phone.svg';
import lockIcon from '../../assets/icons/lock.svg';
import boltIcon from '../../assets/icons/bolt.svg';
import userIcon from '../../assets/icons/user.svg';
import { authService } from '../../services/auth.service';
import { useUserStore } from '../../store/userStore';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const login = useUserStore((s) => s.login);

  /**
   * 微信登录
   * 1) wx.login()拿 loginCode —— 服务端换取 openid，作为身份主键
   * 2) 用户点击授权按钮拿 phoneCode —— 用于绑定手机号（可失败，不阻断登录）
   */
  const doLogin = async (phoneCode?: string) => {
    setLoading(true);
    try {
      const { code: loginCode } = await Taro.login();

      // api 层 resolve 的是完整信封 { code, data, message }，token/user 在 data 里
      const res = await authService.wechatLogin({ loginCode, phoneCode });
      const { token, user } = res.data;

      // 统一走 store.login（内部会同步写 state + Storage），profile 页等订阅方能正确刷新
      login(token, user);
      Taro.switchTab({ url: '/pages/home/index' });
    } catch (err: any) {
      Taro.showToast({ title: err?.message || '登录失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  /** 直接微信登录（不绑定手机号） */
  const handleQuickLogin = async () => {
    await doLogin();
  };

  /** 授权手机号后登录 */
  const handleGetPhoneNumber = async (e: any) => {
    if (e.detail.errMsg !== 'getPhoneNumber:ok') {
      // 用户拒绝授权：降级为普通微信登录，不阻断
      Taro.showToast({ title: '未授权手机号，将使用微信身份登录', icon: 'none' });
      await doLogin();
      return;
    }
    await doLogin(e.detail.code);
  };

  return (
    <View className="login-page">
      {/* Decorative elements */}
      <View className="login-deco login-deco-1" />
      <View className="login-deco login-deco-2" />
      <View className="login-deco login-deco-3" />

      <View className="login-content">
        {/* Brand */}
        <View className="login-brand">
          <View className="login-logo">
            <Text className="login-logo-letter">C</Text>
          </View>
          <Text className="login-brand-name">ClothesHub</Text>
          <Text className="login-brand-tagline">你的在线试衣间</Text>
        </View>

        {/* Form card */}
        <View className="login-card">
          <Text className="login-welcome">欢迎回来</Text>
          <Text className="login-hint">点击下方按钮，一键授权手机号登录</Text>

          {/* 微信手机号授权登录（open-type 必须为 getPhoneNumber 才能拿到 phoneCode） */}
          <Button
            className="login-btn-primary"
            openType="getPhoneNumber"
            onGetphonenumber={handleGetPhoneNumber}
            disabled={loading}
          >
            <Image className="login-btn-icon" src={phoneIcon} style={{ width: 20, height: 20 }} mode="aspectFit" />
            <Text>{loading ? '登录中...' : '微信授权登录'}</Text>
          </Button>

          {/* 仅微信身份登录（不绑定手机号） */}
          <Button
            className="login-btn-ghost"
            onClick={handleQuickLogin}
            disabled={loading}
          >
            <Text className="login-btn-ghost-text">直接进入（不绑定手机号）</Text>
          </Button>

          <View className="login-features">
            <View className="login-feature-item">
              <Image className="login-feature-icon" src={lockIcon} style={{ width: 28, height: 28 }} mode="aspectFit" />
              <Text className="login-feature-text">安全便捷</Text>
            </View>
            <View className="login-feature-item">
              <Image className="login-feature-icon" src={boltIcon} style={{ width: 28, height: 28 }} mode="aspectFit" />
              <Text className="login-feature-text">一键登录</Text>
            </View>
            <View className="login-feature-item">
              <Image className="login-feature-icon" src={userIcon} style={{ width: 28, height: 28 }} mode="aspectFit" />
              <Text className="login-feature-text">无需注册</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View className="login-footer">
          <Text className="login-footer-text">
            登录即表示同意
            <Text
              className="login-footer-link"
              onClick={() => Taro.navigateTo({ url: '/pages/agreement/index?type=privacy' })}
            >
              《隐私政策》
            </Text>
            和
            <Text
              className="login-footer-link"
              onClick={() => Taro.navigateTo({ url: '/pages/agreement/index?type=terms' })}
            >
              《用户协议》
            </Text>
          </Text>
        </View>
      </View>
    </View>
  );
}
