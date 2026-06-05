import { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import { staffService } from '../../services/staff.service'

const roleMap: Record<string, string> = { owner: '店长', manager: '管理员', staff: '店员', cashier: '收银员' }

interface StaffItem {
  id: number
  name: string
  phone: string
  role: string
  status: number
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadStaff()
  }, [])

  const loadStaff = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await staffService.getList()
      setStaff(res.data || [])
    } catch (err: any) {
      setError(err.message || '加载员工列表失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>员工管理</Text>
        <Text style={{ fontSize: 12, color: '#999' }}>{staff.length} 名员工</Text>
      </View>

      {error && <View className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</View>}

      {loading ? <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View> : (
        <>
          {staff.map(s => (
            <View key={s.id} className="card flex-between">
              <View>
                <Text style={{ fontSize: 14, fontWeight: '500' }}>{s.name}</Text>
                <Text style={{ fontSize: 11, color: '#999' }}>{s.phone} · {roleMap[s.role] || s.role}</Text>
              </View>
              <Text className={`tag ${s.status === 1 ? 'tag-green' : 'tag-gray'}`}>{s.status === 1 ? '在职' : '离职'}</Text>
            </View>
          ))}
          {staff.length === 0 && <View className="empty"><Text className="icon">👥</Text>暂无员工</View>}
        </>
      )}
    </View>
  )
}
