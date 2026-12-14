import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Card, Input, Select, Button, Tag, Space, Popconfirm, message } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { tenantService } from '../../services/tenant.service';
import { getErrorMessage } from '../../services/apiError';
import { TenantStatusMap, AuditStatusMap, PlanMap } from '../../constants/statusMaps';
import type { ITenant } from '../../types/shared';

export default function TenantListPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<ITenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<number | ''>('');
  const [keyword, setKeyword] = useState('');

  // keyword 用 ref 保存，避免每次输入都触发 fetchData 导致请求风暴
  const keywordRef = useRef(keyword);
  // 请求序号：防止旧响应覆盖新结果（竞态）
  const requestIdRef = useRef(0);
  // mounted flag：组件卸载后不再 setState
  const mountedRef = useRef(true);
  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchData = useCallback(async (searchKeyword?: string) => {
    // 传入新关键词时（搜索/回车触发）更新 ref；否则沿用当前值
    if (searchKeyword !== undefined) keywordRef.current = searchKeyword;
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const res = await tenantService.getList({
        status: statusFilter !== '' ? statusFilter : undefined,
        keyword: keywordRef.current || undefined,
        page,
        pageSize,
      });
      if (requestId !== requestIdRef.current || !mountedRef.current) return;
      setData(res.data?.list || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      if (requestId !== requestIdRef.current || !mountedRef.current) return;
      message.error(getErrorMessage(err, '加载商家列表失败'));
    } finally {
      if (requestId === requestIdRef.current && mountedRef.current) setLoading(false);
    }
  }, [statusFilter, page, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /** 搜索：仅在确认搜索时更新 keyword ref 并重新请求 */
  const handleSearch = (value: string) => {
    keywordRef.current = value;
    // 页码由状态变化触发 fetchData（携带最新 keywordRef）
    if (page === 1) {
      fetchData(value);
    } else {
      setPage(1);
    }
  };

  const handleDisable = async (id: string) => {
    try {
      await tenantService.updateStatus(id, { status: 2 });
      message.success('已禁用该商家');
      fetchData();
    } catch (err) {
      message.error(getErrorMessage(err, '操作失败'));
    }
  };

  const handleEnable = async (id: string) => {
    try {
      await tenantService.updateStatus(id, { status: 1 });
      message.success('已启用该商家');
      fetchData();
    } catch (err) {
      message.error(getErrorMessage(err, '操作失败'));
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
      title: '租户状态',
      dataIndex: 'status',
      width: 100,
      render: (status: number) => {
        const info = TenantStatusMap[status];
        return <Tag color={info?.color}>{info?.label || '未知'}</Tag>;
      },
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
      title: '套餐',
      dataIndex: 'plan',
      width: 100,
      render: (plan: string) => {
        const info = PlanMap[plan];
        return <Tag color={info?.color}>{info?.label || plan}</Tag>;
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
      width: 160,
      fixed: 'right',
      render: (_, record: ITenant) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => navigate(`/tenant/${record.id}`)}>
            详情
          </Button>
          {record.status === 1 && (
            <Popconfirm
              title="确认禁用该商家？"
              onConfirm={() => handleDisable(record.id)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="link" size="small" danger>
                禁用
              </Button>
            </Popconfirm>
          )}
          {record.status === 2 && (
            <Popconfirm
              title="确认重新启用该商家？"
              onConfirm={() => handleEnable(record.id)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="link" size="small">
                启用
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>商家列表</h2>
        <p className="page-desc">管理平台所有入驻商家</p>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder="商家状态"
            allowClear
            style={{ width: 140 }}
            value={statusFilter !== '' ? statusFilter : undefined}
            onChange={(v) => {
              setStatusFilter(v ?? '');
              setPage(1);
            }}
            options={[
              { value: 0, label: '待审核' },
              { value: 1, label: '正常' },
              { value: 2, label: '已禁用' },
              { value: 3, label: '到期冻结' },
              { value: 4, label: '已注销' },
            ]}
          />
          <Input.Search
            placeholder="搜索店铺名称 / 联系人 / 电话"
            allowClear
            style={{ width: 300 }}
            prefix={<SearchOutlined />}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onSearch={handleSearch}
          />
          <Button icon={<ReloadOutlined />} onClick={() => fetchData()}>
            刷新
          </Button>
        </Space>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1300 }}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `共 ${t} 条`,
            onChange: (p, ps) => {
              setPage(p);
              setPageSize(ps);
            },
          }}
        />
      </Card>
    </div>
  );
}
