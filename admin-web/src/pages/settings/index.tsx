import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Card, Button, Tag, Space, Modal, Input, Form, message, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { adminService } from '../../services/admin.service';
import { getErrorMessage } from '../../services/apiError';
import { useAuthStore } from '../../store/authStore';

/** 本地公告类型 - 后端无对应 API，暂时使用本地状态 */
interface Announcement {
  id: number;
  title: string;
  content: string;
  status: 0 | 1;
  createdAt: string;
  updatedAt: string;
}

const { TextArea } = Input;

/** 本地公告初始数据（后端无公告 API，组件内 useState 管理，仅本地演示） */
const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    title: '关于五一劳动节期间平台服务调整通知',
    content: '各位商家，五一劳动节期间（5月1日-5月5日），平台审核服务将暂停，5月6日恢复正常。请提前安排好商品上架和活动发布计划。',
    status: 1,
    createdAt: '2026-04-28 10:00:00',
    updatedAt: '2026-04-28 10:00:00',
  },
  {
    id: 2,
    title: '平台新版商家入驻流程上线通知',
    content: '为提升入驻效率，平台已优化商家入驻审核流程，新增OCR自动识别营业执照功能。新入驻商家可享受7天快速审核通道。',
    status: 1,
    createdAt: '2026-05-15 09:00:00',
    updatedAt: '2026-05-15 09:00:00',
  },
  {
    id: 3,
    title: '关于加强商品图片合规审核的通知',
    content: '根据最新平台规范，所有商品主图不得包含第三方平台水印、二维码及其他引流信息。违规商品将被系统自动下架。请各商家及时自查整改。',
    status: 1,
    createdAt: '2026-05-20 14:00:00',
    updatedAt: '2026-05-20 14:00:00',
  },
  {
    id: 4,
    title: '平台618大促活动规则（草案）',
    content: '618年中大促即将到来，平台将推出限时折扣、满减优惠、新人专享等多重玩法。招商报名将于6月1日正式开始，敬请关注。',
    status: 0,
    createdAt: '2026-05-25 11:00:00',
    updatedAt: '2026-05-27 16:00:00',
  },
];

export default function SettingsPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [data, setData] = useState<Announcement[]>([...INITIAL_ANNOUNCEMENTS]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  // 发布状态受控 state（Button.Group 的 setFieldValue 不会触发重渲染）
  const [publishStatus, setPublishStatus] = useState<0 | 1>(1);
  const [form] = Form.useForm();
  const [changePwdVisible, setChangePwdVisible] = useState(false);
  const [pwdForm] = Form.useForm();

  const handleCreate = () => {
    setEditing(null);
    setPublishStatus(1);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Announcement) => {
    setEditing(record);
    setPublishStatus(record.status);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    // 发布状态由受控 state 提供（不再走 form 字段）
    const finalValues = { ...values, status: publishStatus };
    if (editing) {
      setData(prev => prev.map(a =>
        a.id === editing.id
          ? { ...a, ...finalValues, updatedAt: new Date().toLocaleString() }
          : a
      ));
      message.success('公告更新成功');
    } else {
      const newAnn: Announcement = {
        id: Math.max(...data.map(a => a.id), 0) + 1,
        ...finalValues,
        createdAt: new Date().toLocaleString(),
        updatedAt: new Date().toLocaleString(),
      };
      setData(prev => [newAnn, ...prev]);
      message.success('公告发布成功');
    }
    setModalVisible(false);
  };

  const handleDelete = (id: number) => {
    setData(prev => prev.filter(a => a.id !== id));
    message.success('公告已删除');
  };

  const handleChangePassword = async () => {
    const values = await pwdForm.validateFields();
    try {
      await adminService.changePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      message.success('密码修改成功');
      setChangePwdVisible(false);
      pwdForm.resetFields();
    } catch (err) {
      message.error(getErrorMessage(err, '密码修改失败'));
    }
  };

  const columns: ColumnsType<Announcement> = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '标题', dataIndex: 'title', width: 280, ellipsis: true },
    { title: '内容', dataIndex: 'content', ellipsis: true, width: 400 },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: number) =>
        status === 1 ? <Tag color="green">已发布</Tag> : <Tag>草稿</Tag>,
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      width: 170,
    },
    {
      title: '操作',
      key: 'actions',
      width: 180,
      render: (_, record: Announcement) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除这条公告？" onConfirm={() => handleDelete(record.id)} okText="确认" cancelText="取消">
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>系统设置</h2>
          <p className="page-desc">管理平台公告与系统配置</p>
        </div>
      </div>

      <Card title="管理员信息" style={{ marginBottom: 16 }}>
        <Descriptions column={2}>
          <Descriptions.Item label="用户名">{user?.username || '管理员'}</Descriptions.Item>
          <Descriptions.Item label="角色">超级管理员</Descriptions.Item>
        </Descriptions>
        <Space style={{ marginTop: 8 }}>
          <Button onClick={() => setChangePwdVisible(true)}>修改密码</Button>
          <Button danger onClick={() => { logout(); navigate('/login'); }}>退出登录</Button>
        </Space>
      </Card>

      <Card
        title="平台公告"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => setData([...INITIAL_ANNOUNCEMENTS])}>重置为初始数据</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建公告</Button>
          </Space>
        }
      >
        <p style={{ marginBottom: 12, color: '#999' }}>
          当前为本地演示数据，未持久化（刷新页面后将恢复初始状态）。
        </p>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          pagination={false}
          locale={{ emptyText: '暂无公告' }}
        />
      </Card>

      <Modal
        title={editing ? '编辑公告' : '新建公告'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText={editing ? '保存' : '发布'}
        cancelText="取消"
        width={640}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="公告标题" rules={[{ required: true, message: '请输入公告标题' }]}>
            <Input placeholder="请输入公告标题" maxLength={100} />
          </Form.Item>
          <Form.Item name="content" label="公告内容" rules={[{ required: true, message: '请输入公告内容' }]}>
            <TextArea rows={6} placeholder="请输入公告内容" maxLength={2000} showCount />
          </Form.Item>
          <Form.Item label="发布状态">
            <Button.Group>
              <Button onClick={() => setPublishStatus(1)} type={publishStatus === 1 ? 'primary' : 'default'}>发布</Button>
              <Button onClick={() => setPublishStatus(0)} type={publishStatus === 0 ? 'primary' : 'default'}>草稿</Button>
            </Button.Group>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="修改密码"
        open={changePwdVisible}
        onOk={handleChangePassword}
        onCancel={() => { setChangePwdVisible(false); pwdForm.resetFields(); }}
        okText="确认修改"
        cancelText="取消"
      >
        <Form form={pwdForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="oldPassword" label="原密码" rules={[{ required: true, message: '请输入原密码' }]}>
            <Input.Password placeholder="请输入原密码" />
          </Form.Item>
          <Form.Item name="newPassword" label="新密码" rules={[{ required: true, message: '请输入新密码' }, { min: 6, message: '密码至少6位' }]}>
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>
          <Form.Item name="confirmPassword" label="确认新密码" dependencies={['newPassword']} rules={[
            { required: true, message: '请确认新密码' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                return Promise.reject(new Error('两次输入的密码不一致'));
              },
            }),
          ]}>
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
