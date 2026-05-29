import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { addressService } from '../../services/address.service';
import type { IAddress, ICreateAddressDTO } from '@clotheshub/shared';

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
  const navigate = useNavigate();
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
    return <div className="empty"><div className="icon">⏳</div>加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>← 返回</button>
        <h2 style={{ marginTop: 8 }}>收货地址</h2>
      </div>

      {addresses.length === 0 ? (
        <div className="empty">
          <div className="icon">📍</div>
          暂无收货地址
        </div>
      ) : (
        addresses.map(a => (
          <div key={a.id} className="card" style={{ position: 'relative' }}>
            <div className="flex-between">
              <span style={{ fontSize: 14, fontWeight: 500 }}>{a.name} {a.phone}</span>
              {a.isDefault === 1 && <span className="tag tag-pink">默认</span>}
            </div>
            <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
              {a.province}{a.city}{a.district} {a.detail}
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8, borderTop: '1px solid #f5f5f5', paddingTop: 8 }}>
              {a.isDefault !== 1 && (
                <span style={{ fontSize: 12, color: '#ff4d8f', cursor: 'pointer' }} onClick={() => handleSetDefault(a.id)}>设为默认</span>
              )}
              <span style={{ fontSize: 12, color: '#1890ff', cursor: 'pointer' }} onClick={() => openEditModal(a)}>编辑</span>
              <span style={{ fontSize: 12, color: '#ff4d4f', cursor: 'pointer' }} onClick={() => setConfirmDelete(a.id)}>删除</span>
            </div>

            {/* 删除确认 */}
            {confirmDelete === a.id && (
              <div style={{
                position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.95)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                borderRadius: 8, gap: 12,
              }}>
                <div style={{ fontSize: 14, color: '#333' }}>确定删除该地址？</div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn btn-outline btn-small" onClick={() => setConfirmDelete(null)}>取消</button>
                  <button className="btn btn-primary btn-small" onClick={() => handleDelete(a.id)}>确定</button>
                </div>
              </div>
            )}
          </div>
        ))
      )}

      {/* 新增地址按钮 */}
      <div style={{ padding: '12px' }}>
        <button className="btn btn-primary" onClick={openAddModal}>+ 新增收货地址</button>
      </div>

      {/* 编辑/新增弹窗 */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>{editId ? '编辑地址' : '新增地址'}</h3>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, color: '#666', marginBottom: 4, display: 'block' }}>收货人</label>
              <input className="input" placeholder="请输入姓名" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, color: '#666', marginBottom: 4, display: 'block' }}>手机号</label>
              <input className="input" placeholder="请输入手机号" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 13, color: '#666', marginBottom: 4, display: 'block' }}>省</label>
                <input className="input" placeholder="省" value={form.province} onChange={e => setForm({ ...form, province: e.target.value })} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 13, color: '#666', marginBottom: 4, display: 'block' }}>市</label>
                <input className="input" placeholder="市" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 13, color: '#666', marginBottom: 4, display: 'block' }}>区</label>
                <input className="input" placeholder="区" value={form.district} onChange={e => setForm({ ...form, district: e.target.value })} />
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, color: '#666', marginBottom: 4, display: 'block' }}>详细地址</label>
              <textarea className="input" placeholder="请输入详细地址" rows={2} value={form.detail} onChange={e => setForm({ ...form, detail: e.target.value })} style={{ resize: 'none' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <input
                type="checkbox"
                checked={form.isDefault === 1}
                onChange={e => setForm({ ...form, isDefault: e.target.checked ? 1 : 0 })}
              />
              <span style={{ fontSize: 13, color: '#666' }}>设为默认地址</span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>取消</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave} disabled={saving}>
                {saving ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: '40%', left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '10px 24px',
          borderRadius: 8, fontSize: 14, zIndex: 999, whiteSpace: 'nowrap',
        }}>
          {toast}
        </div>
      )}
    </div>
  );
}
