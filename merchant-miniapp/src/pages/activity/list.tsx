import { useState, useEffect } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { activityService } from '../../services/activity.service'
import type { IActivity } from '../../types/shared'
import activityIcon from '../../assets/icons/activity.svg'
import PageHeader from '../../components/PageHeader';

export default function ActivityPage() {
  const [activities, setActivities] = useState<IActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadActivities()
  }, [])

  const loadActivities = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await activityService.getList()
      const activityList = res?.data?.list || res?.data
      setActivities(Array.isArray(activityList) ? activityList : [])
    } catch (err: any) {
      setError(err.message || '加载活动失败')
    } finally {
      setLoading(false)
    }
  }

  const handlePush = async (id: number) => {
    try {
      await activityService.push(id)
      Taro.showToast({ title: '推送成功', icon: 'success' })
      loadActivities()
    } catch (err: any) {
      Taro.showToast({ title: err.message || '推送失败', icon: 'none' })
    }
  }

  return (
    <View className="dashboard-container">
      <PageHeader title="活动管理" subtitle={`共 ${activities.length} 个活动`} fallbackUrl="/pages/dashboard/index" fallbackIsTab />

      {error && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

      {loading ? (
        <View className="loading-container"><Text>加载中...</Text></View>
      ) : (
        <>
          {activities.map(a => (
            <View key={a.id} className="card" style={{ marginBottom: 12 }}>
              <View className="flex-between">
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#1a1a2e' }}>{a.name}</Text>
                <Text className={`tag ${a.status === 1 ? 'tag-green' : 'tag-gray'}`}>{a.status === 1 ? '进行中' : '已结束'}</Text>
              </View>
              <Text style={{ fontSize: 13, color: '#666', marginTop: 8 }}>
                {a.type === 'discount' ? '折扣活动' : a.type === 'full_reduce' ? '满减活动' : `活动类型：${a.type}`}
              </Text>
              <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>时间：{a.startTime} ~ {a.endTime}</Text>
              <View className="flex-row" style={{ marginTop: 12 }}>
                <Text className={`tag ${a.pushStatus === 1 ? 'tag-green' : 'tag-gray'}`}>{a.pushStatus === 1 ? '已推送' : '未推送'}</Text>
                {a.pushStatus === 0 && <Button className="btn btn-primary btn-small" onClick={() => handlePush(a.id)}>推送消息</Button>}
              </View>
            </View>
          ))}
          {activities.length === 0 && <View className="empty"><Image className="icon" src={activityIcon} mode="aspectFit" /><Text>暂无活动</Text></View>}
        </>
      )}
    </View>
  )
}
