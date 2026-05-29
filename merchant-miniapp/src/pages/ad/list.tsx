import { useState, useEffect } from 'react';
import { adService } from '../../services/ad.service';
import type { IAd } from '@clotheshub/shared';

export default function AdPage() {
  const [ads, setAds] = useState<IAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAds();
  }, []);

  const loadAds = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adService.getList();
      setAds(res.data || []);
    } catch (err: any) {
      setError(err.message || '加载广告失败');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: number, current: number) => {
    try {
      await adService.updateStatus(id, current === 1 ? 0 : 1);
      loadAds();
    } catch (err: any) {
      alert(err.message || '操作失败');
    }
  };

  return (
    <div>
      <div className="page-header"><h2>广告位管理</h2><p>{ads.length} 个广告位</p></div>

      {error && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
        <>
          {ads.map(a => (
            <div key={a.id} className="card">
              <div className="flex-between"><h3 style={{ fontSize: 14 }}>{a.title}</h3><span className={`tag ${a.status === 1 ? 'tag-green' : 'tag-gray'}`}>{a.status === 1 ? '投放中' : '已暂停'}</span></div>
              <div className="meta">类型：{a.type} · 位置：{a.position || '-'}</div>
              <div className="meta">有效期：{a.startTime} ~ {a.endTime}</div>
              <button className={`btn btn-small ${a.status === 1 ? 'btn-danger' : 'btn-primary'}`} style={{ marginTop: 8 }} onClick={() => handleToggle(a.id, a.status)}>{a.status === 1 ? '暂停投放' : '开始投放'}</button>
            </div>
          ))}
          {ads.length === 0 && <div className="empty"><div className="icon">📢</div>暂无广告</div>}
        </>
      )}
    </div>
  );
}
