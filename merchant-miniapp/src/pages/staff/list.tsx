import { useState, useEffect } from 'react'
import { View, Text, Image } from '@tarojs/components'
import { staffService } from '../../services/staff.service'
import staffIcon from '../../assets/icons/staff.svg'
import PageHeader from '../../components/PageHeader';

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
      // 服务端返回信封结构 { code, data: { list } | data }，此处按兼容结构取值
      const body = res as { data?: { list?: unknown[] } | unknown[] } | undefined
      const staffList = Array.isArray(body?.data) ? body.data : body?.data?.list
      setStaff(Array.isArray(staffList) ? (staffList as StaffItem[]) : [])
    } catch (err: any) {
      setError(err.message || '加载员工列表失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View>
      <PageHeader title="员工管理" subtitle={`${staff.length} 名员工`} fallbackUrl="/pages/dashboard/index" fallbackIsTab />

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
          {staff.length === 0 && <View className="empty"><Image className="icon" src={staffIcon} mode="aspectFit" /><Text>暂无员工</Text></View>}
        </>
      )}
    </View>
  )
}
