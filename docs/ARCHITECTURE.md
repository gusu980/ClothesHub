# ClothesHub 系统架构设计文档

> 版本：v1.0
> 日期：2026-07-09
> 作者：高见远（Gao）· 架构师
> 状态：待评审

---

## 一、实现方案与框架选型

### 1.1 核心技术挑战

| 挑战 | 分析 | 方案 |
|------|------|------|
| 后端从 JS 单文件迁移到 TS 全架构 | 当前 299 行 `index.js` 全部是内存数据 + 硬编码路由，无分层 | Prisma Schema → 分模块 Controller/Service → TS 全量重写 |
| 多租户隔离 | 商家端所有 API 需按 tenantId 隔离数据 | JWT 解析 tenantId + 中间件自动注入 where 条件 |
| 库存并发安全 | POS 收银 + 用户下单同时操作库存 | 乐观锁（version 字段）+ 数据库事务，P1 再加 Redis 分布式锁 |
| 前端三端统一类型 | admin/merchant/user 各自定义类型，与后端不一致 | monorepo `shared/types` 包，npm workspace 共享 |
| 小程序路由改造 | merchant/user 用 useState + switch/case 路由 | 引入 React Router 7，URL 驱动页面切换 |

### 1.2 框架选型与版本

#### 后端

| 包 | 版本 | 选型理由 |
|----|------|----------|
| koa | ^2.16 | 现有项目已使用，轻量中间件模型，适合 API 服务器 |
| @koa/router | ^14.0 | 现有项目已使用，与 Koa2 生态一致 |
| @koa/cors | ^5.0 | 现有项目已使用 |
| koa-bodyparser | ^4.4 | 现有项目已使用 |
| typescript | ~5.8 | 后端迁移 TS，与前端统一语言 |
| tsx | ^4.19 | TS 开发执行器，替代 ts-node，更快 |
| prisma | ^6.12 | 类型安全的 ORM，Schema-first，自动生成 Client，迁移管理 |
| @prisma/client | ^6.12 | Prisma 运行时 Client |
| jsonwebtoken | ^9.0 | JWT 签发与验证，行业标准 |
| bcryptjs | ^2.4 | 密码哈希，不依赖原生编译 |
| koa-jwt | ^4.0 | JWT 中间件，与 koa 无缝集成 |
| multer | ^2.0 | 文件上传中间件 |
| dayjs | ^1.11 | 日期处理，与前端一致 |
| dotenv | ^16.5 | 环境变量加载 |

#### 前端共享

| 包 | 版本 | 选型理由 |
|----|------|----------|
| react-router-dom | ^7.15 | merchant/user 引入路由，admin 已有 |

#### admin-web（已有，补充）

| 包 | 版本 | 选型理由 |
|----|------|----------|
| axios | ^1.16 | 已有，API 请求层封装 |
| antd | ^6.4 | 已有 AD6，保持不变 |
| zustand | ^5.0 | 已有，状态管理 |
| echarts | ^6.1 | 已有，数据可视化 |

#### merchant-miniapp / user-miniapp（补充）

| 包 | 版本 | 选型理由 |
|----|------|----------|
| axios | ^1.16 | 新增，三端统一 API 请求层 |
| react-router-dom | ^7.15 | 新增，替代 useState 路由 |

### 1.3 架构模式

```
┌──────────────────────────────────────────────────────────┐
│                Monorepo (npm workspaces)                  │
├──────────┬──────────┬──────────────┬───────────┬────────┤
│ admin-web│ merchant │ user-miniapp │  server   │ shared │
│ React 19 │ React 19 │ React 19     │ Koa2+TS   │ types  │
│ AD6+RR7  │ Vite+RR7 │ Vite+RR7     │ Prisma    │        │
└──────────┴──────────┴──────────────┴───────────┴────────┘
```

- **后端**：MVC 分层（Route → Controller → Service → Prisma DAO）
- **前端**：页面组件 + API 请求层 + Zustand 状态管理
- **共享**：`shared/types` 包通过 npm workspace 被三端 + 后端引用

---

## 二、文件列表及相对路径

### 2.1 共享类型包

```
shared/
├── package.json                           [新建]
├── tsconfig.json                          [新建]
└── src/
    ├── index.ts                           [新建] 统一导出
    ├── enums.ts                           [新建] 状态枚举（TenantStatus, OrderStatus 等）
    ├── product.ts                         [新建] Product, SKU, Category 类型
    ├── order.ts                           [新建] Order, OrderItem, CartItem 类型
    ├── tenant.ts                          [新建] Tenant, Supplier 类型
    ├── user.ts                            [新建] User, Address, Coupon 类型
    ├── inventory.ts                       [新建] Inventory, NumberPlate, StockLog 类型
    ├── pos.ts                             [新建] POSOrder, POSOrderItem 类型
    ├── api.ts                             [新建] ApiResponse<T>, PaginatedResponse<T> 类型
    └── auth.ts                            [新建] LoginPayload, TokenPayload 类型
```

### 2.2 后端 server/

```
server/
├── package.json                           [修改] 添加 TS + Prisma 依赖，添加 scripts
├── tsconfig.json                          [新建]
├── .env                                   [新建] DATABASE_URL, JWT_SECRET, PORT
├── .env.example                           [新建] 环境变量模板
├── nodemon.json                           [新建] 开发热重载配置
├── prisma/
│   └── schema.prisma                      [新建] 完整数据库 Schema（21+ 表）
├── prisma/
│   └── seed.ts                            [新建] 种子数据脚本
├── src/
│   ├── index.ts                           [修改] 重写为 TS，挂载中间件+路由
│   ├── config/
│   │   ├── index.ts                       [新建] 配置统一导出
│   │   ├── database.ts                    [新建] Prisma Client 单例
│   │   └── env.ts                         [新建] 环境变量校验（dotenv）
│   ├── middleware/
│   │   ├── auth.ts                        [新建] JWT 校验中间件
│   │   ├── tenant.ts                      [新建] 多租户注入中间件
│   │   ├── error.ts                       [新建] 统一错误处理中间件
│   │   └── upload.ts                      [新建] 文件上传中间件（multer）
│   ├── common/
│   │   ├── response.ts                    [新建] ok()/list()/err() 工具函数
│   │   ├── errors.ts                      [新建] 业务错误类定义
│   │   └── constants.ts                   [新建] 常量定义
│   ├── modules/
│   │   ├── admin/
│   │   │   ├── auth.route.ts              [新建]
│   │   │   ├── auth.controller.ts         [新建]
│   │   │   ├── tenant.route.ts            [新建]
│   │   │   ├── tenant.controller.ts       [新建]
│   │   │   ├── tenant.service.ts          [新建]
│   │   │   ├── dashboard.route.ts         [新建]
│   │   │   └── dashboard.controller.ts    [新建]
│   │   ├── merchant/
│   │   │   ├── auth.route.ts              [新建]
│   │   │   ├── auth.controller.ts         [新建]
│   │   │   ├── product.route.ts           [新建]
│   │   │   ├── product.controller.ts      [新建]
│   │   │   ├── product.service.ts         [新建]
│   │   │   ├── inventory.route.ts         [新建]
│   │   │   ├── inventory.controller.ts    [新建]
│   │   │   ├── inventory.service.ts       [新建]
│   │   │   ├── plate.route.ts             [新建]
│   │   │   ├── plate.controller.ts        [新建]
│   │   │   ├── plate.service.ts           [新建]
│   │   │   ├── pos.route.ts              [新建]
│   │   │   ├── pos.controller.ts          [新建]
│   │   │   ├── pos.service.ts             [新建]
│   │   │   ├── order.route.ts             [新建]
│   │   │   ├── order.controller.ts        [新建]
│   │   │   ├── order.service.ts           [新建]
│   │   │   ├── supplier.route.ts          [新建]
│   │   │   ├── supplier.controller.ts     [新建]
│   │   │   ├── supplier.service.ts        [新建]
│   │   │   ├── category.route.ts          [新建]
│   │   │   ├── category.controller.ts     [新建]
│   │   │   ├── category.service.ts        [新建]
│   │   │   ├── ad.route.ts               [新建]
│   │   │   ├── ad.controller.ts           [新建]
│   │   │   ├── ad.service.ts              [新建]
│   │   │   ├── activity.route.ts          [新建]
│   │   │   ├── activity.controller.ts     [新建]
│   │   │   ├── activity.service.ts        [新建]
│   │   │   ├── dashboard.route.ts         [新建]
│   │   │   └── dashboard.controller.ts    [新建]
│   │   └── user/
│   │       ├── auth.route.ts              [新建]
│   │       ├── auth.controller.ts         [新建]
│   │       ├── product.route.ts           [新建]
│   │       ├── product.controller.ts      [新建]
│   │       ├── product.service.ts         [新建]
│   │       ├── cart.route.ts             [新建]
│   │       ├── cart.controller.ts         [新建]
│   │       ├── cart.service.ts            [新建]
│   │       ├── order.route.ts             [新建]
│   │       ├── order.controller.ts        [新建]
│   │       ├── order.service.ts           [新建]
│   │       ├── address.route.ts           [新建]
│   │       ├── address.controller.ts      [新建]
│   │       ├── address.service.ts         [新建]
│   │       ├── favorite.route.ts          [新建]
│   │       ├── favorite.controller.ts     [新建]
│   │       ├── favorite.service.ts        [新建]
│   │       ├── coupon.route.ts            [新建]
│   │       ├── coupon.controller.ts       [新建]
│   │       ├── coupon.service.ts          [新建]
│   │       ├── review.route.ts            [新建]
│   │       ├── review.controller.ts       [新建]
│   │       ├── review.service.ts          [新建]
│   │       ├── tryon.route.ts             [新建]
│   │       ├── tryon.controller.ts        [新建]
│   │       ├── home.route.ts              [新建]
│   │       └── home.controller.ts         [新建]
│   └── utils/
│       ├── jwt.ts                         [新建] JWT 工具（签发/验证/刷新）
│       ├── password.ts                    [新建] 密码哈希/校验
│       └── pagination.ts                  [新建] 分页参数解析
└── uploads/                               [新建] 本地文件上传目录
    └── .gitkeep
```

### 2.3 前端 admin-web/

```
admin-web/
├── package.json                           [修改] 添加 @clotheshub/shared 依赖
├── src/
│   ├── services/
│   │   ├── api.ts                         [修改] 重写为 axios 实例 + 拦截器
│   │   ├── admin.service.ts               [新建] 管理员 API（登录、看板）
│   │   └── tenant.service.ts              [新建] 租户 API（CRUD、审核）
│   ├── store/
│   │   └── authStore.ts                   [修改] 接入真实 API
│   ├── pages/
│   │   ├── tenant/list.tsx                [修改] 从 mock 切换 API
│   │   ├── tenant/audit.tsx              [修改] 审核状态逻辑修复 + 切换 API
│   │   ├── tenant/detail.tsx             [修改] 切换 API
│   │   ├── tenant/billing.tsx            [修改] 切换 API
│   │   ├── dashboard/index.tsx           [修改] 切换 API
│   │   └── settings/index.tsx            [修改] 切换 API
│   └── mock/data.ts                       [保留] 开发备用，正式不引用
```

### 2.4 前端 merchant-miniapp/

```
merchant-miniapp/
├── package.json                           [修改] 添加 react-router-dom + axios + shared
├── src/
│   ├── App.tsx                            [修改] 引入 React Router + BrowserRouter
│   ├── main.tsx                           [修改] 添加 Router 包裹
│   ├── services/
│   │   ├── api.ts                         [新建] axios 实例 + 拦截器
│   │   ├── auth.service.ts                [新建]
│   │   ├── product.service.ts             [新建]
│   │   ├── inventory.service.ts           [新建]
│   │   ├── order.service.ts               [新建]
│   │   ├── supplier.service.ts            [新建]
│   │   ├── plate.service.ts               [新建]
│   │   ├── pos.service.ts                 [新建]
│   │   ├── ad.service.ts                  [新建]
│   │   ├── activity.service.ts            [新建]
│   │   └── dashboard.service.ts           [新建]
│   ├── store/
│   │   └── merchantStore.ts               [修改] 接入真实 API
│   ├── pages/
│   │   ├── login/index.tsx                [修改] 接入真实登录
│   │   ├── dashboard/index.tsx            [修改] 切换 API
│   │   ├── product/list.tsx               [修改] 切换 API
│   │   ├── product/detail.tsx             [修改] 切换 API
│   │   ├── product/edit.tsx              [新建] 商品创建/编辑表单
│   │   ├── order/list.tsx                 [修改] 切换 API
│   │   ├── order/detail.tsx               [修改] 切换 API
│   │   ├── inventory/list.tsx             [修改] 切换 API
│   │   ├── supplier/list.tsx              [修改] 切换 API
│   │   ├── supplier/edit.tsx             [新建] 供应商创建/编辑
│   │   ├── pos/scan.tsx                   [修改] 切换 API
│   │   ├── plate/list.tsx                [新建] 号码牌列表
│   │   ├── plate/generate.tsx            [新建] 号码牌生成页
│   │   ├── ad/list.tsx                    [修改] 切换 API
│   │   ├── activity/list.tsx              [修改] 切换 API
│   │   ├── staff/list.tsx                 [修改] 切换 API
│   │   └── settings/index.tsx             [修改] 切换 API
│   ├── components/
│   │   └── Layout.tsx                     [新建] 底部 Tab 布局组件
│   └── mock/data.ts                       [保留] 开发备用
```

### 2.5 前端 user-miniapp/

```
user-miniapp/
├── package.json                           [修改] 添加 react-router-dom + axios + shared
├── src/
│   ├── App.tsx                            [修改] 引入 React Router + BrowserRouter
│   ├── main.tsx                           [修改] 添加 Router 包裹
│   ├── services/
│   │   ├── api.ts                         [新建] axios 实例 + 拦截器
│   │   ├── auth.service.ts                [新建]
│   │   ├── product.service.ts             [新建]
│   │   ├── cart.service.ts                [新建]
│   │   ├── order.service.ts               [新建]
│   │   ├── address.service.ts             [新建]
│   │   ├── favorite.service.ts            [新建]
│   │   ├── coupon.service.ts              [新建]
│   │   ├── review.service.ts              [新建]
│   │   └── tryon.service.ts              [新建]
│   ├── store/
│   │   └── userStore.ts                   [修改] 接入真实 API
│   ├── pages/
│   │   ├── home/index.tsx                 [修改] 切换 API
│   │   ├── category/index.tsx             [修改] 切换 API
│   │   ├── search/index.tsx              [新建] 搜索页
│   │   ├── product/list.tsx              [新建] 商品列表页 + 筛选面板
│   │   ├── product/detail.tsx             [修改] 切换 API
│   │   ├── cart/index.tsx                 [修改] 切换 API + 修复重渲染 Bug
│   │   ├── order/confirm.tsx              [修改] 切换 API
│   │   ├── order/payment.tsx             [新建] 支付页面
│   │   ├── order/list.tsx                 [修改] 切换 API
│   │   ├── order/detail.tsx              [新建] 订单详情 + 物流追踪
│   │   ├── order/refund.tsx              [新建] 售后申请页面
│   │   ├── tryon/entry.tsx                [修改] 切换 API
│   │   ├── activity/index.tsx             [修改] 切换 API
│   │   ├── review/index.tsx               [修改] 切换 API
│   │   ├── profile/index.tsx              [修改] 切换 API
│   │   ├── profile/address.tsx            [修改] 切换 API + 支持 CRUD
│   │   ├── profile/coupon.tsx             [修改] 切换 API
│   │   ├── profile/favorites.tsx          [修改] 切换 API
│   │   └── profile/history.tsx            [修改] 切换 API
│   ├── components/
│   │   └── Layout.tsx                     [新建] 底部 Tab 布局组件
│   └── mock/data.ts                       [保留] 开发备用
```

---

## 三、数据结构与接口

### 3.1 Prisma Schema（完整 21 张表）

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// ==================== 用户系统 ====================

model Admin {
  id        Int      @id @default(autoincrement())
  username  String   @unique @db.VarChar(50)
  password  String   @db.VarChar(255)
  name      String   @db.VarChar(50)
  role      String   @default("admin") @db.VarChar(20)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model User {
  id             Int       @id @default(autoincrement())
  phone          String?   @unique @db.VarChar(20)
  password       String?   @db.VarChar(255)
  nickname       String?   @db.VarChar(50)
  avatar         String?   @db.VarChar(500)
  membership     String    @default("normal") @db.VarChar(20)
  tryonCredits   Int       @default(0)
  tenantId       String?   @db.VarChar(20)
  addresses      Address[]
  favorites      Favorite[]
  coupons        UserCoupon[]
  cartItems      CartItem[]
  orders         Order[]
  reviews        Review[]
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
}

// ==================== 租户系统 ====================

model Tenant {
  id            String   @id @db.VarChar(20)
  name          String   @db.VarChar(100)
  logo          String?  @db.VarChar(500)
  contactName   String   @db.VarChar(50)
  contactPhone  String   @db.VarChar(20)
  licenseImage  String?  @db.VarChar(500)
  idCardImage   String?  @db.VarChar(500)
  description   String?  @db.Text
  status        Int      @default(0) // 0待审核/1正常/2已禁用/3到期冻结/4已注销
  auditStatus   Int      @default(0) // 0待审核/1通过/2驳回
  auditRemark   String?  @db.VarChar(500)
  auditedAt     DateTime?
  plan          String   @default("trial") @db.VarChar(20) // trial/free/standard/premium
  trialStart    DateTime?
  trialEnd      DateTime?
  password      String   @db.VarChar(255)
  products      Product[]
  orders        Order[]
  suppliers     Supplier[]
  categories    Category[]
  ads           Ad[]
  activities    Activity[]
  coupons       Coupon[]
  numberPlates  NumberPlate[]
  staff         Staff[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([status])
  @@index([plan])
}

model Staff {
  id        Int      @id @default(autoincrement())
  tenantId  String   @db.VarChar(20)
  name      String   @db.VarChar(50)
  phone     String   @db.VarChar(20)
  role      String   @default("staff") @db.VarChar(20) // owner/manager/staff
  status    Int      @default(1) // 0禁用/1正常
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([tenantId])
}

// ==================== 商品系统 ====================

model Category {
  id        Int       @id @default(autoincrement())
  tenantId  String    @db.VarChar(20)
  name      String    @db.VarChar(50)
  icon      String?   @db.VarChar(100)
  parentId  Int?
  sort      Int       @default(0)
  status    Int       @default(1) // 0禁用/1正常
  children  Category[]
  parent    Category? @relation("CategoryTree", fields: [parentId], references: [id])
  products  Product[]
  tenant    Tenant    @relation(fields: [tenantId], references: [id])
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  @@index([tenantId])
  @@index([parentId])
}

model Product {
  id            Int       @id @default(autoincrement())
  tenantId      String    @db.VarChar(20)
  name          String    @db.VarChar(100)
  categoryId    Int
  price         Decimal   @db.Decimal(10, 2)
  originalPrice Decimal?  @db.Decimal(10, 2)
  costPrice     Decimal?  @db.Decimal(10, 2)
  mainImage     String?   @db.VarChar(500)
  images        Json?     // 图片URL数组
  description   String?   @db.Text
  tryonEnabled  Int       @default(0) // 0不支持/1支持
  status        Int       @default(1) // 0下架/1上架
  soldCount     Int       @default(0)
  category      Category  @relation(fields: [categoryId], references: [id])
  tenant        Tenant    @relation(fields: [tenantId], references: [id])
  skus          ProductSku[]
  orderItems    OrderItem[]
  favorites     Favorite[]
  reviews       Review[]
  numberPlates  NumberPlate[]
  stockLogs     StockLog[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([tenantId])
  @@index([categoryId])
  @@index([status])
}

model ProductSku {
  id        Int      @id @default(autoincrement())
  productId Int
  color     String   @db.VarChar(50)
  size      String   @db.VarChar(50)
  price     Decimal  @db.Decimal(10, 2)
  stock     Int      @default(0)
  version   Int      @default(0) // 乐观锁
  product   Product  @relation(fields: [productId], references: [id])
  orderItems OrderItem[]
  cartItems CartItem[]
  numberPlates NumberPlate[]
  stockLogs StockLog[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([productId, color, size])
  @@index([productId])
}

// ==================== 库存系统 ====================

model Supplier {
  id          Int     @id @default(autoincrement())
  tenantId    String  @db.VarChar(20)
  name        String  @db.VarChar(100)
  contactName String  @db.VarChar(50)
  contactPhone String @db.VarChar(20)
  address     String? @db.VarChar(255)
  status      Int     @default(1) // 0禁用/1正常
  tenant      Tenant  @relation(fields: [tenantId], references: [id])
  stockLogs   StockLog[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([tenantId])
}

model NumberPlate {
  id          Int      @id @default(autoincrement())
  tenantId    String   @db.VarChar(20)
  plateCode   String   @unique @db.VarChar(50) // 格式: tenantId:productId:skuId:序号
  productId   Int
  skuId       Int
  status      Int      @default(0) // 0可用/1已售/2已退
  product     Product  @relation(fields: [productId], references: [id])
  sku         ProductSku @relation(fields: [skuId], references: [id])
  tenant      Tenant   @relation(fields: [tenantId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([tenantId])
  @@index([productId])
  @@index([skuId])
  @@index([status])
}

model StockLog {
  id         Int      @id @default(autoincrement())
  tenantId   String   @db.VarChar(20)
  productId  Int
  skuId      Int
  type       String   @db.VarChar(20) // purchase(入库)/sale(出库)/return(退货)/adjust(调整)/plate(号码牌)
  quantity   Int      // 正数=入库，负数=出库
  remark     String?  @db.VarChar(255)
  supplierId Int?
  supplier   Supplier? @relation(fields: [supplierId], references: [id])
  product    Product  @relation(fields: [productId], references: [id])
  sku        ProductSku @relation(fields: [skuId], references: [id])
  createdAt  DateTime @default(now())

  @@index([tenantId])
  @@index([productId])
  @@index([type])
  @@index([createdAt])
}

// ==================== 订单系统 ====================

model Order {
  id            Int         @id @default(autoincrement())
  orderNo       String      @unique @db.VarChar(30)
  tenantId      String      @db.VarChar(20)
  userId        Int
  status        String      @db.VarChar(20) // pending/paid/shipped/completed/cancelled/refunding/refunded
  totalAmount   Decimal     @db.Decimal(10, 2)
  discountAmount Decimal    @default(0) @db.Decimal(10, 2)
  finalAmount   Decimal     @db.Decimal(10, 2)
  payMethod     String?     @db.VarChar(20) // wechat/alipay/mock
  payTime       DateTime?
  shipNo        String?     @db.VarChar(50) // 物流单号
  shipCompany   String?     @db.VarChar(50) // 物流公司
  shipTime      DateTime?
  completeTime  DateTime?
  cancelTime    DateTime?
  cancelReason  String?     @db.VarChar(255)
  addressSnapshot Json?     // 下单时地址快照
  remark        String?     @db.VarChar(255)
  couponId      Int?
  user          User        @relation(fields: [userId], references: [id])
  tenant        Tenant      @relation(fields: [tenantId], references: [id])
  items         OrderItem[]
  refund        Refund?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  @@index([tenantId])
  @@index([userId])
  @@index([status])
  @@index([createdAt])
}

model OrderItem {
  id          Int     @id @default(autoincrement())
  orderId     Int
  productId   Int
  skuId       Int
  productName String  @db.VarChar(100)
  skuColor    String  @db.VarChar(50)
  skuSize     String  @db.VarChar(50)
  unitPrice   Decimal @db.Decimal(10, 2)
  quantity    Int
  order       Order   @relation(fields: [orderId], references: [id])
  product     Product  @relation(fields: [productId], references: [id])
  sku         ProductSku @relation(fields: [skuId], references: [id])

  @@index([orderId])
}

model Refund {
  id           Int     @id @default(autoincrement())
  orderId      Int     @unique
  type         String  @db.VarChar(20) // refund_only(仅退款)/return_refund(退货退款)
  reason       String  @db.VarChar(255)
  amount       Decimal @db.Decimal(10, 2)
  status       String  @db.VarChar(20) // pending/approved/rejected/completed
  rejectReason String? @db.VarChar(255)
  order        Order   @relation(fields: [orderId], references: [id])
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([orderId])
  @@index([status])
}

// ==================== 购物车 ====================

model CartItem {
  id        Int      @id @default(autoincrement())
  userId    Int
  productId Int
  skuId     Int
  quantity  Int      @default(1)
  checked   Int      @default(1) // 0未选中/1选中
  user      User     @relation(fields: [userId], references: [id])
  product   Product  @relation(fields: [productId], references: [id])
  sku       ProductSku @relation(fields: [skuId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([userId, skuId])
  @@index([userId])
}

// ==================== 地址 ====================

model Address {
  id         Int     @id @default(autoincrement())
  userId     Int
  name       String  @db.VarChar(50)
  phone      String  @db.VarChar(20)
  province   String  @db.VarChar(50)
  city       String  @db.VarChar(50)
  district   String  @db.VarChar(50)
  detail     String  @db.VarChar(255)
  isDefault  Int     @default(0) // 0否/1是
  user       User    @relation(fields: [userId], references: [id])

  @@index([userId])
}

// ==================== 收藏 ====================

model Favorite {
  id        Int      @id @default(autoincrement())
  userId    Int
  productId Int
  user      User     @relation(fields: [userId], references: [id])
  product   Product  @relation(fields: [productId], references: [id])
  createdAt DateTime @default(now())

  @@unique([userId, productId])
  @@index([userId])
}

// ==================== 优惠券 ====================

model Coupon {
  id          Int          @id @default(autoincrement())
  tenantId    String       @db.VarChar(20)
  name        String       @db.VarChar(100)
  type        String       @db.VarChar(20) // fixed(满减)/percent(折扣)
  value       Decimal      @db.Decimal(10, 2) // 满减金额或折扣率
  minAmount   Decimal      @default(0) @db.Decimal(10, 2) // 最低消费
  totalCount  Int          // 总发放量
  usedCount   Int          @default(0) // 已使用量
  startTime   DateTime
  endTime     DateTime
  status      Int          @default(1) // 0禁用/1正常
  tenant      Tenant       @relation(fields: [tenantId], references: [id])
  userCoupons UserCoupon[]
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([tenantId])
}

model UserCoupon {
  id        Int      @id @default(autoincrement())
  userId    Int
  couponId  Int
  status    Int      @default(0) // 0未使用/1已使用/2已过期
  usedAt    DateTime?
  user      User     @relation(fields: [userId], references: [id])
  coupon    Coupon   @relation(fields: [couponId], references: [id])
  createdAt DateTime @default(now())

  @@unique([userId, couponId])
  @@index([userId])
  @@index([couponId])
}

// ==================== 评价 ====================

model Review {
  id        Int      @id @default(autoincrement())
  userId    Int
  productId Int
  orderId   Int
  rating    Int      // 1-5 星
  content   String?  @db.Text
  images    Json?    // 图片URL数组
  user      User     @relation(fields: [userId], references: [id])
  product   Product  @relation(fields: [productId], references: [id])
  createdAt DateTime @default(now())

  @@index([productId])
  @@index([userId])
}

// ==================== 广告 & 活动 ====================

model Ad {
  id        Int      @id @default(autoincrement())
  tenantId  String   @db.VarChar(20)
  title     String   @db.VarChar(100)
  type      String   @db.VarChar(20) // banner/popup
  position  String?  @db.VarChar(50) // home_top/category_top
  imageUrl  String?  @db.VarChar(500)
  linkUrl   String?  @db.VarChar(500)
  status    Int      @default(1) // 0禁用/1正常
  startTime DateTime
  endTime   DateTime
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([tenantId])
}

model Activity {
  id          Int      @id @default(autoincrement())
  tenantId    String   @db.VarChar(20)
  name        String   @db.VarChar(100)
  type        String   @db.VarChar(20) // full_reduce(满减)/discount(折扣)/gift(赠品)
  config      Json     // 活动配置，如 {full: 200, reduce: 30}
  pushStatus  Int      @default(0) // 0未推送/1已推送
  status      Int      @default(1) // 0禁用/1正常
  startTime   DateTime
  endTime     DateTime
  tenant      Tenant   @relation(fields: [tenantId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([tenantId])
}

// ==================== POS 收银 ====================

model POSOrder {
  id             Int            @id @default(autoincrement())
  tenantId       String         @db.VarChar(20)
  orderNo        String         @unique @db.VarChar(30)
  totalAmount    Decimal        @db.Decimal(10, 2)
  discountAmount Decimal        @default(0) @db.Decimal(10, 2)
  finalAmount    Decimal        @db.Decimal(10, 2)
  payMethod      String         @db.VarChar(20) // cash/wechat/alipay/mock
  payStatus      Int            @default(0) // 0未支付/1已支付/2已退款
  items          POSOrderItem[]
  tenant         Tenant         @relation(fields: [tenantId], references: [id])
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt

  @@index([tenantId])
  @@index([createdAt])
}

model POSOrderItem {
  id          Int       @id @default(autoincrement())
  posOrderId  Int
  plateId     Int?
  productId   Int
  skuId       Int
  productName String    @db.VarChar(100)
  skuColor    String    @db.VarChar(50)
  skuSize     String    @db.VarChar(50)
  price       Decimal   @db.Decimal(10, 2)
  quantity    Int
  posOrder    POSOrder  @relation(fields: [posOrderId], references: [id])

  @@index([posOrderId])
}

// ==================== 公告 ====================

model Announcement {
  id        Int      @id @default(autoincrement())
  title     String   @db.VarChar(100)
  content   String   @db.Text
  status    Int      @default(1) // 0草稿/1已发布
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([status])
}
```

> 共 21 张表：Admin, User, Tenant, Staff, Category, Product, ProductSku, Supplier, NumberPlate, StockLog, Order, OrderItem, Refund, CartItem, Address, Favorite, Coupon, UserCoupon, Review, Ad, Activity, POSOrder, POSOrderItem, Announcement

### 3.2 核心数据结构类图

```mermaid
classDiagram
    class Tenant {
        +string id
        +string name
        +string contactName
        +string contactPhone
        +int status
        +int auditStatus
        +string plan
        +DateTime trialStart
        +DateTime trialEnd
    }

    class Product {
        +int id
        +string tenantId
        +string name
        +int categoryId
        +Decimal price
        +Decimal originalPrice
        +Decimal costPrice
        +int tryonEnabled
        +int status
        +int soldCount
    }

    class ProductSku {
        +int id
        +int productId
        +string color
        +string size
        +Decimal price
        +int stock
        +int version
    }

    class Order {
        +int id
        +string orderNo
        +string tenantId
        +int userId
        +string status
        +Decimal totalAmount
        +Decimal discountAmount
        +Decimal finalAmount
        +string payMethod
    }

    class OrderItem {
        +int id
        +int orderId
        +int productId
        +int skuId
        +string productName
        +Decimal unitPrice
        +int quantity
    }

    class CartItem {
        +int id
        +int userId
        +int productId
        +int skuId
        +int quantity
        +int checked
    }

    class NumberPlate {
        +int id
        +string tenantId
        +string plateCode
        +int productId
        +int skuId
        +int status
    }

    class POSOrder {
        +int id
        +string tenantId
        +string orderNo
        +Decimal totalAmount
        +Decimal finalAmount
        +string payMethod
        +int payStatus
    }

    class StockLog {
        +int id
        +string tenantId
        +int productId
        +int skuId
        +string type
        +int quantity
        +string remark
    }

    class User {
        +int id
        +string phone
        +string nickname
        +string membership
        +int tryonCredits
    }

    class Address {
        +int id
        +int userId
        +string name
        +string phone
        +string province
        +string city
        +string district
        +string detail
        +int isDefault
    }

    class Supplier {
        +int id
        +string tenantId
        +string name
        +string contactName
        +string contactPhone
        +int status
    }

    class Coupon {
        +int id
        +string tenantId
        +string name
        +string type
        +Decimal value
        +Decimal minAmount
        +int totalCount
    }

    class Review {
        +int id
        +int userId
        +int productId
        +int rating
        +string content
    }

    class Refund {
        +int id
        +int orderId
        +string type
        +string reason
        +Decimal amount
        +string status
    }

    Tenant "1" --> "*" Product : has
    Tenant "1" --> "*" Supplier : has
    Tenant "1" --> "*" NumberPlate : has
    Tenant "1" --> "*" Order : receives
    Tenant "1" --> "*" POSOrder : creates
    Tenant "1" --> "*" Coupon : issues
    Product "1" --> "*" ProductSku : has
    Product "1" --> "*" NumberPlate : assigned
    Product "1" --> "*" StockLog : tracks
    ProductSku "1" --> "*" StockLog : tracks
    Order "1" --> "*" OrderItem : contains
    Order "1" --> "0..1" Refund : may have
    User "1" --> "*" CartItem : has
    User "1" --> "*" Address : has
    User "1" --> "*" Order : places
    User "1" --> "*" Review : writes
    POSOrder "1" --> "*" POSOrderItem : contains
    Supplier "1" --> "*" StockLog : supplies
```

### 3.3 核心 API 接口定义

#### 统一响应格式

```typescript
// 成功响应
{ code: 0, data: T, message: "success" }

// 列表响应
{ code: 0, data: { list: T[], total: number, page: number, pageSize: number } }

// 错误响应
{ code: number, message: string, data: null }
```

#### 管理员 API

| 方法 | 路径 | 说明 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| POST | /api/admin/auth/login | 管理员登录 | {username, password} | {token, user} |
| GET | /api/admin/tenants | 租户列表 | query: {status, keyword, page, pageSize} | {list, total} |
| GET | /api/admin/tenants/:id | 租户详情 | - | Tenant |
| POST | /api/admin/tenants/:id/audit | 审核通过 | - | {message} |
| POST | /api/admin/tenants/:id/reject | 审核驳回 | {remark} | {message} |
| PATCH | /api/admin/tenants/:id/status | 修改状态 | {status} | {message} |
| GET | /api/admin/dashboard | 数据看板 | - | DashboardData |
| GET | /api/admin/announcements | 公告列表 | - | {list} |

#### 商家 API

| 方法 | 路径 | 说明 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| POST | /api/merchant/auth/login | 商家登录 | {phone, password} | {token, user} |
| GET | /api/merchant/dashboard | 数据看板 | - | DashboardData |
| GET | /api/merchant/products | 商品列表 | query: {keyword, status, page, pageSize} | {list, total} |
| POST | /api/merchant/products | 创建商品 | CreateProductDTO | Product |
| PUT | /api/merchant/products/:id | 编辑商品 | UpdateProductDTO | Product |
| PATCH | /api/merchant/products/:id/status | 上下架 | {status} | {message} |
| GET | /api/merchant/inventory/logs | 库存流水 | query: {type, productId, page, pageSize} | {list, total} |
| POST | /api/merchant/inventory/in | 入库 | {productId, skuId, quantity, supplierId, remark} | StockLog |
| POST | /api/merchant/inventory/out | 出库 | {productId, skuId, quantity, remark} | StockLog |
| GET | /api/merchant/plates | 号码牌列表 | query: {productId, status} | {list} |
| POST | /api/merchant/plates/generate | 批量生成 | {productId, skuId, quantity} | {list} |
| GET | /api/merchant/plates/:code | 按编码查询 | - | NumberPlate |
| POST | /api/merchant/pos/scan | 扫码 | {plateCode} | {plate, product} |
| POST | /api/merchant/pos/checkout | POS结算 | {items[], payMethod, discountAmount} | POSOrder |
| POST | /api/merchant/pos/:id/refund | POS退款 | - | {message} |
| GET | /api/merchant/pos/orders | POS订单列表 | - | {list} |
| GET | /api/merchant/orders | 订单列表 | query: {status, page, pageSize} | {list, total} |
| POST | /api/merchant/orders/:id/ship | 发货 | {shipNo, shipCompany} | {message} |
| GET | /api/merchant/suppliers | 供应商列表 | - | {list} |
| POST | /api/merchant/suppliers | 创建供应商 | CreateSupplierDTO | Supplier |
| PUT | /api/merchant/suppliers/:id | 编辑供应商 | UpdateSupplierDTO | Supplier |
| DELETE | /api/merchant/suppliers/:id | 删除供应商 | - | {message} |
| GET | /api/merchant/categories | 分类列表 | - | {list} |
| POST | /api/merchant/categories | 创建分类 | CreateCategoryDTO | Category |
| PUT | /api/merchant/categories/:id | 编辑分类 | UpdateCategoryDTO | Category |
| DELETE | /api/merchant/categories/:id | 删除分类 | - | {message} |
| GET | /api/merchant/ads | 广告列表 | - | {list} |
| GET | /api/merchant/activities | 活动列表 | - | {list} |

#### 用户 API

| 方法 | 路径 | 说明 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| POST | /api/user/auth/login | 用户登录 | {phone, password} | {token, user} |
| GET | /api/user/home | 首页数据 | - | {banners, hotProducts, newProducts} |
| GET | /api/user/products | 商品列表 | query: {keyword, categoryId, page, pageSize} | {list, total} |
| GET | /api/user/products/:id | 商品详情 | - | Product |
| GET | /api/user/categories | 分类树 | - | {list} |
| GET | /api/user/cart | 购物车列表 | - | {list} |
| POST | /api/user/cart | 加入购物车 | {productId, skuId, quantity} | CartItem |
| PUT | /api/user/cart/:id | 修改数量 | {quantity} | {message} |
| DELETE | /api/user/cart/:id | 删除购物车项 | - | {message} |
| POST | /api/user/orders | 创建订单 | {items[], addressId, couponId} | Order |
| POST | /api/user/orders/:id/pay | 支付 | {payMethod} | {message} |
| POST | /api/user/orders/:id/cancel | 取消订单 | - | {message} |
| POST | /api/user/orders/:id/confirm | 确认收货 | - | {message} |
| POST | /api/user/orders/:id/refund | 申请售后 | {type, reason} | Refund |
| GET | /api/user/orders | 订单列表 | query: {status} | {list} |
| GET | /api/user/orders/:id | 订单详情 | - | Order |
| GET | /api/user/addresses | 地址列表 | - | {list} |
| POST | /api/user/addresses | 创建地址 | CreateAddressDTO | Address |
| PUT | /api/user/addresses/:id | 编辑地址 | UpdateAddressDTO | Address |
| DELETE | /api/user/addresses/:id | 删除地址 | - | {message} |
| GET | /api/user/favorites | 收藏列表 | - | {list} |
| POST | /api/user/favorites | 添加收藏 | {productId} | {message} |
| DELETE | /api/user/favorites/:productId | 取消收藏 | - | {message} |
| GET | /api/user/coupons | 优惠券列表 | query: {status} | {list} |
| POST | /api/user/coupons/:id/claim | 领取优惠券 | - | {message} |
| POST | /api/user/reviews | 发表评价 | {productId, orderId, rating, content, images} | Review |
| GET | /api/user/reviews | 商品评价列表 | query: {productId} | {list} |
| GET | /api/user/tryon/credits | 试衣次数 | - | {credits} |
| POST | /api/user/tryon/ad-reward | 广告奖励 | - | {credits} |
| POST | /api/user/tryon/generate | 生成试衣 | {productId, userImage} | {resultImage} |

---

## 四、程序调用流程

### 4.1 登录认证流程

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant MW as Auth Middleware
    participant JWT as JWT Utils
    participant DB as Prisma/MySQL

    C->>S: POST /api/merchant/auth/login {phone, password}
    S->>DB: prisma.tenant.findUnique({where: {phone}})
    DB-->>S: tenant record
    S->>JWT: bcrypt.compare(password, tenant.password)
    JWT-->>S: true
    S->>JWT: jwt.sign({id, role: "merchant", tenantId})
    JWT-->>S: token
    S-->>C: {code: 0, data: {token, user}}

    Note over C: 保存 token 到 localStorage

    C->>S: GET /api/merchant/products (Authorization: Bearer token)
    S->>MW: authMiddleware 校验
    MW->>JWT: jwt.verify(token)
    JWT-->>MW: {id, role, tenantId}
    MW->>MW: tenantMiddleware 注入 ctx.state.tenantId
    MW-->>S: next()
    S->>DB: prisma.product.findMany({where: {tenantId: ctx.state.tenantId}})
    DB-->>S: products[]
    S-->>C: {code: 0, data: {list, total}}
```

### 4.2 商品创建流程

```mermaid
sequenceDiagram
    participant M as Merchant Miniapp
    participant S as Server
    participant SVC as Product Service
    participant DB as Prisma/MySQL

    M->>S: POST /api/merchant/products {name, categoryId, price, skus[]}
    S->>SVC: productController.create(ctx)
    SVC->>DB: prisma.$transaction([
        SVC->>DB:   prisma.product.create({data: {..., tenantId}}),
        SVC->>DB:   prisma.productSku.createMany({data: skus.map(...)}),
        SVC->>DB:   prisma.stockLog.createMany({data: skus.map(s => ({type:"purchase", quantity:s.stock}))})
    ])
    DB-->>SVC: product with skus
    SVC-->>S: ok(product)
    S-->>M: {code: 0, data: product}
```

### 4.3 用户下单流程

```mermaid
sequenceDiagram
    participant U as User Miniapp
    participant S as Server
    participant OS as Order Service
    participant DB as Prisma/MySQL

    U->>S: POST /api/user/orders {items[], addressId, couponId}
    S->>OS: orderController.create(ctx)

    OS->>DB: prisma.$transaction([
        Note over OS: 1. 预扣库存（乐观锁）
        OS->>DB: prisma.productSku.updateMany({where:{id, stock:{gte:qty}, version}, data:{stock:{decrement:qty}, version:{increment:1}}})
        Note over OS: 检查 affected rows === skus.length，否则回滚
        Note over OS: 2. 计算优惠
        OS->>DB: prisma.userCoupon.findFirst({where:{id:couponId, userId, status:0}})
        Note over OS: 3. 创建订单
        OS->>DB: prisma.order.create({data: {orderNo, tenantId, userId, items:{create:[...]}, ...}})
        Note over OS: 4. 清除购物车
        OS->>DB: prisma.cartItem.deleteMany({where:{userId, skuId:{in:skuIds}}})
    ])

    DB-->>OS: order
    OS-->>S: ok(order)
    S-->>U: {code: 0, data: order}

    Note over U: 跳转支付页
    U->>S: POST /api/user/orders/:id/pay {payMethod: "mock"}
    S->>OS: orderController.pay(ctx)
    OS->>DB: prisma.order.update({where:{id}, data:{status:"paid", payTime:now()}})
    DB-->>OS: order
    OS-->>S: ok({message: "支付成功"})
    S-->>U: {code: 0, data: {message: "支付成功"}}
```

### 4.4 POS 收银流程

```mermaid
sequenceDiagram
    participant M as Merchant Miniapp
    participant S as Server
    participant PS as POS Service
    participant DB as Prisma/MySQL

    Note over M: 1. 扫描号码牌
    M->>S: POST /api/merchant/pos/scan {plateCode}
    S->>DB: prisma.numberPlate.findUnique({where:{plateCode}})
    DB-->>S: plate
    S->>DB: prisma.product.findUnique({where:{id:plate.productId}})
    DB-->>S: product
    S-->>M: {code: 0, data: {plate, product}}

    Note over M: 2. 加入本地购物车（可多次扫码）
    Note over M: 3. 结算
    M->>S: POST /api/merchant/pos/checkout {items[], payMethod, discountAmount}
    S->>PS: posController.checkout(ctx)
    PS->>DB: prisma.$transaction([
        Note over PS: 1. 扣减库存
        PS->>DB: prisma.productSku.updateMany({where:{id, stock:{gte:qty}, version}, data:{stock:{decrement:qty}, version:{increment:1}}})
        Note over PS: 2. 标记号码牌已售
        PS->>DB: prisma.numberPlate.updateMany({where:{id:{in:plateIds}}, data:{status:1}})
        Note over PS: 3. 写库存流水
        PS->>DB: prisma.stockLog.createMany({data: items.map(i => ({type:"sale", quantity:-i.quantity}))})
        Note over PS: 4. 创建 POS 订单
        PS->>DB: prisma.pOSOrder.create({data: {orderNo, items:{create:[...]}}})
    ])
    DB-->>PS: posOrder
    PS-->>S: ok(posOrder)
    S-->>M: {code: 0, data: posOrder}
```

---

## 五、任务列表

### T01: 项目基础设施与共享类型

**任务ID**: T01
**任务名**: 项目基础设施与共享类型
**描述**: 搭建 monorepo workspace、shared/types 包、后端 TS 迁移基础配置、Prisma Schema + Seed 数据
**源文件**:
- `package.json` (根目录 workspace) [新建]
- `shared/package.json` [新建]
- `shared/tsconfig.json` [新建]
- `shared/src/*.ts` (全部 10 个类型文件) [新建]
- `server/package.json` [修改]
- `server/tsconfig.json` [新建]
- `server/.env` / `.env.example` [新建]
- `server/nodemon.json` [新建]
- `server/prisma/schema.prisma` [新建]
- `server/prisma/seed.ts` [新建]
- `server/src/index.ts` [修改]
- `server/src/config/*.ts` (3 个) [新建]
- `server/src/middleware/*.ts` (4 个) [新建]
- `server/src/common/*.ts` (3 个) [新建]
- `server/src/utils/*.ts` (3 个) [新建]
**依赖**: 无
**优先级**: P0
**复杂度**: XL

### T02: 后端 API 全量实现

**任务ID**: T02
**任务名**: 后端 API 全量实现
**描述**: 实现 3 个模块（admin/merchant/user）全部 Controller + Service + Route，覆盖 P0 所有 API（B-P0-06 ~ B-P0-20），包含商品 CRUD、库存出入库、号码牌生成查询、POS 收银+退款、购物车 CRUD、订单创建/支付/取消/确认收货/售后、地址 CRUD、收藏 CRUD、供应商 CRUD、分类 CRUD、优惠券用户端、评价、库存流水查询
**源文件**:
- `server/src/modules/admin/*.ts` (7 个) [新建]
- `server/src/modules/merchant/*.ts` (31 个) [新建]
- `server/src/modules/user/*.ts` (29 个) [新建]
**依赖**: T01
**优先级**: P0
**复杂度**: XL

### T03: 前端基础设施与路由改造

**任务ID**: T03
**任务名**: 前端基础设施与路由改造
**描述**: 三端 API 请求层封装（axios 实例 + 拦截器）、merchant/user 引入 React Router 替换 useState 路由、admin-web 重写 api.ts、三端 store 接入真实登录、merchant/user 底部 Tab Layout 组件
**源文件**:
- `admin-web/src/services/api.ts` [修改]
- `admin-web/src/services/admin.service.ts` [新建]
- `admin-web/src/services/tenant.service.ts` [新建]
- `admin-web/src/store/authStore.ts` [修改]
- `merchant-miniapp/package.json` [修改]
- `merchant-miniapp/src/App.tsx` [修改]
- `merchant-miniapp/src/main.tsx` [修改]
- `merchant-miniapp/src/services/api.ts` [新建]
- `merchant-miniapp/src/services/*.service.ts` (10 个) [新建]
- `merchant-miniapp/src/store/merchantStore.ts` [修改]
- `merchant-miniapp/src/components/Layout.tsx` [新建]
- `user-miniapp/package.json` [修改]
- `user-miniapp/src/App.tsx` [修改]
- `user-miniapp/src/main.tsx` [修改]
- `user-miniapp/src/services/api.ts` [新建]
- `user-miniapp/src/services/*.service.ts` (9 个) [新建]
- `user-miniapp/src/store/userStore.ts` [修改]
- `user-miniapp/src/components/Layout.tsx` [新建]
**依赖**: T01
**优先级**: P0
**复杂度**: L

### T04: 前端页面开发 — merchant + admin 切换 API

**任务ID**: T04
**任务名**: 前端页面开发 — merchant + admin 切换 API
**描述**: merchant 端全部已有页面从 mock 切换真实 API + 新建商品编辑页/供应商编辑页/号码牌生成页，admin 端全部页面从 mock 切换真实 API + 审核状态逻辑修复（驳回改 auditStatus 而非 status=2）
**源文件**:
- `admin-web/src/pages/tenant/list.tsx` [修改]
- `admin-web/src/pages/tenant/audit.tsx` [修改]
- `admin-web/src/pages/tenant/detail.tsx` [修改]
- `admin-web/src/pages/tenant/billing.tsx` [修改]
- `admin-web/src/pages/dashboard/index.tsx` [修改]
- `admin-web/src/pages/settings/index.tsx` [修改]
- `merchant-miniapp/src/pages/login/index.tsx` [修改]
- `merchant-miniapp/src/pages/dashboard/index.tsx` [修改]
- `merchant-miniapp/src/pages/product/list.tsx` [修改]
- `merchant-miniapp/src/pages/product/detail.tsx` [修改]
- `merchant-miniapp/src/pages/product/edit.tsx` [新建]
- `merchant-miniapp/src/pages/order/list.tsx` [修改]
- `merchant-miniapp/src/pages/order/detail.tsx` [修改]
- `merchant-miniapp/src/pages/inventory/list.tsx` [修改]
- `merchant-miniapp/src/pages/supplier/list.tsx` [修改]
- `merchant-miniapp/src/pages/supplier/edit.tsx` [新建]
- `merchant-miniapp/src/pages/pos/scan.tsx` [修改]
- `merchant-miniapp/src/pages/plate/list.tsx` [新建]
- `merchant-miniapp/src/pages/plate/generate.tsx` [新建]
- `merchant-miniapp/src/pages/ad/list.tsx` [修改]
- `merchant-miniapp/src/pages/activity/list.tsx` [修改]
- `merchant-miniapp/src/pages/staff/list.tsx` [修改]
- `merchant-miniapp/src/pages/settings/index.tsx` [修改]
**依赖**: T02, T03
**优先级**: P0
**复杂度**: XL

### T05: 前端页面开发 — user-miniapp 切换 API + 新页面

**任务ID**: T05
**任务名**: 前端页面开发 — user-miniapp 切换 API + 新页面
**描述**: user 端全部已有页面从 mock 切换真实 API + 新建搜索页/商品列表筛选页/支付页/订单详情物流页/售后申请页 + 地址管理 CRUD 化 + 购物车数量修改重渲染 Bug 修复
**源文件**:
- `user-miniapp/src/pages/home/index.tsx` [修改]
- `user-miniapp/src/pages/category/index.tsx` [修改]
- `user-miniapp/src/pages/search/index.tsx` [新建]
- `user-miniapp/src/pages/product/list.tsx` [新建]
- `user-miniapp/src/pages/product/detail.tsx` [修改]
- `user-miniapp/src/pages/cart/index.tsx` [修改]
- `user-miniapp/src/pages/order/confirm.tsx` [修改]
- `user-miniapp/src/pages/order/payment.tsx` [新建]
- `user-miniapp/src/pages/order/list.tsx` [修改]
- `user-miniapp/src/pages/order/detail.tsx` [新建]
- `user-miniapp/src/pages/order/refund.tsx` [新建]
- `user-miniapp/src/pages/tryon/entry.tsx` [修改]
- `user-miniapp/src/pages/activity/index.tsx` [修改]
- `user-miniapp/src/pages/review/index.tsx` [修改]
- `user-miniapp/src/pages/profile/index.tsx` [修改]
- `user-miniapp/src/pages/profile/address.tsx` [修改]
- `user-miniapp/src/pages/profile/coupon.tsx` [修改]
- `user-miniapp/src/pages/profile/favorites.tsx` [修改]
- `user-miniapp/src/pages/profile/history.tsx` [修改]
**依赖**: T02, T03
**优先级**: P0
**复杂度**: XL

---

## 六、依赖包列表

### 6.1 后端新增

```bash
npm install typescript@~5.8 tsx@^4.19 prisma@^6.12 @prisma/client@^6.12 \
  jsonwebtoken@^9.0 bcryptjs@^2.4 koa-jwt@^4.0 multer@^2.0 \
  dayjs@^1.11 dotenv@^16.5 @types/jsonwebtoken@^9.0 \
  @types/bcryptjs@^2.4 @types/koa__cors@^5.0 @types/koa-bodyparser@^4.4 \
  @types/koa-router@^14.0 @types/multer@^2.0 --save
```

### 6.2 前端新增

**merchant-miniapp:**
```bash
npm install react-router-dom@^7.15 axios@^1.16 @clotheshub/shared --save
```

**user-miniapp:**
```bash
npm install react-router-dom@^7.15 axios@^1.16 @clotheshub/shared --save
```

**admin-web:**
```bash
npm install @clotheshub/shared --save
```

### 6.3 共享包

```bash
# shared/package.json
{
  "name": "@clotheshub/shared",
  "version": "1.0.0",
  "main": "src/index.ts",
  "types": "src/index.ts",
  "dependencies": {
    "typescript": "~5.8"
  }
}
```

---

## 七、共享知识（跨文件约定）

### 7.1 API 响应格式

```typescript
interface ApiResponse<T> {
  code: number;    // 0=成功, 非0=错误码
  data: T;         // 业务数据
  message: string; // 描述信息
}

interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

### 7.2 JWT Token 结构

```typescript
interface TokenPayload {
  id: number | string;      // Admin.id / Tenant.id / User.id
  role: 'admin' | 'merchant' | 'user';
  tenantId?: string;        // 商家角色必带
  iat: number;              // 签发时间
  exp: number;              // 过期时间 (24h)
}
```

- Token 签发使用 `JWT_SECRET` 环境变量
- 过期时间 24 小时
- 三端登录分别走 `/api/admin/auth/login`、`/api/merchant/auth/login`、`/api/user/auth/login`

### 7.3 多租户注入规则

1. `tenantMiddleware` 从 `ctx.state.user.tenantId` 读取租户 ID
2. 将 `tenantId` 注入 `ctx.state.tenantId`
3. 所有商家端 Service 层查询自动附带 `where: { tenantId: ctx.state.tenantId }`
4. 管理员端和用户端不注入 tenantId（管理员看全局，用户按 userId 隔离）

### 7.4 错误码定义

| 错误码 | 含义 |
|--------|------|
| 0 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未认证（Token 无效/过期） |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 409 | 冲突（如库存不足） |
| 500 | 服务器内部错误 |

### 7.5 审核状态约定

- `status` 字段：0待审核 / 1正常 / 2已禁用 / 3到期冻结 / 4已注销
- `auditStatus` 字段：0待审核 / 1通过 / 2驳回
- 驳回时 `status` 保持为 0（待审核），`auditStatus` 设为 2，`auditRemark` 记录原因
- 审核通过时 `status` 设为 1（正常），`auditStatus` 设为 1

### 7.6 库存乐观锁

```typescript
// 扣减库存使用 version 字段乐观锁
const result = await prisma.productSku.updateMany({
  where: { id: skuId, stock: { gte: quantity }, version: currentVersion },
  data: { stock: { decrement: quantity }, version: { increment: 1 } }
});
if (result.count === 0) throw new BusinessError('库存不足或数据已变更', 409);
```

### 7.7 订单号生成规则

- 用户订单：`ORD` + 时间戳（13位）+ 3位随机数
- POS 订单：`POS` + 时间戳（13位）+ 3位随机数

### 7.8 号码牌编码规则

`{tenantId}:{productId}:{skuId}:{序号(3位)}`，例如 `T001:1:1:001`

---

## 八、任务依赖图

```mermaid
graph TD
    T01[T01: 项目基础设施与共享类型]
    T02[T02: 后端 API 全量实现]
    T03[T03: 前端基础设施与路由改造]
    T04[T04: merchant+admin 前端页面]
    T05[T05: user-miniapp 前端页面]

    T01 --> T02
    T01 --> T03
    T02 --> T04
    T02 --> T05
    T03 --> T04
    T03 --> T05
```

> T01 为基础设施，T02 和 T03 可并行开发，T04/T05 依赖 T02+T03 完成后并行开发

---

## 九、待明确事项

| # | 事项 | 影响 | 假设/建议 |
|---|------|------|-----------|
| 1 | MySQL 实例如何提供？开发环境需本地安装或 Docker | 后端启动依赖 | 假设开发环境本地安装 MySQL 8.0，或使用 Docker Compose |
| 2 | 管理员账号初始数据如何确定？ | Seed 脚本 | 假设默认 admin/admin123，与现有 Mock 一致 |
| 3 | 文件上传的静态文件服务方式 | 图片访问 URL | 假设开发环境用 koa-static 托管 uploads 目录，通过 `/uploads/xxx` 访问 |
| 4 | 订单超时取消（15分钟未支付自动释放） | B-P1-02 | P0 不实现，定时任务留到 P1