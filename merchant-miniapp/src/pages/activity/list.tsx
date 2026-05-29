import { useState, useEffect } from 'react';
import { activityService } from '../../services/activity.service';
import type { IActivity } from '@clotheshub/shared';

export default function ActivityPage() {
  const [activities, setActivities] = useState<IActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await activityService.getList();
      setActivities(res.data || []);
    } catch (err: any) {
      setError(err.message || '加载活动失败');
    } finally {
      setLoading(false);
    }
  };

  const handlePush = async (id: number) => {
    try {
      await activityService.push(id);
      loadActivities();
    } catch (err: any) {
      alert(err.message || '推送失败');
    }
  };

  return (
    <div>
      <div className="page-header"><h2>活动管理</h2><p>{activities.length} 个活动</p></div>

      {error && <div className="card" style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</div> : (
        <>
          {activities.map(a => (
            <div key={a.id} className="card">
              <div className="flex-between"><h3 style={{ fontSize: 14 }}>{a.name}</h3><span className={`tag ${a.status === 1 ? 'tag-green' : 'tag-gray'}`}>{a.status === 1 ? '进行中' : '已结束'}</span></div>
              <div className="meta">
                {a.type === 'discount' ? `折扣活动` : a.type === 'full_reduce' ? `满减活动` : `活动类型：${a.type}`}
              </div>
              <div className="meta">时间：{a.startTime} ~ {a.endTime}</div>
              <div className="flex-row" style={{ marginTop: 8 }}>
                <span className={`tag ${a.pushStatus === 1 ? 'tag-green' : 'tag-gray'}`}>{a.pushStatus === 1 ? '已推送' : '未推送'}</span>
                {a.pushStatus === 0 && <button className="btn btn-primary btn-small" onClick={() => handlePush(a.id)}>推送消息</button>}
              </div>
            </div>
          ))}
          {activities.length === 0 && <div className="empty"><div className="icon">🎉</div>暂无活动</div>}
        </>
      )}
    </div>
  );
}
