import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Tag, Button, Space, Skeleton, message } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { tenantService } from '../../services/tenant.service';
import type { ITenant } from '@clotheshub/shared';

/** 租户状态映射 */
const TenantStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: '待审核', color: 'processing' },
  1: { label: '正常', color: 'success' },
  2: { label: '已禁用', color: 'error' },
  3: { label: '到期冻结', color: 'warning' },
  4: { label: '已注销', color: 'default' },
};

/** 审核状态映射 */
const AuditStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: '待审核', color: 'processing' },
  1: { label: '已通过', color: 'success' },
  2: { label: '已驳回', color: 'error' },
};

const PlanMap: Record<string, { label: string; color: string }> = {
  trial: { label: '试用版', color: 'blue' },
  free: { label: '免费版', color: 'green' },
  standard: { label: '标准版', color: 'purple' },
  premium: { label: '高级版', color: 'gold' },
};

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState<ITenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) loadTenant(id);
  }, [id]);

  const loadTenant = async (tenantId: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await tenantService.getDetail(tenantId);
      setTenant(res.data);
    } catch (err: any) {
      setError(err.message || '加载商家详情失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Skeleton active paragraph={{ rows: 10 }} />;
  }

  if (error || !tenant) {
    return (
      <Card>
        <p style={{ color: '#ff4d4f' }}>{error || '商家不存在'}</p>
        <Button onClick={() => navigate('/tenant/list')}>返回列表</Button>
      </Card>
    );
  }

  const statusInfo = TenantStatusMap[tenant.status];
  const auditInfo = AuditStatusMap[tenant.auditStatus];
  const planInfo = PlanMap[tenant.plan];

  const handleDisable = async () => {
    try {
      await tenantService.updateStatus(tenant.id, { status: 2 });
      message.success('已禁用该商家');
      loadTenant(tenant.id);
    } catch (err: any) {
      message.error(err.message || '操作失败');
    }
  };

  const handleEnable = async () => {
    try {
      await tenantService.updateStatus(tenant.id, { status: 1 });
      message.success('已启用该商家');
      loadTenant(tenant.id);
    } catch (err: any) {
      message.error(err.message || '操作失败');
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          返回
        </Button>
        <div>
          <h2 style={{ marginBottom: 0 }}>{tenant.name}</h2>
        </div>
      </div>

      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        <Card title="基本信息">
          <Descriptions bordered column={{ xs: 1, sm: 2 }}>
            <Descriptions.Item label="商家ID">{tenant.id}</Descriptions.Item>
            <Descriptions.Item label="店铺名称">{tenant.name}</Descriptions.Item>
            <Descriptions.Item label="联系人">{tenant.contactName}</Descriptions.Item>
            <Descriptions.Item label="联系电话">{tenant.contactPhone}</Descriptions.Item>
            <Descriptions.Item label="租户状态">
              <Tag color={statusInfo?.color}>{statusInfo?.label || '未知'}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="审核状态">
              <Tag color={auditInfo?.color}>{auditInfo?.label || '未知'}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="套餐">
              <Tag color={planInfo?.color}>{planInfo?.label || tenant.plan}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="入驻时间">
              {tenant.createdAt ? new Date(tenant.createdAt).toLocaleString() : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="审核时间">
              {tenant.auditedAt ? new Date(tenant.auditedAt).toLocaleString() : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="试用期">
              {tenant.trialStart
                ? `${tenant.trialStart} ~ ${tenant.trialEnd}`
                : '暂未开通'}
            </Descriptions.Item>
            <Descriptions.Item label="审核备注">
              {tenant.auditRemark || '无'}
            </Descriptions.Item>
            <Descriptions.Item label="店铺简介" span={2}>
              {tenant.description || '暂无'}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="入驻资料">
          <Descriptions bordered column={{ xs: 1, sm: 2 }}>
            <Descriptions.Item label="营业执照">
              {tenant.licenseImage ? (
                <span>[已上传]</span>
              ) : (
                <span style={{ color: '#ccc' }}>未上传</span>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="身份证">
              {tenant.idCardImage ? (
                <span>[已上传]</span>
              ) : (
                <span style={{ color: '#ccc' }}>未上传</span>
              )}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="操作">
          <Space>
            {tenant.status === 1 && (
              <Button danger onClick={handleDisable}>
                禁用商家
              </Button>
            )}
            {tenant.status === 2 && (
              <Button type="primary" onClick={handleEnable}>
                启用商家
              </Button>
            )}
            <Button onClick={() => navigate(`/tenant/billing?id=${tenant.id}`)}>
              套餐管理
            </Button>
          </Space>
        </Card>
      </Space>
    </div>
  );
}
