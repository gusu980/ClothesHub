import dayjs from 'dayjs';

// ---- Tenant Status ----
export type TenantStatus = 0 | 1 | 2 | 3 | 4;
export const TenantStatusMap: Record<TenantStatus, { label: string; color: string }> = {
  0: { label: '待审核', color: 'processing' },
  1: { label: '正常', color: 'success' },
  2: { label: '已禁用', color: 'error' },
  3: { label: '到期冻结', color: 'warning' },
  4: { label: '已注销', color: 'default' },
};

export type TenantPlan = 'trial' | 'free' | 'standard' | 'premium';
export const PlanMap: Record<TenantPlan, { label: string; color: string }> = {
  trial: { label: '试用版', color: 'blue' },
  free: { label: '免费版', color: 'green' },
  standard: { label: '标准版', color: 'purple' },
  premium: { label: '高级版', color: 'gold' },
};

// ---- Types ----
export interface Tenant {
  id: string;
  name: string;
  logo: string;
  contactName: string;
  contactPhone: string;
  licenseImage: string;
  idCardImage: string;
  description: string;
  status: TenantStatus;
  plan: TenantPlan;
  trialStart: string;
  trialEnd: string;
  auditRemark: string;
  auditedAt: string;
  createdAt: string;
  productCount: number;
  orderCount: number;
  totalGmv: number;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  status: 0 | 1; // 0 草稿, 1 已发布
  createdAt: string;
  updatedAt: string;
}

export interface DashboardData {
  totalTenants: number;
  totalGmv: number;
  activeUsers: number;
  pendingAudit: number;
  tenantTrend: { date: string; count: number }[];
  gmvTrend: { date: string; amount: number }[];
  statusDistribution: { status: number; count: number }[];
  planDistribution: { plan: string; count: number }[];
}

// ---- Mock Tenants ----
let tenants: Tenant[] = [
  {
    id: 'T001',
    name: '花花童装旗舰店',
    logo: '',
    contactName: '张伟',
    contactPhone: '13800001111',
    licenseImage: '',
    idCardImage: '',
    description: '专注0-12岁童装，款式新颖，质量可靠',
    status: 1,
    plan: 'standard',
    trialStart: '2026-04-01',
    trialEnd: '2026-05-01',
    auditRemark: '',
    auditedAt: '2026-04-01 10:30:00',
    createdAt: '2026-03-28 14:00:00',
    productCount: 156,
    orderCount: 1280,
    totalGmv: 268000,
  },
  {
    id: 'T002',
    name: '优美女装馆',
    logo: '',
    contactName: '李芳',
    contactPhone: '13800002222',
    licenseImage: '',
    idCardImage: '',
    description: '轻熟女装品牌，主打简约优雅风格',
    status: 1,
    plan: 'premium',
    trialStart: '2026-03-15',
    trialEnd: '2026-04-15',
    auditRemark: '',
    auditedAt: '2026-03-15 09:00:00',
    createdAt: '2026-03-10 11:00:00',
    productCount: 203,
    orderCount: 2150,
    totalGmv: 520000,
  },
  {
    id: 'T003',
    name: '宝贝衣橱童装店',
    logo: '',
    contactName: '王芳',
    contactPhone: '13800003333',
    licenseImage: '',
    idCardImage: '',
    description: '高品质婴幼儿服装，A类面料，安全舒适',
    status: 0,
    plan: 'trial',
    trialStart: '',
    trialEnd: '',
    auditRemark: '',
    auditedAt: '',
    createdAt: '2026-05-25 16:30:00',
    productCount: 0,
    orderCount: 0,
    totalGmv: 0,
  },
  {
    id: 'T004',
    name: '潮流女装工作室',
    logo: '',
    contactName: '陈丽',
    contactPhone: '13800004444',
    licenseImage: '',
    idCardImage: '',
    description: '原创设计师品牌，年轻时尚潮流',
    status: 0,
    plan: 'trial',
    trialStart: '',
    trialEnd: '',
    auditRemark: '',
    auditedAt: '',
    createdAt: '2026-05-27 09:00:00',
    productCount: 0,
    orderCount: 0,
    totalGmv: 0,
  },
  {
    id: 'T005',
    name: '小熊童装铺',
    logo: '',
    contactName: '赵强',
    contactPhone: '13800005555',
    licenseImage: '',
    idCardImage: '',
    description: '日系可爱风童装，主打幼儿园和小学生服装',
    status: 1,
    plan: 'standard',
    trialStart: '2026-02-01',
    trialEnd: '2026-03-01',
    auditRemark: '',
    auditedAt: '2026-02-01 08:00:00',
    createdAt: '2026-01-28 10:00:00',
    productCount: 89,
    orderCount: 760,
    totalGmv: 145000,
  },
  {
    id: 'T006',
    name: '简约时光女装',
    logo: '',
    contactName: '孙悦',
    contactPhone: '13800006666',
    licenseImage: '',
    idCardImage: '',
    description: '通勤女装，简约不简单',
    status: 3,
    plan: 'trial',
    trialStart: '2026-04-10',
    trialEnd: '2026-05-10',
    auditRemark: '',
    auditedAt: '2026-04-10 14:00:00',
    createdAt: '2026-04-05 09:00:00',
    productCount: 45,
    orderCount: 120,
    totalGmv: 18000,
  },
  {
    id: 'T007',
    name: '童趣王国',
    logo: '',
    contactName: '周杰',
    contactPhone: '13800007777',
    licenseImage: '',
    idCardImage: '',
    description: '以趣味印花为主题的童装品牌',
    status: 2,
    plan: 'standard',
    trialStart: '2026-03-01',
    trialEnd: '2026-04-01',
    auditRemark: '多次违规发布商品，责令整改',
    auditedAt: '2026-03-01 11:00:00',
    createdAt: '2026-02-25 15:00:00',
    productCount: 67,
    orderCount: 340,
    totalGmv: 52000,
  },
  {
    id: 'T008',
    name: '伊人风尚女装',
    logo: '',
    contactName: '吴敏',
    contactPhone: '13800008888',
    licenseImage: '',
    idCardImage: '',
    description: '高端女装定制品牌',
    status: 0,
    plan: 'trial',
    trialStart: '',
    trialEnd: '',
    auditRemark: '',
    auditedAt: '',
    createdAt: '2026-05-28 08:00:00',
    productCount: 0,
    orderCount: 0,
    totalGmv: 0,
  },
  {
    id: 'T009',
    name: '棉花糖童装',
    logo: '',
    contactName: '郑爽',
    contactPhone: '13800009999',
    licenseImage: '',
    idCardImage: '',
    description: '专注于柔软舒适面料的童装',
    status: 1,
    plan: 'free',
    trialStart: '2026-05-01',
    trialEnd: '2026-06-01',
    auditRemark: '',
    auditedAt: '2026-05-01 13:00:00',
    createdAt: '2026-04-28 16:00:00',
    productCount: 32,
    orderCount: 85,
    totalGmv: 9600,
  },
  {
    id: 'T010',
    name: '梦之裳女装',
    logo: '',
    contactName: '冯丽',
    contactPhone: '13800000001',
    licenseImage: '',
    idCardImage: '',
    description: '法式浪漫风格女装',
    status: 4,
    plan: 'standard',
    trialStart: '2026-01-15',
    trialEnd: '2026-02-15',
    auditRemark: '商家主动申请注销',
    auditedAt: '2026-01-15 10:00:00',
    createdAt: '2026-01-10 14:00:00',
    productCount: 0,
    orderCount: 0,
    totalGmv: 0,
  },
];

// ---- Mock Announcements ----
let announcements: Announcement[] = [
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

// ---- Helper Functions ----

export function getTenants(params?: {
  status?: TenantStatus | '';
  keyword?: string;
  page?: number;
  pageSize?: number;
}) {
  let filtered = [...tenants];
  const { status, keyword, page = 1, pageSize = 10 } = params || {};

  if (status !== undefined && status !== '') {
    filtered = filtered.filter((t) => t.status === status);
  }
  if (keyword) {
    const kw = keyword.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.name.toLowerCase().includes(kw) ||
        t.id.toLowerCase().includes(kw) ||
        t.contactName.toLowerCase().includes(kw) ||
        t.contactPhone.includes(kw)
    );
  }

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const list = filtered.slice(start, start + pageSize);

  return { list, total, page, pageSize };
}

export function getTenantById(id: string): Tenant | undefined {
  return tenants.find((t) => t.id === id);
}

export function auditTenant(id: string, approved: boolean, remark?: string): boolean {
  const tenant = tenants.find((t) => t.id === id);
  if (!tenant || tenant.status !== 0) return false;

  if (approved) {
    tenant.status = 1;
    tenant.plan = 'trial';
    tenant.trialStart = dayjs().format('YYYY-MM-DD');
    tenant.trialEnd = dayjs().add(30, 'day').format('YYYY-MM-DD');
    tenant.auditRemark = '';
  } else {
    tenant.status = 2; // rejected -> disabled
    tenant.auditRemark = remark || '审核未通过';
  }
  tenant.auditedAt = dayjs().format('YYYY-MM-DD HH:mm:ss');
  return true;
}

export function updateTenantStatus(id: string, status: TenantStatus): boolean {
  const tenant = tenants.find((t) => t.id === id);
  if (!tenant) return false;
  tenant.status = status;
  return true;
}

export function updateTenantPlan(id: string, plan: TenantPlan): boolean {
  const tenant = tenants.find((t) => t.id === id);
  if (!tenant) return false;
  tenant.plan = plan;
  return true;
}

export function getDashboardData(): DashboardData {
  const now = dayjs();
  const tenantTrend = [];
  for (let i = 29; i >= 0; i--) {
    const date = now.subtract(i, 'day').format('MM-DD');
    tenantTrend.push({ date, count: Math.floor(Math.random() * 3) + (30 - i) * 0.3 });
  }

  const gmvTrend = [];
  for (let i = 29; i >= 0; i--) {
    const date = now.subtract(i, 'day').format('MM-DD');
    gmvTrend.push({ date, amount: Math.floor(Math.random() * 5000) + 8000 + i * 200 });
  }

  const statusCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
  tenants.forEach((t) => {
    statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
  });

  const planCounts: Record<string, number> = { trial: 0, free: 0, standard: 0, premium: 0 };
  tenants.forEach((t) => {
    planCounts[t.plan] = (planCounts[t.plan] || 0) + 1;
  });

  return {
    totalTenants: tenants.filter((t) => t.status !== 4).length,
    totalGmv: tenants.reduce((sum, t) => sum + t.totalGmv, 0),
    activeUsers: 12580,
    pendingAudit: tenants.filter((t) => t.status === 0).length,
    tenantTrend,
    gmvTrend,
    statusDistribution: Object.entries(statusCounts).map(([status, count]) => ({
      status: Number(status),
      count,
    })),
    planDistribution: Object.entries(planCounts).map(([plan, count]) => ({ plan, count })),
  };
}

export function getAnnouncements(params?: {
  page?: number;
  pageSize?: number;
}) {
  const { page = 1, pageSize = 10 } = params || {};
  const total = announcements.length;
  const start = (page - 1) * pageSize;
  const list = announcements.slice(start, start + pageSize);
  return { list, total, page, pageSize };
}

export function createAnnouncement(data: { title: string; content: string; status: 0 | 1 }) {
  const newAnn: Announcement = {
    id: Math.max(...announcements.map((a) => a.id), 0) + 1,
    ...data,
    createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  };
  announcements.unshift(newAnn);
  return newAnn;
}

export function updateAnnouncement(
  id: number,
  data: Partial<{ title: string; content: string; status: 0 | 1 }>
) {
  const idx = announcements.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  announcements[idx] = {
    ...announcements[idx],
    ...data,
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  };
  return announcements[idx];
}

export function deleteAnnouncement(id: number) {
  announcements = announcements.filter((a) => a.id !== id);
  return true;
}
