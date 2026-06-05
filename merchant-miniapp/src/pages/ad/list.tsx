import { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import { adService } from '../../services/ad.service'
import type { IAd } from '@clotheshub/shared'

export default function AdPage() {
  const [ads, setAds] = useState<IAd[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadAds()
  }, [])

  const loadAds = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adService.getList()
      setAds(res.data || [])
    } catch (err: any) {
      setError(err.message || '加载广告失败')
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (id: number, current: number) => {
    try {
      await adService.updateStatus(id, current === 1 ? 0 : 1)
      loadAds()
    } catch (err: any) {
      alert(err.message || '操作失败')
    }
  }

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>广告位管理</Text>
        <Text style={{ fontSize: 12, color: '#999' }}>{ads.length} 个广告位</Text>
      </View>

      {error && <View className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</View>}

      {loading ? <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View> : (
        <>
          {ads.map(a => (
            <View key={a.id} className="card">
              <View className="flex-between">
                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>{a.title}</Text>
                <Text className={`tag ${a.status === 1 ? 'tag-green' : 'tag-gray'}`}>{a.status === 1 ? '投放中' : '已暂停'}</Text>
              </View>
              <Text className="meta">类型：{a.type} · 位置：{a.position || '-'}</Text>
              <Text className="meta">有效期：{a.startTime} ~ {a.endTime}</Text>
              <Button className={`btn btn-small ${a.status === 1 ? 'btn-danger' : 'btn-primary'}`} style={{ marginTop: 8 }} onClick={() => handleToggle(a.id, a.status)}>{a.status === 1 ? '暂停投放' : '开始投放'}</Button>
            </View>
          ))}
          {ads.length === 0 && <View className="empty"><Text className="icon">📢</Text>暂无广告</View>}
        </>
      )}
    </View>
  )
}
