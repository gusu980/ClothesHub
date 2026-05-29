import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Card, Button, Tag, Space, Modal, Input, message } from 'antd';
import { CheckOutlined, CloseOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { tenantService } from '../../services/tenant.service';
import type { ITenant } from '@clotheshub/shared';

/** 审核状态标签：待审核(蓝)、已通过(绿)、已驳回(红) */
const AuditStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: '待审核', color: 'processing' },
  1: { label: '已通过', color: 'success' },
  2: { label: '已驳回', color: 'error' },
};

const { TextArea } = Input;

export default function TenantAuditPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<ITenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [rejectModal, setRejectModal] = useState<{ visible: boolean; tenantId: string; tenantName: string; remark: string }>({
    visible: false,
    tenantId: '',
    tenantName: '',
    remark: '',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch tenants with auditStatus=0 (pending review)
      const res = await tenantService.getList({ status: 0, page: 1, pageSize: 100 });
      setData(res.data?.list || []);
    } catch (err: any) {
      message.error(err.message || '加载审核列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /** 审核通过：status 设为 1(正常)，auditStatus 设为 1(已通过) */
  const handleApprove = (id: string, name: string) => {
    Modal.confirm({
      title: '确认审核通过',
      content: `确认批准"${name}"的入驻申请？审核通过后将为商家开通试用。`,
      okText: '确认通过',
      cancelText: '取消',
      onOk: async () => {
        try {
          await tenantService.approve(id);
          message.success('审核通过，已开通试用');
          fetchData();
        } catch (err: any) {
          message.error(err.message || '审核操作失败');
        }
      },
    });
  };

  /** 审核驳回：status 保持 0(待审核)，auditStatus 设为 2(已驳回)，需填写驳回原因 */
  const handleRejectConfirm = async () => {
    if (!rejectModal.remark.trim()) {
      message.warning('请填写驳回原因');
      return;
    }
    try {
      await tenantService.reject(rejectModal.tenantId, { remark: rejectModal.remark.trim() });
      message.success('已驳回该申请');
      setRejectModal({ visible: false, tenantId: '', tenantName: '', remark: '' });
      fetchData();
    } catch (err: any) {
      message.error(err.message || '驳回操作失败');
    }
  };

  const columns: ColumnsType<ITenant> = [
    {
      title: '商家ID',
      dataIndex: 'id',
      width: 100,
    },
    {
      title: '店铺名称',
      dataIndex: 'name',
      width: 180,
      render: (name: string, record: ITenant) => (
        <a onClick={() => navigate(`/tenant/${record.id}`)}>{name}</a>
      ),
    },
    {
      title: '联系人',
      dataIndex: 'contactName',
      width: 100,
    },
    {
      title: '联系电话',
      dataIndex: 'contactPhone',
      width: 130,
    },
    {
      title: '店铺简介',
      dataIndex: 'description',
      ellipsis: true,
      width: 250,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      width: 170,
      render: (v: string) => (v ? new Date(v).toLocaleString() : '-'),
    },
    {
      title: '审核状态',
      dataIndex: 'auditStatus',
      width: 100,
      render: (auditStatus: number) => {
        const info = AuditStatusMap[auditStatus];
        return <Tag color={info?.color}>{info?.label || '未知'}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_, record: ITenant) => (
        <Space>
          <Button
            type="link"
            size="small"
            onClick={() => navigate(`/tenant/${record.id}`)}
          >
            查看资料
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<CheckOutlined />}
            onClick={() => handleApprove(record.id, record.name)}
          >
            通过
          </Button>
          <Button
            danger
            size="small"
            icon={<CloseOutlined />}
            onClick={() => setRejectModal({ visible: true, tenantId: record.id, tenantName: record.name, remark: '' })}
          >
            驳回
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>入驻审核</h2>
        <p className="page-desc">审核商家入驻申请，查看营业执照与身份信息</p>
      </div>

      <Card
        title={`待审核申请（${data.length}）`}
        extra={<Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>}
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={false}
          locale={{ emptyText: '暂无待审核的商家' }}
        />
      </Card>

      <Modal
        title={`驳回入驻申请 - ${rejectModal.tenantName}`}
        open={rejectModal.visible}
        onOk={handleRejectConfirm}
        onCancel={() => setRejectModal({ visible: false, tenantId: '', tenantName: '', remark: '' })}
        okText="确认驳回"
        cancelText="取消"
        okButtonProps={{ danger: true }}
      >
        <p style={{ marginBottom: 12 }}>请填写驳回原因（auditRemark），商家将收到通知：</p>
        <TextArea
          rows={4}
          placeholder="如：营业执照不清晰、经营范围不符等"
          value={rejectModal.remark}
          onChange={(e) => setRejectModal({ ...rejectModal, remark: e.target.value })}
        />
      </Modal>
    </div>
  );
}
