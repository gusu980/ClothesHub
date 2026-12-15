import { useState, useEffect } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { adService } from '../../services/ad.service'
import type { IAd } from '../../types/shared'
import adIcon from '../../assets/icons/ad.svg'
import PageHeader from '../../components/PageHeader';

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
      const adList = res?.data?.list || res?.data
      setAds(Array.isArray(adList) ? adList : [])
    } catch (err: any) {
      setError(err.message || '加载广告失败')
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (id: number, current: number) => {
    try {
      await adService.updateStatus(id, current === 1 ? 0 : 1)
      Taro.showToast({ title: '操作成功', icon: 'success' })
      loadAds()
    } catch (err: any) {
      Taro.showToast({ title: err.message || '操作失败', icon: 'none' })
    }
  }

  return (
    <View className="dashboard-container">
      <PageHeader title="广告位管理" subtitle={`共 ${ads.length} 个广告位`} fallbackUrl="/pages/dashboard/index" fallbackIsTab />

      {error && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

      {loading ? (
        <View className="loading-container"><Text>加载中...</Text></View>
      ) : (
        <>
          {ads.map(a => (
            <View key={a.id} className="card" style={{ marginBottom: 12 }}>
              <View className="flex-between">
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#1a1a2e' }}>{a.title}</Text>
                <Text className={`tag ${a.status === 1 ? 'tag-green' : 'tag-gray'}`}>{a.status === 1 ? '投放中' : '已暂停'}</Text>
              </View>
              <Text style={{ fontSize: 13, color: '#666', marginTop: 8 }}>类型：{a.type} · 位置：{a.position || '-'}</Text>
              <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>有效期：{a.startTime} ~ {a.endTime}</Text>
              <Button className={`btn btn-small ${a.status === 1 ? 'btn-danger' : 'btn-primary'}`} style={{ marginTop: 12 }} onClick={() => handleToggle(a.id, a.status)}>
                {a.status === 1 ? '暂停投放' : '开始投放'}
              </Button>
            </View>
          ))}
          {ads.length === 0 && <View className="empty"><Image className="icon" src={adIcon} mode="aspectFit" /><Text>暂无广告</Text></View>}
        </>
      )}
    </View>
  )
}
