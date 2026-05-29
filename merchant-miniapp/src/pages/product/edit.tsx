import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '../../services/product.service';
import type { IProduct, ICategory, ICreateSkuDTO } from '@clotheshub/shared';

export default function ProductEditPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<ICategory[]>([]);

  // Form fields
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(0);
  const [price, setPrice] = useState(0);
  const [originalPrice, setOriginalPrice] = useState(0);
  const [costPrice, setCostPrice] = useState(0);
  const [mainImage, setMainImage] = useState('');
  const [images, setImages] = useState('');
  const [description, setDescription] = useState('');
  const [tryonEnabled, setTryonEnabled] = useState(0);
  const [status, setStatus] = useState(1);
  const [skus, setSkus] = useState<ICreateSkuDTO[]>([{ color: '', size: '', price: 0, stock: 0 }]);

  useEffect(() => {
    loadCategories();
    if (isEdit && id) {
      loadProduct(Number(id));
    }
  }, [id]);

  const loadCategories = async () => {
    try {
      const res = await productService.getCategories();
      setCategories(res.data || []);
    } catch {
      // Silently fail - categories are optional
    }
  };

  const loadProduct = async (productId: number) => {
    setLoading(true);
    try {
      const res = await productService.getDetail(productId);
      const p: IProduct = res.data;
      setName(p.name);
      setCategoryId(p.categoryId);
      setPrice(p.price);
      setOriginalPrice(p.originalPrice || 0);
      setCostPrice(p.costPrice || 0);
      setMainImage(p.mainImage || '');
      setImages((p.images || []).join('\n'));
      setDescription(p.description || '');
      setTryonEnabled(p.tryonEnabled);
      setStatus(p.status);
      if (p.skus && p.skus.length > 0) {
        setSkus(p.skus.map(s => ({ color: s.color, size: s.size, price: s.price, stock: s.stock })));
      }
    } catch (err: any) {
      setError(err.message || '加载商品失败');
    } finally {
      setLoading(false);
    }
  };

  const addSku = () => {
    setSkus([...skus, { color: '', size: '', price: 0, stock: 0 }]);
  };

  const removeSku = (index: number) => {
    if (skus.length <= 1) return;
    setSkus(skus.filter((_, i) => i !== index));
  };

  const updateSku = (index: number, field: keyof ICreateSkuDTO, value: string | number) => {
    const newSkus = [...skus];
    (newSkus[index] as any)[field] = value;
    setSkus(newSkus);
  };

  const handleSubmit = async () => {
    if (!name.trim()) { setError('请输入商品名称'); return; }
    if (!categoryId) { setError('请选择分类'); return; }
    if (price <= 0) { setError('请输入有效价格'); return; }
    if (skus.some(s => !s.color || !s.size)) { setError('请完善所有SKU的颜色和尺码'); return; }

    setSaving(true);
    setError('');

    const imageData = images ? images.split('\n').map(s => s.trim()).filter(Boolean) : [];
    const payload = {
      name: name.trim(),
      categoryId,
      price,
      originalPrice: originalPrice || undefined,
      costPrice: costPrice || undefined,
      mainImage: mainImage || undefined,
      images: imageData.length > 0 ? imageData : undefined,
      description: description || undefined,
      tryonEnabled,
      status: status as any,
      skus,
    };

    try {
      if (isEdit && id) {
        await productService.update(Number(id), payload);
      } else {
        await productService.create(payload as any);
      }
      navigate('/products');
    } catch (err: any) {
      setError(err.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-small btn-default" onClick={() => navigate('/products')}>← 返回</button>
        <h2 style={{ marginLeft: 8 }}>{isEdit ? '编辑商品' : '新建商品'}</h2>
      </div>

      {error && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      <div className="card">
        <div className="form-item"><label>商品名称 *</label><input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="请输入商品名称" /></div>
        <div className="form-item"><label>分类 *</label>
          <select className="input" value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}>
            <option value={0}>请选择分类</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="form-item"><label>售价 *</label><input className="input" type="number" value={price || ''} onChange={e => setPrice(Number(e.target.value))} placeholder="销售价格" /></div>
        <div className="form-item"><label>原价</label><input className="input" type="number" value={originalPrice || ''} onChange={e => setOriginalPrice(Number(e.target.value))} placeholder="划线价（选填）" /></div>
        <div className="form-item"><label>成本价</label><input className="input" type="number" value={costPrice || ''} onChange={e => setCostPrice(Number(e.target.value))} placeholder="成本价（选填）" /></div>
        <div className="form-item"><label>主图URL</label><input className="input" value={mainImage} onChange={e => setMainImage(e.target.value)} placeholder="商品主图链接" /></div>
        <div className="form-item"><label>图片列表（每行一个URL）</label><textarea className="input" rows={3} value={images} onChange={e => setImages(e.target.value)} placeholder="图片链接，每行一个" /></div>
        <div className="form-item"><label>描述</label><textarea className="input" rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="商品描述" /></div>
        <div className="form-item"><label>在线试衣</label>
          <select className="input" value={tryonEnabled} onChange={e => setTryonEnabled(Number(e.target.value))}>
            <option value={0}>关闭</option><option value={1}>开启</option>
          </select>
        </div>
        {isEdit && <div className="form-item"><label>状态</label>
          <select className="input" value={status} onChange={e => setStatus(Number(e.target.value))}>
            <option value={1}>上架</option><option value={0}>下架</option>
          </select>
        </div>}
      </div>

      <div className="card">
        <div className="card-header flex-between">
          <h3>SKU 规格</h3>
          <button className="btn btn-small btn-primary" onClick={addSku}>+ 添加SKU</button>
        </div>
        {skus.map((sku, i) => (
          <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input className="input" style={{ flex: 1, minWidth: 60 }} placeholder="颜色" value={sku.color} onChange={e => updateSku(i, 'color', e.target.value)} />
              <input className="input" style={{ flex: 1, minWidth: 60 }} placeholder="尺码" value={sku.size} onChange={e => updateSku(i, 'size', e.target.value)} />
              <input className="input" style={{ width: 80 }} type="number" placeholder="价格" value={sku.price || ''} onChange={e => updateSku(i, 'price', Number(e.target.value))} />
              <input className="input" style={{ width: 80 }} type="number" placeholder="库存" value={sku.stock || ''} onChange={e => updateSku(i, 'stock', Number(e.target.value))} />
              {skus.length > 1 && <button className="btn btn-small btn-danger" onClick={() => removeSku(i)}>删除</button>}
            </div>
          </div>
        ))}
      </div>

      <button className="btn btn-primary" style={{ width: '100%', marginTop: 12 }} onClick={handleSubmit} disabled={saving}>
        {saving ? '保存中...' : (isEdit ? '保存修改' : '创建商品')}
      </button>
    </div>
  );
}
