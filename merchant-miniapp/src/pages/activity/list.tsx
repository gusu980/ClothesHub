import { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import { activityService } from '../../services/activity.service'
import type { IActivity } from '@clotheshub/shared'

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
      setActivities(res.data || [])
    } catch (err: any) {
      setError(err.message || '加载活动失败')
    } finally {
      setLoading(false)
    }
  }

  const handlePush = async (id: number) => {
    try {
      await activityService.push(id)
      loadActivities()
    } catch (err: any) {
      alert(err.message || '推送失败')
    }
  }

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>活动管理</Text>
        <Text style={{ fontSize: 12, color: '#999' }}>{activities.length} 个活动</Text>
      </View>

      {error && <View className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</View>}

      {loading ? <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View> : (
        <>
          {activities.map(a => (
            <View key={a.id} className="card">
              <View className="flex-between">
                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>{a.name}</Text>
                <Text className={`tag ${a.status === 1 ? 'tag-green' : 'tag-gray'}`}>{a.status === 1 ? '进行中' : '已结束'}</Text>
              </View>
              <Text className="meta">
                {a.type === 'discount' ? `折扣活动` : a.type === 'full_reduce' ? `满减活动` : `活动类型：${a.type}`}
              </Text>
              <Text className="meta">时间：{a.startTime} ~ {a.endTime}</Text>
              <View className="flex-row" style={{ marginTop: 8 }}>
                <Text className={`tag ${a.pushStatus === 1 ? 'tag-green' : 'tag-gray'}`}>{a.pushStatus === 1 ? '已推送' : '未推送'}</Text>
                {a.pushStatus === 0 && <Button className="btn btn-primary btn-small" onClick={() => handlePush(a.id)}>推送消息</Button>}
              </View>
            </View>
          ))}
          {activities.length === 0 && <View className="empty"><Text className="icon">🎉</Text>暂无活动</View>}
        </>
      )}
    </View>
  )
}
