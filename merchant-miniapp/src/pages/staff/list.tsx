import { useState, useEffect } from 'react';
import { staffService } from '../../services/staff.service';

const roleMap: Record<string, string> = { owner: '店长', manager: '管理员', staff: '店员', cashier: '收银员' };

interface StaffItem {
  id: number;
  name: string;
  phone: string;
  role: string;
  status: number;
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await staffService.getList();
      setStaff(res.data || []);
    } catch (err: any) {
      setError(err.message || '加载员工列表失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header"><h2>员工管理</h2><p>{staff.length} 名员工</p></div>

      {error && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
        <>
          {staff.map(s => (
            <div key={s.id} className="card flex-between">
              <div><div style={{ fontSize: 14, fontWeight: 500 }}>{s.name}</div><div style={{ fontSize: 11, color: '#999' }}>{s.phone} · {roleMap[s.role] || s.role}</div></div>
              <span className={`tag ${s.status === 1 ? 'tag-green' : 'tag-gray'}`}>{s.status === 1 ? '在职' : '离职'}</span>
            </div>
          ))}
          {staff.length === 0 && <div className="empty"><div className="icon">👥</div>暂无员工</div>}
        </>
      )}
    </div>
  );
}
