import { useState, useEffect } from 'react'
import { View, Text, Input, Button } from '@tarojs/components'
import { useNavigate } from 'react-router-dom'
import { useMerchantStore } from '../../store/merchantStore'
import './index.scss'

export default function LoginPage() {
  const [tenantId, setTenantId] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, token } = useMerchantStore()
  const navigate = useNavigate()

  // 已登录则跳转
  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true })
    }
  }, [token, navigate])

  const handleLogin = async () => {
    if (!tenantId.trim() || !password.trim()) {
      setError('请输入商家ID和密码')
      return
    }
    setLoading(true)
    setError('')
    try {
      await login(tenantId.trim(), password)
      navigate('/dashboard', { replace: true })
    } catch (err: any) {
      setError(err.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  if (token) return null

  return (
    <View className="login-page">
      <View className="login-box">
        <Text className="title">ClothesHub</Text>
        <Text className="sub">商家管理端</Text>
        {error && <Text className="error">{error}</Text>}
        <View className="form-item">
          <Text className="label">商家ID</Text>
          <Input
            className="input"
            value={tenantId}
            onInput={(e) => setTenantId(e.detail.value)}
            placeholder="如 T001"
          />
        </View>
        <View className="form-item">
          <Text className="label">密码</Text>
          <Input
            className="input"
            password
            value={password}
            onInput={(e) => setPassword(e.detail.value)}
            placeholder="输入密码"
          />
        </View>
        <Button
          className="btn btn-primary"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? '登录中...' : '登 录'}
        </Button>
      </View>
    </View>
  )
}
