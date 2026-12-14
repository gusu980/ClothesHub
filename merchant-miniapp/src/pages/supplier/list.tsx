import { useState, useEffect } from 'react'
import { View, Text, Button, Input, Picker, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { supplierService } from '../../services/supplier.service'
import type { ISupplier } from '../../types/shared'
import supplierIcon from '../../assets/icons/supplier.svg'
import PageHeader from '../../components/PageHeader';

export default function SupplierPage() {
  const [suppliers, setSuppliers] = useState<ISupplier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<ISupplier | null>(null)
  const [formName, setFormName] = useState('')
  const [formContactName, setFormContactName] = useState('')
  const [formContactPhone, setFormContactPhone] = useState('')
  const [formAddress, setFormAddress] = useState('')
  const [formStatus, setFormStatus] = useState(1)
  const [statusIndex, setStatusIndex] = useState(0)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadSuppliers()
  }, [])

  const loadSuppliers = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await supplierService.getList()
      const supplierList = res?.data?.list || res?.data
      setSuppliers(Array.isArray(supplierList) ? supplierList : [])
    } catch (err: any) {
      setError(err.message || '加载供应商失败')
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditingSupplier(null)
    setFormName('')
    setFormContactName('')
    setFormContactPhone('')
    setFormAddress('')
    setFormStatus(1)
    setStatusIndex(0)
    setShowModal(true)
  }

  const openEdit = (s: ISupplier) => {
    setEditingSupplier(s)
    setFormName(s.name)
    setFormContactName(s.contactName)
    setFormContactPhone(s.contactPhone)
    setFormAddress(s.address || '')
    setFormStatus(s.status)
    setStatusIndex(s.status === 1 ? 0 : 1)
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!formName.trim()) { setError('请输入供应商名称'); return }
    if (!formContactName.trim()) { setError('请输入联系人'); return }
    if (!formContactPhone.trim()) { setError('请输入联系电话'); return }

    setSaving(true)
    setError('')
    try {
      if (editingSupplier) {
        await supplierService.update(editingSupplier.id, {
          name: formName.trim(),
          contactName: formContactName.trim(),
          contactPhone: formContactPhone.trim(),
          address: formAddress.trim() || undefined,
          status: formStatus as any,
        })
      } else {
        await supplierService.create({
          name: formName.trim(),
          contactName: formContactName.trim(),
          contactPhone: formContactPhone.trim(),
          address: formAddress.trim() || undefined,
        })
      }
      Taro.showToast({ title: '保存成功', icon: 'success' })
      setShowModal(false)
      loadSuppliers()
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <View className="dashboard-container">
      <PageHeader
        title="供应商管理"
        subtitle={`共 ${suppliers.length} 家供应商`}
        fallbackUrl="/pages/dashboard/index"
        fallbackIsTab
        extra={<Text className="ph-action" onClick={openCreate}>+ 新增</Text>}
      />

      {error && !showModal && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

      {loading ? (
        <View className="loading-container"><Text>加载中...</Text></View>
      ) : (
        <>
          {suppliers.map(s => (
            <View key={s.id} className="card" style={{ marginBottom: 12 }}>
              <View className="flex-between">
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#1a1a2e' }}>{s.name}</Text>
                <Text className={`tag ${s.status === 1 ? 'tag-green' : 'tag-gray'}`}>{s.status === 1 ? '合作中' : '已停用'}</Text>
              </View>
              <Text style={{ fontSize: 13, color: '#666', marginTop: 8 }}>联系人：{s.contactName} · {s.contactPhone}</Text>
              {s.address && <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>地址：{s.address}</Text>}
              <Button className="btn btn-small btn-default" style={{ marginTop: 12 }} onClick={() => openEdit(s)}>编辑</Button>
            </View>
          ))}
          {suppliers.length === 0 && <View className="empty"><Image className="icon" src={supplierIcon} mode="aspectFit" /><Text>暂无供应商</Text></View>}
        </>
      )}

      {showModal && (
        <View className="modal-overlay" onClick={() => setShowModal(false)}>
          <View className="modal-sheet" onClick={e => e.stopPropagation()}>
            <Text style={{ fontSize: 18, marginBottom: 24, textAlign: 'center', fontWeight: '600', color: '#1a1a2e' }}>{editingSupplier ? '编辑供应商' : '新增供应商'}</Text>

            <View className="form-item">
              <Text className="form-label">名称 *</Text>
              <Input className="input" value={formName} onInput={e => setFormName(e.detail.value)} placeholder="供应商名称" />
            </View>
            <View className="form-item">
              <Text className="form-label">联系人 *</Text>
              <Input className="input" value={formContactName} onInput={e => setFormContactName(e.detail.value)} placeholder="联系人姓名" />
            </View>
            <View className="form-item">
              <Text className="form-label">联系电话 *</Text>
              <Input className="input" value={formContactPhone} onInput={e => setFormContactPhone(e.detail.value)} placeholder="联系电话" />
            </View>
            <View className="form-item">
              <Text className="form-label">地址</Text>
              <Input className="input" value={formAddress} onInput={e => setFormAddress(e.detail.value)} placeholder="地址（选填）" />
            </View>
            {editingSupplier && (
              <View className="form-item">
                <Text className="form-label">状态</Text>
                <Picker
                  mode="selector"
                  range={['合作中', '已停用']}
                  value={statusIndex}
                  onChange={e => {
                    const idx = Number(e.detail.value)
                    setStatusIndex(idx)
                    setFormStatus(idx === 0 ? 1 : 0)
                  }}
                >
                  <View className="input picker-input">
                    <Text>{statusIndex === 0 ? '合作中' : '已停用'}</Text>
                  </View>
                </Picker>
              </View>
            )}

            {error && <View className="error-card" style={{ marginBottom: 16 }}><Text>{error}</Text></View>}

            <Button className="btn btn-primary" style={{ width: '100%', marginTop: 8, height: 48 }} onClick={handleSave} disabled={saving}>
              {saving ? '保存中...' : '确认保存'}
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}
