import { View, Text, Input, Button, Textarea, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { addressService } from '../../services/address.service';
import type { IAddress, ICreateAddressDTO } from '../../types/shared';
import locationIcon from '../../assets/icons/location.svg';
import PageHeader from '../../components/PageHeader';

const EMPTY_FORM: ICreateAddressDTO = {
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  isDefault: 0,
};

export default function AddressPage() {
  const [addresses, setAddresses] = useState<IAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ICreateAddressDTO>({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const fetchAddresses = async () => {
    try {
      const res = await addressService.getList();
      setAddresses(res.data || []);
    } catch {
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const openAddModal = () => {
    setEditId(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  };

  const openEditModal = (addr: IAddress) => {
    setEditId(addr.id);
    setForm({
      name: addr.name,
      phone: addr.phone,
      province: addr.province,
      city: addr.city,
      district: addr.district,
      detail: addr.detail,
      isDefault: addr.isDefault,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { showToast('请输入姓名'); return; }
    if (!form.phone.trim()) { showToast('请输入手机号'); return; }
    if (!form.province.trim() || !form.city.trim()) { showToast('请输入省市区'); return; }
    if (!form.detail.trim()) { showToast('请输入详细地址'); return; }

    setSaving(true);
    try {
      if (editId) {
        await addressService.update(editId, form);
        showToast('更新成功');
      } else {
        await addressService.create(form);
        showToast('添加成功');
      }
      setShowModal(false);
      fetchAddresses();
    } catch {
      showToast('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await addressService.remove(id);
      setConfirmDelete(null);
      showToast('已删除');
      fetchAddresses();
    } catch {
      showToast('删除失败');
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await addressService.setDefault(id);
      showToast('已设为默认');
      fetchAddresses();
    } catch {
      showToast('设置失败');
    }
  };

  if (loading) {
    return (
      <View className="page">
        <PageHeader title="收货地址" fallbackUrl="/pages/profile/index" fallbackIsTab />
        <View className="loading-state">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="page">
      <PageHeader
        title="收货地址"
        fallbackUrl="/pages/profile/index"
        fallbackIsTab
      />

      {addresses.length === 0 ? (
        <View className="empty-state">
          <View className="empty-state-icon"><Image src={locationIcon} className="empty-state-img" mode="aspectFit" /></View>
          <Text className="empty-state-title">暂无收货地址</Text>
          <Text className="empty-state-desc">添加一个地址，下单更快一步</Text>
        </View>
      ) : (
        addresses.map(a => (
          <View key={a.id} className="card" style={{ position: 'relative' }}>
            <View className="flex-between">
              <Text style={{ fontSize: 14, fontWeight: 500 }}>{a.name} {a.phone}</Text>
              {a.isDefault === 1 && <Text className="tag tag-primary">默认</Text>}
            </View>
            <View style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
              <Text>{a.province}{a.city}{a.district} {a.detail}</Text>
            </View>
            <View style={{ display: 'flex', gap: 12, marginTop: 8, borderTop: '1px solid var(--color-border-subtle)', paddingTop: 8 }}>
              {a.isDefault !== 1 && (
                <Text style={{ fontSize: 12, color: 'var(--color-primary)' }} onClick={() => handleSetDefault(a.id)}>设为默认</Text>
              )}
              <Text style={{ fontSize: 12, color: 'var(--color-primary)' }} onClick={() => openEditModal(a)}>编辑</Text>
              <Text style={{ fontSize: 12, color: 'var(--color-danger)' }} onClick={() => setConfirmDelete(a.id)}>删除</Text>
            </View>

            {confirmDelete === a.id && (
              <View style={{
                position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.95)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                borderRadius: 8, gap: 12,
              }}>
                <View style={{ fontSize: 14, color: 'var(--color-text)' }}><Text>确定删除该地址？</Text></View>
                <View style={{ display: 'flex', gap: 12 }}>
                  <Button className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(null)}>取消</Button>
                  <Button className="btn btn-primary btn-sm" onClick={() => handleDelete(a.id)}>确定</Button>
                </View>
              </View>
            )}
          </View>
        ))
      )}

      <Button className="btn btn-primary" style={{ width: 'calc(100% - var(--space-8))', margin: '0 var(--space-4)' }} onClick={openAddModal}>+ 新增收货地址</Button>

      {showModal && (
        <View className="modal-overlay" onClick={() => setShowModal(false)}>
          <View className="modal-sheet" onClick={(e: any) => e.stopPropagation()}>
            <Text style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>{editId ? '编辑地址' : '新增地址'}</Text>

            <View style={{ marginBottom: 12 }}>
              <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4, display: 'block' }}>收货人</Text>
              <Input className="form-input" placeholder="请输入姓名" value={form.name} onInput={(e: any) => setForm({ ...form, name: e.detail.value })} />
            </View>

            <View style={{ marginBottom: 12 }}>
              <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4, display: 'block' }}>手机号</Text>
              <Input className="form-input" placeholder="请输入手机号" value={form.phone} onInput={(e: any) => setForm({ ...form, phone: e.detail.value })} />
            </View>

            <View style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4, display: 'block' }}>省</Text>
                <Input className="form-input" placeholder="省" value={form.province} onInput={(e: any) => setForm({ ...form, province: e.detail.value })} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4, display: 'block' }}>市</Text>
                <Input className="form-input" placeholder="市" value={form.city} onInput={(e: any) => setForm({ ...form, city: e.detail.value })} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4, display: 'block' }}>区</Text>
                <Input className="form-input" placeholder="区" value={form.district} onInput={(e: any) => setForm({ ...form, district: e.detail.value })} />
              </View>
            </View>

            <View style={{ marginBottom: 12 }}>
              <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4, display: 'block' }}>详细地址</Text>
              <Textarea className="form-input" placeholder="请输入详细地址" value={form.detail} onInput={(e: any) => setForm({ ...form, detail: e.detail.value })} style={{ resize: 'none' }} />
            </View>

            <View style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Input
                type="checkbox"
                checked={form.isDefault === 1}
                onClick={() => setForm({ ...form, isDefault: form.isDefault === 1 ? 0 : 1 })}
              />
              <Text style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>设为默认地址</Text>
            </View>

            <View style={{ display: 'flex', gap: 8 }}>
              <Button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>取消</Button>
              <Button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave} disabled={saving}>
                {saving ? '保存中...' : '保存'}
              </Button>
            </View>
          </View>
        </View>
      )}

      {/* Toast */}
      {toast && (
        <View className="toast-inline">
          <Text>{toast}</Text>
        </View>
      )}
    </View>
  );
}