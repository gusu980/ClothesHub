import { useCallback, useEffect, useRef, useState } from 'react';
import { Row, Col, Card, Statistic } from 'antd';
import {
  ShopOutlined,
  TeamOutlined,
  AuditOutlined,
  ArrowUpOutlined,
} from '@ant-design/icons';
import { adminService } from '../../services/admin.service';
import { getErrorMessage } from '../../services/apiError';
import type { IAdminDashboard } from '../../types/shared';

export default function DashboardPage() {
  const [data, setData] = useState<IAdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // mounted flag：组件卸载后不再 setState
  const mountedRef = useRef(true);
  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getDashboard();
      if (mountedRef.current) setData(res.data);
    } catch (err) {
      if (mountedRef.current) setError(getErrorMessage(err, '加载看板数据失败'));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <Card loading style={{ minHeight: 400 }} />;
  }

  if (error || !data) {
    return <Card><p style={{ color: '#ff4d4f' }}>{error || '暂无数据'}</p></Card>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>平台数据大屏</h2>
        <p className="page-desc">ClothesHub 平台运营总览</p>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card>
            <div className="stat-card">
              <Statistic
                title="入驻商家"
                value={data.totalTenants}
                prefix={<ShopOutlined />}
                valueStyle={{ color: '#667eea' }}
              />
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <div className="stat-card">
              <Statistic
                title="平台 GMV"
                value={data.totalGmv}
                precision={0}
                prefix="¥"
                valueStyle={{ color: '#764ba2' }}
              />
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <div className="stat-card">
              <Statistic
                title="活跃用户"
                value={data.activeUsers}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#52c41a' }}
                suffix={<ArrowUpOutlined style={{ fontSize: 14, color: '#52c41a' }} />}
              />
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <div className="stat-card">
              <Statistic
                title="待审核"
                value={data.pendingAudit}
                prefix={<AuditOutlined />}
                valueStyle={{ color: data.pendingAudit > 0 ? '#faad14' : '#52c41a' }}
              />
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
