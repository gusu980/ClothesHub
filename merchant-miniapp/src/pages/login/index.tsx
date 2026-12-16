import { useState, useEffect } from 'react'
import { View, Text, Input, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useMerchantStore } from '../../store/merchantStore'
import starIcon from '../../assets/icons/star.svg'
import shirtIcon from '../../assets/icons/shirt.svg'
import storeIcon from '../../assets/icons/store.svg'
import lockIcon from '../../assets/icons/lock.svg'
import alertWarningIcon from '../../assets/icons/alert-warning.svg'
import './index.scss'

export default function LoginPage() {
  const [tenantId, setTenantId] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, token, init } = useMerchantStore()

  // 挂载时从 storage 重新同步登录态：
  // 401 登出（reLaunch）不会重建 JS 上下文，store 里的 token 可能仍是旧值，
  // 不同步会导致本页 return null 白屏并被弹回 dashboard 造成死循环
  useEffect(() => {
    init()
  }, [init])

  useEffect(() => {
    if (token) {
      Taro.switchTab({ url: '/pages/dashboard/index' })
    }
  }, [token])

  const handleLogin = async () => {
    if (!tenantId.trim() || !password.trim()) {
      setError('请输入商家ID和密码')
      return
    }
    setLoading(true)
    setError('')
    try {
      await login(tenantId.trim(), password)
      Taro.switchTab({ url: '/pages/dashboard/index' })
    } catch (err: any) {
      setError(err.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  if (token) return null

  return (
    <View className="login-page">
      {/* 装饰背景 */}
      <View className="bg-circle-1" />
      <View className="bg-circle-2" />
      <View className="bg-circle-3" />
      <View className="bg-dot-1" />
      <View className="bg-dot-2" />
      <View className="bg-dot-3" />
      <Image className="bg-star-1" src={starIcon} mode="aspectFit" />
      <Image className="bg-star-2" src={starIcon} mode="aspectFit" />
      <Image className="bg-star-3" src={starIcon} mode="aspectFit" />
      <Image className="bg-star-4" src={starIcon} mode="aspectFit" />

      {/* 品牌区域 */}
      <View className="brand-area">
        <View className="brand-icon">
          <Image className="brand-logo" src={shirtIcon} mode="aspectFit" />
        </View>
        <Text className="brand-name">ClothesHub</Text>
        <Text className="brand-sub">商家管理端</Text>
        <Text className="brand-desc">高效管理您的店铺</Text>
      </View>

      {/* 登录卡片 */}
      <View className="login-card">
        <Text className="card-title">欢迎回来</Text>
        <Text className="card-subtitle">登录商家账号开始管理</Text>

        <View className="login-form">
          {/* 错误提示 */}
          {error && (
            <View className="login-error">
              <Image className="error-icon" src={alertWarningIcon} mode="aspectFit" />
              <Text className="error-text">{error}</Text>
            </View>
          )}

          {/* 商家 ID */}
          <View className="form-group">
            <View className="input-wrapper">
              <Image className="input-icon" src={storeIcon} mode="aspectFit" />
              <Input
                className="form-input"
                value={tenantId}
                onInput={(e) => setTenantId(e.detail.value)}
                placeholder="请输入商家编号"
                maxlength={20}
              />
            </View>
          </View>

          {/* 密码 */}
          <View className="form-group">
            <View className="input-wrapper">
              <Image className="input-icon" src={lockIcon} mode="aspectFit" />
              <Input
                className="form-input"
                password
                value={password}
                onInput={(e) => setPassword(e.detail.value)}
                placeholder="请输入登录密码"
                maxlength={30}
              />
            </View>
          </View>

          {/* 登录按钮 */}
          <View
            className={`login-submit ${loading ? 'disabled' : ''}`}
            onClick={handleLogin}
          >
            {loading && <View className="loading-spinner" />}
            <Text className="btn-text">
              {loading ? '登录中...' : '登 录'}
            </Text>
          </View>
        </View>
      </View>

      {/* 底部信息 */}
      <View className="login-footer">
        <Text className="footer-text">ClothesHub Merchant v1.0</Text>
        <Text className="footer-sub">让服装管理更简单</Text>
      </View>
    </View>
  )
}
