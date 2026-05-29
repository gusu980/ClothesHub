# ClothesHub 代码完善 PRD

> 版本：v1.0
> 日期：2026-07-09
> 项目代号：ClothesHub
> 文档性质：现有原型 → 可运行全栈应用 的完善需求

---

## 一、项目信息

- **Language**: 中文
- **Programming Language**: React 18 + TypeScript + Vite（前端）、Koa2 + Prisma + MySQL（后端）
- **Project Name**: clothes_hub_improvement
- **原始需求复述**：ClothesHub 服装电商项目（童装+女装）已有四端代码框架（admin-web / merchant-miniapp / user-miniapp / server），但后端仅 1 个文件 299 行全 Mock，前端全部使用硬编码数据未与 API 对接。本次完善目标是将现有原型升级为**可运行的全栈应用**，补全后端真实基础设施、前端缺失页面与路由、修复已知 Bug，不涉及 Taro 迁移。

---

## 二、产品定义

### Product Goals

1. **后端做实**：建立 MySQL + Prisma + JWT + 多租户中间件的完整后端，替代当前全 Mock 的 299 行单文件，支撑全部业务 API
2. **前端功能闭环**：三个前端项目补全缺失页面、引入路由系统、对接真实 API，使管理员/商家/用户三端各自跑通核心业务流程
3. **代码质量基线**：统一类型定义、修复已知 Bug、补充基础测试，确保代码可维护、可迭代

### User Stories

#### 管理员（Admin）

| # | User Story |
|---|-----------|
| A1 | As a 平台管理员, I want to 登录后台并查看商家列表, so that 我能管理所有入驻商家 |
| A2 | As a 平台管理员, I want to 审核商家入驻申请（通过/驳回）, so that 只有合规商家才能在平台运营 |
| A3 | As a 平台管理员, I want to 修改商家状态（禁用/冻结/解禁）和套餐, so that 我能管控违规或到期商家 |
| A4 | As a 平台管理员, I want to 查看平台数据看板, so that 我了解平台运营概况 |

#### 商家（Merchant）

| # | User Story |
|---|-----------|
| M1 | As a 商家, I want to 登录商家端小程序并管理商品（创建/编辑/上下架）, so that 我的商品能展示给用户 |
| M2 | As a 商家, I want to 管理库存（入库关联供应商/出库/盘点）, so that 库存数据准确不超卖 |
| M3 | As a 商家, I want to 生成号码牌并扫码收银, so that 线下门店能快速完成 POS 结算 |
| M4 | As a 商家, I want to 管理订单（发货/退款）和查看数据看板, so that 我了解店铺经营状况 |
| M5 | As a 商家, I want to 管理广告/活动/供应商/员工, so that 我能运营店铺 |

#### 用户（User / C端消费者）

| # | User Story |
|---|-----------|
| U1 | As a 用户, I want to 浏览商品（搜索/分类/筛选）并查看商品详情, so that 我能找到想要的衣服 |
| U2 | As a 用户, I want to 管理购物车和收货地址, so that 我能顺利下单 |
| U3 | As a 用户, I want to 下单支付（微信支付）并查看订单状态/物流, so that 我能跟踪我的购买 |
| U4 | As a 用户, I want to 申请售后（退货/退款）, so that 购物有保障 |
| U5 | As a 用户, I want to 管理收藏/优惠券/浏览历史, so that 我能快速找到感兴趣的商品 |

---

## 三、需求池

### P0 — Must Have（没有则产品无法运行）

#### 后端基础设施

| ID | 需求 | 说明 |
|----|------|------|
| B-P0-01 | MySQL + Prisma ORM 接入 | 替代 JS 变量存储，所有数据持久化。建表参照 PROJECT_PLAN 第六章，使用 Prisma Schema 定义 |
| B-P0-02 | JWT 真实认证 | 替代当前只检查 header 有无 authorization 的假认证。实现登录签发 JWT + 中间件校验 + Token 刷新 |
| B-P0-03 | 多租户中间件 | 从 JWT 解析 tenantId，自动注入所有业务查询的 where 条件，替代硬编码 'T001' |
| B-P0-04 | 统一错误处理与响应格式 | 当前错误处理不统一，需标准化 `{ code, data, message }` 格式 |
| B-P0-05 | Seed 数据脚本 | 提供初始化种子数据脚本，开发环境一键填充测试数据 |

#### 后端 API 补全

| ID | 需求 | 说明 |
|----|------|------|
| B-P0-06 | 商品 CRUD API | POST/PUT/PATCH 商品创建、编辑、上下架、批量上下架（当前仅有 GET 列表） |
| B-P0-07 | 库存 API — 入库/出库 | POST 入库（关联供应商+SKU）、POST 出库，自动写库存流水 |
| B-P0-08 | 号码牌 API — 生成/查询 | POST 批量生成号码牌、GET 按 plateCode 查询（当前仅有 GET 列表和扫码） |
| B-P0-09 | POS 收银完整流程 | 扫码→加入购物车→结算→扣库存→标记号码牌已售（当前 checkout 不扣库存） |
| B-P0-10 | POS 退款 API | POST 收银订单退款，恢复库存 + 号码牌状态回退 |
| B-P0-11 | 购物车 API | GET/POST/PUT/DELETE 购物车 CRUD（当前完全缺失） |
| B-P0-12 | 订单 API — 创建/支付/取消 | POST 创建订单（预扣库存）、POST 支付、POST 取消（释放库存） |
| B-P0-13 | 订单 API — 确认收货/申请售后 | POST 确认收货、POST 申请售后（退款/退货） |
| B-P0-14 | 收货地址 API | GET/POST/PUT/DELETE 地址 CRUD（当前完全缺失） |
| B-P0-15 | 收藏 API | GET/POST/DELETE 收藏 CRUD（当前完全缺失） |
| B-P0-16 | 供应商 CRUD API | POST/PUT/DELETE 供应商管理（当前仅有 GET 列表） |
| B-P0-17 | 分类 CRUD API | GET/POST/PUT/DELETE 分类管理（当前仅有 GET 用户端分类树） |
| B-P0-18 | 优惠券 API — 用户端 | GET 用户优惠券列表、POST 领取优惠券（当前完全缺失） |
| B-P0-19 | 评价 API | POST 发表评价、GET 商品评价列表（当前完全缺失） |
| B-P0-20 | 库存流水查询 API | GET 库存流水列表，支持按类型/时间筛选（当前返回硬编码 1 条） |

#### 前端 — 通用

| ID | 需求 | 说明 |
|----|------|------|
| F-P0-01 | merchant/user-miniapp 引入 React Router | 替代 useState + switch/case 路由，支持浏览器历史、URL 直接访问、前进后退 |
| F-P0-02 | 三端统一 API 请求层 | admin-web 已有 axios 但未使用；merchant/user 需新建。统一封装：baseURL、JWT 自动携带、401 跳转登录、错误提示 |
| F-P0-03 | 三端所有页面从 Mock 数据切换到真实 API | 移除直接 import mock/data 的方式，改为通过 API 请求层获取数据 |
| F-P0-04 | 统一 TypeScript 类型定义 | 抽取共享类型（Product, Order, SKU, Tenant 等），三端共用或后端生成，避免类型不一致 |

#### 前端 — admin-web

| ID | 需求 | 说明 |
|----|------|------|
| F-P0-05 | 审核状态逻辑修复 | 驳回设为 status=2 语义有误（2=已禁用），应改为专门的状态值，与项目计划一致 |

#### 前端 — merchant-miniapp

| ID | 需求 | 说明 |
|----|------|------|
| F-P0-06 | 商品创建/编辑页面 | 当前只有列表和详情页，缺新建/编辑表单（含多图上传、SKU 规格×颜色矩阵） |
| F-P0-07 | 供应商编辑页面 | 当前只有列表页，缺新建/编辑表单 |
| F-P0-08 | 号码牌生成与打印页面 | 当前只有列表展示，缺批量生成入口和打印模板 |

#### 前端 — user-miniapp

| ID | 需求 | 说明 |
|----|------|------|
| F-P0-09 | 搜索页 | 缺商品搜索页（热搜词、历史搜索记录） |
| F-P0-10 | 商品列表页 + 筛选面板 | 缺独立商品列表页和筛选面板（按颜色/尺码/价格/风格） |
| F-P0-11 | 支付页面 | 当前下单后 alert 成功，缺真实支付页面 |
| F-P0-12 | 订单详情页 + 物流追踪 | 缺订单详情页，无法查看物流 |
| F-P0-13 | 售后申请页面 | 缺售后申请入口和表单 |
| F-P0-14 | 地址管理 CRUD | 当前地址只读，需支持新增/编辑/删除/设默认 |

---

### P1 — Should Have（显著提升体验与质量）

| ID | 需求 | 影响端 | 说明 |
|----|------|--------|------|
| B-P1-01 | Redis 缓存接入 | server | 热点数据缓存、库存分布式锁、订单超时释放 |
| B-P1-02 | 库存超时释放机制 | server | C 端下单 15 分钟未支付自动释放预扣库存 |
| B-P1-03 | 库存并发控制 | server | Redis 分布式锁 + MySQL 乐观锁防超卖 |
| B-P1-04 | 文件上传 API（COS） | server | 商品图片、广告素材、营业执照等上传，当前全无 |
| B-P1-05 | 广告 CRUD API | server | 广告位的增删改（当前仅有 GET 列表） |
| B-P1-06 | 活动 CRUD + 推送 API | server | 活动增删改 + 微信订阅消息推送（当前仅有 GET 列表和推送） |
| B-P1-07 | 优惠券 CRUD（商家端） | server | 商家创建/发放优惠券 API（当前完全缺失） |
| B-P1-08 | 数据看板 API | server | 商家/平台 Dashboard 统计数据需从真实数据聚合 |
| F-P1-01 | 广告编辑页面 | merchant | 缺广告发布/修改页面 |
| F-P1-02 | 活动编辑 + 推送页面 | merchant | 缺活动创建/编辑/推送设置页面 |
| F-P1-03 | 员工编辑页面 | merchant | 当前只有列表页，缺新增/编辑表单 |
| F-P1-04 | 库存盘点页面 | merchant | 缺库存盘点功能（系统库存 vs 实物对比） |
| F-P1-05 | 入库关联供应商 | merchant | 入库操作需选择供应商，记录进货批次 |
| F-P1-06 | 收银小票/打印 | merchant | POS 结算后生成小票，支持蓝牙打印 |
| F-P1-07 | 优惠券选择 | user | 结算时可选优惠券（当前不可选择） |
| F-P1-08 | 购物车数量修改重渲染修复 | user | 修改购物车数量后页面不刷新的 Bug |
| F-P1-09 | 图片替换 Emoji 占位 | user | 所有图片当前用 Emoji 占位，需替换为真实图片或占位图 |
| F-P1-10 | 移动端友好交互替换 | merchant | 替换 prompt()/confirm() 为移动端友好组件（Modal/ActionSheet） |
| F-P1-11 | 移除强制刷新 Hack 代码 | merchant | 清除 window.location.reload() 等 Hack |

---

### P2 — Nice to Have（锦上添花，后续迭代）

| ID | 需求 | 影响端 | 说明 |
|----|------|--------|------|
| B-P2-01 | 销售报表 API | server | 按日/周/月汇总，含毛利率 |
| B-P2-02 | 库存报表 API | server | 库存周转率、滞销预警 |
| B-P2-03 | 平台公告 CRUD API | server | admin-web 端公告管理 |
| B-P2-04 | 物流轨迹查询 API | server | 对接快递100/菜鸟 |
| B-P2-05 | 微信支付真实接入 | server | 当前支付为 Mock |
| B-P2-06 | 微信订阅消息推送 | server | 真实对接微信 API |
| B-P2-07 | 试衣 AI 真实接口 | server | 替换 Mock AI 为真实试衣 API |
| B-P2-08 | 蓝牙打印 SDK 集成 | merchant | 真实蓝牙小票打印 |
| F-P2-01 | 评价管理（商家端） | merchant | 商家回复评价 |
| F-P2-02 | 浏览历史 | user | 浏览足迹页面（页面已有但数据未接） |
| F-P2-03 | 会员体系 | user | 普通/银卡/金卡会员等级 |
| F-P2-04 | 基础测试 | 全部 | 补充核心模块单元测试 + 关键流程 E2E 测试 |
| F-P2-05 | Swagger/OpenAPI 文档 | server | 自动生成接口文档 |
| F-P2-06 | CI/CD 流水线 | 全部 | GitHub Actions 自动构建/部署 |

---

## 四、UI 设计草案

### 后端架构重构方向

```
server/src/
├── index.ts                  # Koa 入口，挂载中间件
├── config/
│   ├── database.ts           # Prisma Client 初始化
│   └── redis.ts              # Redis 连接配置
├── middleware/
│   ├── auth.ts               # JWT 校验中间件
│   ├── tenant.ts             # 多租户注入中间件
│   └── error.ts              # 统一错误处理
├── common/
│   ├── response.ts           # ok/list/err 工具函数
│   └── types.ts              # 共享类型定义
├── modules/
│   ├── admin/                # 平台管理 API
│   │   ├── auth.controller.ts
│   │   ├── tenant.controller.ts
│   │   └── dashboard.controller.ts
│   ├── merchant/             # 商家端 API
│   │   ├── auth.controller.ts
│   │   ├── product.controller.ts
│   │   ├── inventory.controller.ts
│   │   ├── order.controller.ts
│   │   ├── plate.controller.ts
│   │   ├── pos.controller.ts
│   │   ├── supplier.controller.ts
│   │   ├── ad.controller.ts
│   │   ├── activity.controller.ts
│   │   └── dashboard.controller.ts
│   └── user/                 # 用户端 API
│       ├── auth.controller.ts
│       ├── product.controller.ts
│       ├── cart.controller.ts
│       ├── order.controller.ts
│       ├── address.controller.ts
│       ├── coupon.controller.ts
│       ├── favorite.controller.ts
│       ├── review.controller.ts
│       └── tryon.controller.ts
└── prisma/
    └── schema.prisma         # 数据库 Schema
```

### 前端路由改造方向

**merchant-miniapp**（React Router）：
```
/login → 登录页
/dashboard → 数据概览
/products → 商品列表
/products/new → 新建商品
/products/:id → 商品详情/编辑
/inventory → 库存管理
/inventory/in → 入库登记
/inventory/out → 出库登记
/suppliers → 供应商列表
/suppliers/new → 新建供应商
/orders → 订单列表
/orders/:id → 订单详情
/pos → 扫码收银
/plates → 号码牌管理
/ads → 广告管理
/ads/new → 发布广告
/activities → 活动管理
/activities/new → 创建活动
/staff → 员工管理
/settings → 店铺设置
```

**user-miniapp**（React Router）：
```
/home → 首页
/category → 分类页
/search → 搜索页
/products → 商品列表（含筛选）
/products/:id → 商品详情
/cart → 购物车
/checkout → 订单确认
/payment/:orderId → 支付页
/orders → 订单列表
/orders/:id → 订单详情（含物流）
/orders/:id/refund → 售后申请
/tryon → 试衣入口
/addresses → 地址管理
/coupons → 优惠券
/favorites → 我的收藏
/history → 浏览历史
/profile → 个人中心
```

---

## 五、待确认问题

| # | 问题 | 影响 | 建议 |
|----|------|------|------|
| 1 | 后端是否迁移 TypeScript？ | 当前 server 是纯 JS，若不迁移则 Prisma 生成类型无法直接使用 | 建议迁移 TS，与前端统一 |
| 2 | merchant/user-miniapp 当前是纯 Web 应用，如何适配微信小程序？ | React + Vite 无法直接在微信小程序运行 | 按决策方向，先在 Web 端完善功能，后续再考虑 Taro 迁移 |
| 3 | 审核驳回状态值如何定义？ | 当前驳回设 status=2 与"已禁用"冲突 | 建议按项目计划定义：0待审核/1正常/2已禁用/3到期冻结/4已注销，驳回后保持 status=0 并增加 auditStatus 字段 |
| 4 | 微信支付是否在本次完善中真实接入？ | 需要商户号、证书等 | 建议 P2，先用 Mock 支付流程 |
| 5 | 文件上传（图片）存储方案？ | 商品图/广告/执照等需要存储 | 建议优先用本地文件存储（开发阶段），P1 切换 COS |
| 6 | 共享类型定义包如何管理？ | 三端 + 后端需共享 Product/Order 等类型 | 建议在 monorepo 中创建 shared/types 包，或后端 Prisma 生成前端类型 |
| 7 | 是否需要消息通知基础设施？ | 订单状态变更、活动推送等 | 建议 P2，本次完善不实现推送 |
| 8 | admin-web 的 Ant Design 版本？ | 项目计划写 AD5，任务描述写 AD6 | 需确认实际版本，影响组件 API |

---

*本文档聚焦于把现有 ClothesHub 原型变成可运行的全栈应用。后续功能迭代（试衣AI、会员体系、报表等）不在本次完善范围内。*
