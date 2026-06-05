import { useState, useEffect } from 'react'
import { View, Text, Button, Input } from '@tarojs/components'
import { supplierService } from '../../services/supplier.service'
import type { ISupplier } from '@clotheshub/shared'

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
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadSuppliers()
  }, [])

  const loadSuppliers = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await supplierService.getList()
      setSuppliers(res.data || [])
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
    setShowModal(true)
  }

  const openEdit = (s: ISupplier) => {
    setEditingSupplier(s)
    setFormName(s.name)
    setFormContactName(s.contactName)
    setFormContactPhone(s.contactPhone)
    setFormAddress(s.address || '')
    setFormStatus(s.status)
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
      setShowModal(false)
      loadSuppliers()
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>供应商管理</Text>
        <View style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 12, color: '#999' }}>{suppliers.length} 家供应商</Text>
          <Button className="btn btn-small btn-primary" onClick={openCreate}>+ 新增</Button>
        </View>
      </View>

      {error && !showModal && <View className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</View>}

      {loading ? <View style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</View> : (
        <>
          {suppliers.map(s => (
            <View key={s.id} className="card">
              <View className="flex-between">
                <Text style={{ fontSize: 15, fontWeight: 'bold' }}>{s.name}</Text>
                <Text className={`tag ${s.status === 1 ? 'tag-green' : 'tag-gray'}`}>{s.status === 1 ? '合作中' : '已停用'}</Text>
              </View>
              <Text className="meta">联系人：{s.contactName} · {s.contactPhone}</Text>
              {s.address && <Text className="meta">地址：{s.address}</Text>}
              <Button className="btn btn-small btn-default" style={{ marginTop: 8 }} onClick={() => openEdit(s)}>编辑</Button>
            </View>
          ))}
          {suppliers.length === 0 && <View className="empty"><Text className="icon">🏭</Text>暂无供应商</View>}
        </>
      )}

      {showModal && (
        <View className="modal-overlay" onClick={() => setShowModal(false)}>
          <View className="modal-sheet" onClick={e => e.stopPropagation()}>
            <Text style={{ fontSize: 16, marginBottom: 16, textAlign: 'center', fontWeight: 'bold' }}>{editingSupplier ? '编辑供应商' : '新增供应商'}</Text>
            <View className="form-item">
              <Text>名称 *</Text>
              <Input className="input" value={formName} onInput={e => setFormName(e.detail.value)} placeholder="供应商名称" />
            </View>
            <View className="form-item">
              <Text>联系人 *</Text>
              <Input className="input" value={formContactName} onInput={e => setFormContactName(e.detail.value)} placeholder="联系人姓名" />
            </View>
            <View className="form-item">
              <Text>联系电话 *</Text>
              <Input className="input" value={formContactPhone} onInput={e => setFormContactPhone(e.detail.value)} placeholder="联系电话" />
            </View>
            <View className="form-item">
              <Text>地址</Text>
              <Input className="input" value={formAddress} onInput={e => setFormAddress(e.detail.value)} placeholder="地址（选填）" />
            </View>
            {editingSupplier && (
              <View className="form-item">
                <Text>状态</Text>
                <select className="input" value={formStatus} onChange={e => setFormStatus(Number(e.target.value))}>
                  <option value={1}>合作中</option><option value={0}>已停用</option>
                </select>
              </View>
            )}
            {error && <Text style={{ color: '#ff4d4f', fontSize: 12, marginBottom: 8 }}>{error}</Text>}
            <Button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleSave} disabled={saving}>
              {saving ? '保存中...' : '确认保存'}
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}
