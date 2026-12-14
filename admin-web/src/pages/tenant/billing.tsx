import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Table, Card, Button, Tag, Select, message, Modal } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { tenantService } from '../../services/tenant.service';
import { getErrorMessage } from '../../services/apiError';
import { TenantStatusMap, PlanMap } from '../../constants/statusMaps';
import type { ITenant, PlanType } from '../../types/shared';

export default function TenantBillingPage() {
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('id');

  const [data, setData] = useState<ITenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [planModal, setPlanModal] = useState<{ visible: boolean; tenantId: string; tenantName: string }>({
    visible: false,
    tenantId: '',
    tenantName: '',
  });
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('standard');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await tenantService.getList({ page: 1, pageSize: 100 });
      const list = res.data?.list || [];
      // 后端暂不支持"排除已注销(status=4)"过滤参数，保留前端过滤；
      // 计数文案统一按过滤后的 data.length 展示（见下方"共 X 条"）
      setData(list.filter(t => t.status !== 4));
    } catch (err) {
      message.error(getErrorMessage(err, '加载商家列表失败'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChangePlan = async () => {
    try {
      await tenantService.updatePlan(planModal.tenantId, selectedPlan);
      message.success(`已将"${planModal.tenantName}"套餐变更为 ${PlanMap[selectedPlan]?.label || selectedPlan}`);
      setPlanModal({ visible: false, tenantId: '', tenantName: '' });
      fetchData();
    } catch (err) {
      message.error(getErrorMessage(err, '变更套餐失败'));
    }
  };

  const columns: ColumnsType<ITenant> = [
    {
      title: '商家ID',
      dataIndex: 'id',
      width: 90,
    },
    {
      title: '店铺名称',
      dataIndex: 'name',
      width: 200,
      render: (name: string, record: ITenant) => (
        <span style={{ fontWeight: highlightId === record.id ? 700 : 400 }}>{name}</span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: number) => {
        const info = TenantStatusMap[status];
        return <Tag color={info?.color}>{info?.label || '未知'}</Tag>;
      },
    },
    {
      title: '当前套餐',
      dataIndex: 'plan',
      width: 120,
      render: (plan: string) => {
        const info = PlanMap[plan];
        return <Tag color={info?.color}>{info?.label || plan}</Tag>;
      },
    },
    {
      title: '试用期',
      key: 'trial',
      width: 200,
      render: (_, record: ITenant) => {
        if (!record.trialStart) return '-';
        return `${record.trialStart} ~ ${record.trialEnd}`;
      },
    },
    {
      title: '入驻时间',
      dataIndex: 'createdAt',
      width: 170,
      render: (v: string) => (v ? new Date(v).toLocaleString() : '-'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (_, record: ITenant) => (
        <Button
          type="link"
          size="small"
          onClick={() => {
            setSelectedPlan(record.plan as PlanType);
            setPlanModal({ visible: true, tenantId: record.id, tenantName: record.name });
          }}
        >
          变更套餐
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>套餐管理</h2>
        <p className="page-desc">管理商家套餐方案，支持试用/免费/标准/高级套餐变更</p>
      </div>

      <Card
        extra={<Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>}
      >
        <p style={{ marginBottom: 12, color: '#999' }}>
          共 {data.length} 条（已排除注销商家）
        </p>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          rowClassName={(record) => (highlightId === record.id ? 'ant-table-row-selected' : '')}
          pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
        />
      </Card>

      <Modal
        title={`变更套餐 - ${planModal.tenantName}`}
        open={planModal.visible}
        onOk={handleChangePlan}
        onCancel={() => setPlanModal({ visible: false, tenantId: '', tenantName: '' })}
        okText="确认变更"
        cancelText="取消"
      >
        <p style={{ marginBottom: 12 }}>选择新套餐方案：</p>
        <Select
          style={{ width: '100%' }}
          value={selectedPlan}
          onChange={setSelectedPlan}
          options={[
            { value: 'trial', label: '试用版（30天试用）' },
            { value: 'free', label: '免费版（基础功能）' },
            { value: 'standard', label: '标准版（完整功能）' },
            { value: 'premium', label: '高级版（全部功能 + 专属支持）' },
          ]}
        />
      </Modal>
    </div>
  );
}
