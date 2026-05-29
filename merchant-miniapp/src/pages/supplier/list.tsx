import { useState, useEffect } from 'react';
import { supplierService } from '../../services/supplier.service';
import type { ISupplier } from '@clotheshub/shared';

export default function SupplierPage() {
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<ISupplier | null>(null);
  const [formName, setFormName] = useState('');
  const [formContactName, setFormContactName] = useState('');
  const [formContactPhone, setFormContactPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formStatus, setFormStatus] = useState(1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await supplierService.getList();
      setSuppliers(res.data || []);
    } catch (err: any) {
      setError(err.message || '加载供应商失败');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingSupplier(null);
    setFormName('');
    setFormContactName('');
    setFormContactPhone('');
    setFormAddress('');
    setFormStatus(1);
    setShowModal(true);
  };

  const openEdit = (s: ISupplier) => {
    setEditingSupplier(s);
    setFormName(s.name);
    setFormContactName(s.contactName);
    setFormContactPhone(s.contactPhone);
    setFormAddress(s.address || '');
    setFormStatus(s.status);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) { setError('请输入供应商名称'); return; }
    if (!formContactName.trim()) { setError('请输入联系人'); return; }
    if (!formContactPhone.trim()) { setError('请输入联系电话'); return; }

    setSaving(true);
    setError('');
    try {
      if (editingSupplier) {
        await supplierService.update(editingSupplier.id, {
          name: formName.trim(),
          contactName: formContactName.trim(),
          contactPhone: formContactPhone.trim(),
          address: formAddress.trim() || undefined,
          status: formStatus as any,
        });
      } else {
        await supplierService.create({
          name: formName.trim(),
          contactName: formContactName.trim(),
          contactPhone: formContactPhone.trim(),
          address: formAddress.trim() || undefined,
        });
      }
      setShowModal(false);
      loadSuppliers();
    } catch (err: any) {
      setError(err.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>供应商管理</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <p>{suppliers.length} 家供应商</p>
          <button className="btn btn-small btn-primary" onClick={openCreate}>+ 新增</button>
        </div>
      </div>

      {error && !showModal && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
        <>
          {suppliers.map(s => (
            <div key={s.id} className="card">
              <div className="flex-between">
                <h3 style={{ fontSize: 15 }}>{s.name}</h3>
                <span className={`tag ${s.status === 1 ? 'tag-green' : 'tag-gray'}`}>{s.status === 1 ? '合作中' : '已停用'}</span>
              </div>
              <div className="meta">联系人：{s.contactName} · {s.contactPhone}</div>
              {s.address && <div className="meta">地址：{s.address}</div>}
              <button className="btn btn-small btn-default" style={{ marginTop: 8 }} onClick={() => openEdit(s)}>编辑</button>
            </div>
          ))}
          {suppliers.length === 0 && <div className="empty"><div className="icon">🏭</div>暂无供应商</div>}
        </>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h3>{editingSupplier ? '编辑供应商' : '新增供应商'}</h3>
            <div className="form-item"><label>名称 *</label><input className="input" value={formName} onChange={e => setFormName(e.target.value)} placeholder="供应商名称" /></div>
            <div className="form-item"><label>联系人 *</label><input className="input" value={formContactName} onChange={e => setFormContactName(e.target.value)} placeholder="联系人姓名" /></div>
            <div className="form-item"><label>联系电话 *</label><input className="input" value={formContactPhone} onChange={e => setFormContactPhone(e.target.value)} placeholder="联系电话" /></div>
            <div className="form-item"><label>地址</label><input className="input" value={formAddress} onChange={e => setFormAddress(e.target.value)} placeholder="地址（选填）" /></div>
            {editingSupplier && (
              <div className="form-item"><label>状态</label>
                <select className="input" value={formStatus} onChange={e => setFormStatus(Number(e.target.value))}>
                  <option value={1}>合作中</option><option value={0}>已停用</option>
                </select>
              </div>
            )}
            {error && <p style={{ color: '#ff4d4f', fontSize: 12, marginBottom: 8 }}>{error}</p>}
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleSave} disabled={saving}>
              {saving ? '保存中...' : '确认保存'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
