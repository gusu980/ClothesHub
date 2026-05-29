# 童装女装服饰电商小程序 — 项目计划文档

> 版本：v1.3  
> 更新日期：2026-05-28  
> 项目代号：ClothesHub

---

## 一、项目概述

本项目面向服装品牌/商家，提供一套完整的服装电商生态，涵盖：

- **商家管理端小程序**（Merchant MiniApp）：进销存管理、商品上下架、扫号码牌收银、广告运营、活动推送
- **用户购物端小程序**（User MiniApp）：商品浏览、在线试衣、下单购买
- **平台管理后台**（Admin Web）：商家入驻审核、租户管理、平台运营数据

两端小程序 + 一个管理后台共享同一套后端服务（云开发 / 自建服务），通过多租户数据隔离支持多品牌商家入驻。

---

## 二、为什么需要两个小程序？

| 维度 | 商家端 | 用户端 |
|------|--------|--------|
| 目标用户 | 店主、店员、运营 | 消费者（女性、儿童家长） |
| 核心功能 | 进销存、扫码收银、广告、数据看板 | 浏览、试衣、下单 |
| 权限要求 | 高权限、多角色 | 普通用户 |
| AppID | 独立申请 | 独立申请 |
| 发布节奏 | 较慢（企业向） | 频繁迭代（用户向） |

**结论：必须开发两个独立小程序**，分别面向 B 端与 C 端。

平台侧需要一个 **Web 管理后台**（Admin Web），负责商家入驻审核与平台运营。

---

## 二点五、商家入驻流程

商家从注册到开通使用的完整链路：

```
商家提交入驻申请
  │（填写：店铺名称、联系人、手机号、营业执照、身份证）
  │
  ▼
平台管理员审核
  ├── 通过 → 分配 tenant_id，开通试用（默认 30 天）
  └── 驳回 → 通知商家修改资料重新提交
           │
           ▼
商家激活账号 → 获得商家端小程序登录权限
           │
           ▼
配置店铺信息（Logo、公告、收款方式）→ 创建商品 → 正式营业
           │
           ▼
试用到期提醒（到期前 7/3/1 天推送）
  ├── 付费 → 正式版本（standard / premium）
  └── 未付费 → 限制功能（不可上架新品、不可推送消息）
```

### 租户状态流转

```
待审核 → 审核通过（分配 tenant_id，开通 30 天试用）
  │
  ├── 审核驳回 → 通知商家修改资料重新提交
  │
  ▼
试用中 → 正式运营 → 到期冻结 → 已注销
  │        │
  └────────┼── 平台管理员可随时手动禁用/解禁
```

| 状态码 | 状态名 | 说明 |
|--------|--------|------|
| 0 | 待审核 | 商家提交入驻资料，等待平台审核 |
| 1 | 正常 | 审核通过，正常运营中 |
| 2 | 已禁用 | 平台管理员手动禁用（违规/暂停） |
| 3 | 到期冻结 | 试用到期未付费或付费到期未续费 |
| 4 | 已注销 | 商家主动注销或平台清退 |

---

## 二点六、平台管理后台（Admin Web）

独立 Web 端，非小程序。面向平台运营人员。

```
admin-web/
├── pages/
│   ├── dashboard/        # 平台总数据（入驻商家数、总GMV、活跃用户数）
│   ├── tenant/
│   │   ├── list          # 商家列表（按状态筛选、搜索）
│   │   ├── detail        # 商家详情（入驻资料、店铺信息）
│   │   ├── audit         # 入驻审核（通过/驳回）
│   │   └── billing       # 套餐与付费管理
│   └── settings/         # 系统配置（审核模板、通知模板）
```

**核心功能：**
- 商家入驻审核（查看营业执照、身份信息、店铺名称合规检查）
- 商家状态管理（启用/禁用/冻结）
- 套餐管理（free/standard/premium 功能差异配置）
- 平台公告发布（全量推送给所有商家）
- 违规处理（下架商品、冻结店铺）

---

## 三、系统架构

```
┌─────────────────────────────────────────────────────────┐
│                      前端层                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ 商家端小程序  │  │ 用户端小程序  │  │ 平台管理后台  │  │
│  │ merchant-app │  │  user-app    │  │ admin-web    │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
└─────────┼─────────────────┼─────────────────┼──────────┘
          │                 │                 │
          ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────┐
│                  API 网关 / BFF 层                       │
│           (Node.js / Koa 或 云函数)                       │
│    限流 · 鉴权(JWT) · 租户注入 · 日志 · 参数校验          │
└───────────────────────┬─────────────────────────────────┘
                        │
        ┌───────────────┼──────────────────────┐
        ▼               ▼                      ▼
┌───────────┐  ┌──────────────┐  ┌──────────────────────┐
│ 商品服务   │  │  用户/订单服务│  │  运营服务              │
│ ·商品/SKU │  │ ·用户/会员    │  │ ·广告管理              │
│ ·库存     │  │ ·C端订单      │  │ ·活动管理              │
│ ·号码牌   │  │ ·POS收银      │  │ ·消息推送              │
│ ·分类     │  │ ·购物车       │  │ ·优惠券                │
│ ·评价     │  │ ·支付         │  └──────────────────────┘
└─────┬─────┘  └──────┬───────┘
      │               │
      └───────┬───────┘
              │
    ┌─────────┴──────────┐
    ▼                    ▼
┌────────┐         ┌──────────┐
│ MySQL 8│         │ Redis 7  │
│ (主库) │         │ (缓存)    │
└───┬────┘         └──────────┘
    │                    │
    └──────────┬─────────┘
               │
         ┌─────┴──────────┐
         ▼                ▼
   ┌──────────┐    ┌──────────────┐
   │ COS 存储  │    │ 三方服务       │
   │ (图片)    │    │ ·微信支付      │
   └──────────┘    │ ·试衣 AI       │
                   │ ·物流查询      │
                   │ ·蓝牙打印SDK   │
                   └──────────────┘
```

---

## 四、多租户数据隔离方案

采用 **行级租户隔离（Row-level Tenancy）** 策略：

- 每张业务表添加 `tenant_id` 字段
- API 请求通过 JWT Token 解析商家身份，自动注入 `tenant_id` 过滤条件
- 超级管理员可以跨租户查看（后台管理）
- 商家注册审核后自动分配 `tenant_id`，数据完全隔离

```sql
-- 示例：商品表含 tenant_id（简化版，完整设计见第六章）
CREATE TABLE product (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL COMMENT '商家租户ID',
  category_id BIGINT,        -- 关联分类表
  name        VARCHAR(200) NOT NULL,
  price       DECIMAL(10,2),
  status      TINYINT DEFAULT 0,  -- 0下架 1上架
  created_at  DATETIME,
  INDEX idx_tenant (tenant_id)
);

-- SKU 表含库存（简化版）
CREATE TABLE product_sku (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id  BIGINT NOT NULL,
  tenant_id   VARCHAR(64) NOT NULL,
  color       VARCHAR(50),
  size        VARCHAR(20),
  stock       INT DEFAULT 0,
  INDEX idx_product (product_id)
);
```

---

## 五、模块详细设计

### 5.1 商家端小程序（merchant-miniapp）

#### 页面结构

```
merchant-miniapp/
├── pages/
│   ├── login/          # 商家登录/注册
│   ├── dashboard/      # 数据概览（销售额、库存预警、订单数）
│   ├── product/
│   │   ├── list        # 商品列表（上/下架状态、搜索、筛选）
│   │   ├── edit        # 新增/编辑商品（含多图上传、规格设置）
│   │   └── detail      # 商品详情
│   ├── inventory/
│   │   ├── list        # 库存列表（库存预警标识）
│   │   ├── in          # 入库登记（关联供应商、选择SKU、填写数量）
│   │   ├── out         # 出库登记（手动调拨/退货出库）
│   │   └── check       # 库存盘点（对比系统库存 vs 实物库存）
│   ├── supplier/
│   │   ├── list        # 供应商列表
│   │   └── edit        # 新增/编辑供应商
│   ├── order/
│   │   ├── list        # 订单管理
│   │   └── detail      # 订单详情（发货、退款）
│   ├── ad/
│   │   ├── list        # 广告位列表（Banner/弹窗/活动横幅）
│   │   ├── edit        # 发布/修改广告
│   │   └── preview     # 广告预览
│   ├── activity/
│   │   ├── list        # 活动列表
│   │   ├── edit        # 创建/编辑活动
│   │   └── push        # 消息推送设置
│   ├── pos/
│   │   ├── scan        # 扫号码牌收银（扫码→出商品→结算）
│   │   ├── cart        # 收银购物车（多件合并结算）
│   │   └── receipt     # 收银小票（支持打印/电子小票）
│   ├── staff/          # 员工管理（多角色）
│   └── settings/       # 店铺设置（店铺信息、收款账号、号码牌打印设置）
```

#### 核心功能点

**进销存管理**
- 商品 SKU 管理（颜色 × 尺码矩阵）
- 供应商管理（供应商信息、联系方式、供货记录）
- 入库时关联供应商，记录进货批次与进货价
- 库存预警阈值设置，低库存自动提醒
- 入/出库记录完整追溯
- 库存盘点功能（系统库存 vs 实物库存对比，生成盘点差异报表）

**商品上下架**
- 批量上/下架
- 定时上架（预约发布）
- 商品分类：童装（年龄段细分：0-2岁/3-6岁/7-12岁）、女装（分类：上衣/裙装/裤装/外套）

**广告位管理**
- 广告位类型：首页 Banner、活动弹窗、品类页横幅
- 支持图片/短视频广告
- 广告有效期设置（开始时间/结束时间）
- 广告点击行为配置（跳转商品/活动页/外链）

**活动消息推送**
- 创建优惠活动（折扣、满减、买赠）
- 订阅消息推送（基于微信订阅消息能力）
- 推送目标：全量用户/指定用户群
- 推送记录查询

**扫号码牌收银（快速 POS）**
- **号码牌生成**：每个商品 SKU 自动生成唯一二维码/条形码，商家可打印贴于实物吊牌
- **扫码流程**：店员用商家端小程序扫描号码牌 → 展示商品信息（图片、价格、库存、SKU） → 选择尺码颜色 → 加入收银购物车
- **购物车收银**：支持多件合并结算（合并计总价、优惠叠加、抹零）
- **结算方式**：
  - 线下收银（现金/扫码支付，系统记录流水）
  - 线上支付（生成支付码，顾客微信扫码付）
- **小票打印**：支持蓝牙小票打印机，打印购物小票
- **库存自动核销**：收银成功后自动扣减对应 SKU 库存
- **退换货逆向流程**：扫描原始小票码 → 调出订单 → 发起退款/换货

**号码牌设计规范**
- 二维码格式：`{tenant_id}:{product_id}:{sku_id}:{plate_serial}`
- 一物一码，每个实物单品拥有独立号码牌
- 标记状态：在库 / 已售 / 已退回
- 支持批量生成并导出打印模板（A4 排版，多标签同页）

---

### 5.2 用户端小程序（user-miniapp）

#### 页面结构

```
user-miniapp/
├── pages/
│   ├── home/           # 首页（Banner广告、活动入口、分类快捷入口）
│   ├── category/
│   │   ├── index       # 分类页（童装/女装一级分类 + 二级细分）
│   │   └── filter      # 筛选面板（颜色/尺码/价格/风格）
│   ├── product/
│   │   ├── list        # 商品列表（网格/列表模式切换）
│   │   ├── detail      # 商品详情（多图展示、规格选择、评价）
│   │   └── search      # 商品搜索（热搜词、历史记录）
│   ├── tryon/
│   │   ├── entry       # 试衣入口（看广告解锁）
│   │   ├── upload      # 上传照片 / 选择虚拟模特
│   │   ├── select      # 选择试穿商品
│   │   ├── result      # 试衣效果展示
│   │   └── share       # 效果分享（生成海报）
│   ├── cart/           # 购物车
│   ├── order/
│   │   ├── confirm     # 订单确认（地址选择、优惠券）
│   │   ├── pay         # 支付页面
│   │   ├── list        # 我的订单
│   │   └── detail      # 订单详情（物流追踪）
│   ├── activity/       # 活动专区（承接推送活动）
│   ├── review/
│   │   ├── submit       # 发表评价（评分+图片+文字）
│   │   └── list         # 商品评价列表
│   └── profile/
│       ├── index       # 个人中心
│       ├── address     # 收货地址管理
│       ├── coupon      # 优惠券
│       ├── favorites   # 我的收藏（商品/店铺）
│       ├── history     # 浏览足迹
│       ├── service     # 联系客服 / 售后申请
│       └── tryon-history  # 试衣历史
```

#### 商品展示核心体验

- **首页**：大图 Banner（商家配置） + 活动悬浮窗 + 今日推荐 + 分类入口
- **商品卡片**：主图 + 价格 + 销量 + 试衣标记（支持试衣的商品显示试衣按钮）
- **商品详情**：360° 多图、尺码指南、颜色展示、搭配推荐、用户评价
- **会员体系**：普通会员 / 银卡 / 金卡（按消费累计升级），享受不同等级折扣
- **评价体系**：订单完成后可评价（评分 + 图片 + 文字），支持追评；评价支持点赞/回复
- **客服售后**：在线客服（微信客服组件）、售后申请（退货退款/仅退款/换货）、售后进度查询

---

### 5.3 在线试衣功能（重点）

#### 业务流程

```
用户进入试衣页
       │
       ▼
检查试衣次数
  ├── 有剩余次数 ───────────► 直接进入试衣
  └── 次数为0
           │
           ▼
       看广告（15秒激励视频广告）
           │
           ▼
       广告播放完成
           │
           ▼
       解锁1次试衣机会
           │
           ▼
进入试衣流程
  ┌────────────────────────────────┐
  │  Step 1：选择/上传人物图片      │
  │  - 上传本人照片（半身/全身）    │
  │  - 选择系统预置虚拟模特         │
  └────────────────────────────────┘
           │
           ▼
  ┌────────────────────────────────┐
  │  Step 2：选择试穿商品           │
  │  - 从当前商品/收藏中选           │
  │  - 支持叠穿（上衣+下装）        │
  └────────────────────────────────┘
           │
           ▼
  ┌────────────────────────────────┐
  │  Step 3：调用试衣 AI 接口       │
  │  [暂不实现，预留接口位]         │
  │  - 调用三方 AI 虚拟试衣 API     │
  │  - 参数：人物图、服装图         │
  │  - 返回：合成效果图             │
  └────────────────────────────────┘
           │
           ▼
  ┌────────────────────────────────┐
  │  Step 4：展示试衣结果           │
  │  - 效果图展示（对比滑块）       │
  │  - 直接加入购物车/立即购买      │
  │  - 生成试衣海报（可分享）       │
  └────────────────────────────────┘
```

#### 试衣技术预留

```javascript
// tryon-service.js 接口预留
class TryOnService {
  /**
   * 虚拟试衣 API 调用（暂用 Mock 数据）
   * 正式接入时替换为真实 AI 接口（如：阿里 EasyPhoto、腾讯智影、或海外 Fashn.ai 等）
   */
  async generateTryOn(params) {
    const { personImage, clothImage, clothType } = params;
    
    // TODO: 替换为真实 AI 接口
    // 候选接口：
    //   - 阿里云 EasyPhoto API
    //   - Kolors Virtual Try-On (Replicate)
    //   - Fashn.ai API
    //   - IDM-VTON (自部署)
    
    if (process.env.USE_MOCK === 'true') {
      return this._mockResult(params);
    }
    
    // 真实接口占位
    // const result = await axios.post(process.env.TRYON_API_URL, {
    //   human_image: personImage,
    //   cloth_image: clothImage,
    //   cloth_type: clothType  // 'upper' | 'lower' | 'overall'
    // });
    // return result.data;
  }
  
  _mockResult(params) {
    // 开发阶段返回原图作为 mock 效果
    return {
      success: true,
      result_image: params.clothImage,
      processing_time: 3000
    };
  }
}
```

#### 广告激励积分设计

| 动作 | 获得试衣次数 |
|------|------------|
| 看完 15 秒激励广告 | +1 次 |
| 每日首次分享试衣结果 | +1 次 |
| 邀请好友注册 | +3 次 |
| 购买商品后 | +2 次 |
| 新用户注册 | 赠送 3 次 |

---

## 六、数据库表设计（核心表）

### 分类与供应商

```sql
-- 商品分类表（商家可自定义）
CREATE TABLE category (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  parent_id   BIGINT DEFAULT 0,            -- 0=一级分类
  name        VARCHAR(100) NOT NULL,
  target      VARCHAR(20),                 -- womens/kids/shared（目标人群）
  icon        VARCHAR(500),
  sort_order  INT DEFAULT 0,
  status      TINYINT DEFAULT 1,
  created_at  DATETIME,
  updated_at  DATETIME,
  INDEX idx_tenant (tenant_id)
);

-- 供应商表
CREATE TABLE supplier (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  name        VARCHAR(200) NOT NULL,
  contact_name VARCHAR(50),
  contact_phone VARCHAR(20),
  address     VARCHAR(500),
  remark      TEXT,
  status      TINYINT DEFAULT 1,
  created_at  DATETIME,
  updated_at  DATETIME,
  INDEX idx_tenant (tenant_id)
);

-- 进货批次表
CREATE TABLE purchase_batch (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  supplier_id BIGINT,
  batch_no    VARCHAR(100) UNIQUE NOT NULL,
  total_cost  DECIMAL(12,2),             -- 进货总成本
  remark      VARCHAR(500),
  operator_id BIGINT NOT NULL,
  created_at  DATETIME,
  INDEX idx_tenant (tenant_id)
);

-- 入库明细
CREATE TABLE purchase_item (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  batch_id        BIGINT NOT NULL,
  sku_id          BIGINT NOT NULL,
  product_id      BIGINT NOT NULL,
  quantity        INT NOT NULL,
  unit_cost       DECIMAL(10,2),         -- 进货单价
  INDEX idx_batch (batch_id)
);
```

### 租户与用户

```sql
-- 商家/租户表
CREATE TABLE tenant (
  id            VARCHAR(64) PRIMARY KEY,
  name          VARCHAR(200) NOT NULL,
  logo          VARCHAR(500),
  contact_name  VARCHAR(50),          -- 联系人姓名
  contact_phone VARCHAR(20),          -- 联系人手机号
  license_image VARCHAR(500),         -- 营业执照图片URL
  id_card_image VARCHAR(500),         -- 身份证图片URL
  description   VARCHAR(1000),        -- 店铺简介
  status        TINYINT DEFAULT 0,    -- 0待审核 1正常 2禁用 3到期冻结 4已注销
  plan          VARCHAR(20) DEFAULT 'trial',  -- trial/free/standard/premium
  trial_start   DATETIME,             -- 试用开始时间
  trial_end     DATETIME,             -- 试用结束时间
  audit_remark  VARCHAR(500),         -- 审核备注（驳回原因）
  audited_at    DATETIME,
  created_at    DATETIME,
  updated_at    DATETIME
);

-- 商家员工（多角色）
CREATE TABLE staff (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  wx_openid   VARCHAR(100),
  name        VARCHAR(50),
  phone       VARCHAR(20),
  role        VARCHAR(20),   -- owner/manager/staff/cashier
  status      TINYINT DEFAULT 1,
  created_at  DATETIME,
  INDEX idx_tenant (tenant_id)
);

-- C端用户
CREATE TABLE user (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  wx_openid   VARCHAR(100) UNIQUE,
  wx_unionid  VARCHAR(100),
  nickname    VARCHAR(50),
  avatar      VARCHAR(500),
  gender      TINYINT,
  phone       VARCHAR(20),
  membership  VARCHAR(20) DEFAULT 'normal', -- normal/silver/gold/platinum
  total_spent DECIMAL(12,2) DEFAULT 0,      -- 累计消费（用于会员升级）
  tryon_credits INT DEFAULT 3,
  created_at  DATETIME,
  updated_at  DATETIME
);
```

### 商品与库存

```sql
-- 商品表
CREATE TABLE product (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  category_id BIGINT,                    -- 关联分类表
  name        VARCHAR(200),
  description TEXT,
  cover_image VARCHAR(500),
  images      JSON,                      -- 多图
  price       DECIMAL(10,2),
  original_price DECIMAL(10,2),
  cost_price  DECIMAL(10,2) DEFAULT 0,   -- 进货均价（进销存核算用）
  status      TINYINT DEFAULT 0,         -- 0下架 1上架
  tryon_enabled TINYINT DEFAULT 0,       -- 是否支持试衣
  cloth_image VARCHAR(500),              -- 试衣用服装平铺图
  sort_order  INT DEFAULT 0,
  created_at  DATETIME,
  updated_at  DATETIME,
  INDEX idx_tenant_status (tenant_id, status),
  INDEX idx_category (category_id)
);

-- SKU表（规格：颜色×尺码）
CREATE TABLE product_sku (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id  BIGINT NOT NULL,
  tenant_id   VARCHAR(64) NOT NULL,
  color       VARCHAR(50),
  size        VARCHAR(20),
  price       DECIMAL(10,2),
  stock       INT DEFAULT 0,
  sku_code    VARCHAR(100),          -- 商家自定义SKU编码
  barcode     VARCHAR(100),          -- 标准条形码（供应商/厂商条码）
  INDEX idx_product (product_id)
);

-- 库存流水
CREATE TABLE inventory_log (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  sku_id      BIGINT NOT NULL,
  type        VARCHAR(20),   -- in/out/adjust/purchase/pos_order/user_order/refund/check
  quantity    INT,
  before_qty  INT,
  after_qty   INT,
  ref_type    VARCHAR(30),   -- purchase_batch/pos_order/user_order/inventory_check
  ref_id      BIGINT,        -- 关联的来源单据ID
  remark      VARCHAR(200),
  operator_id BIGINT,
  created_at  DATETIME,
  INDEX idx_tenant_sku (tenant_id, sku_id),
  INDEX idx_ref (ref_type, ref_id)
);
```

### 广告与活动

```sql
-- 广告位
CREATE TABLE advertisement (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  title       VARCHAR(200),
  type        VARCHAR(30),       -- banner/popup/category_banner
  image_url   VARCHAR(500),
  video_url   VARCHAR(500),
  link_type   VARCHAR(20),       -- product/activity/url
  link_value  VARCHAR(500),
  position    VARCHAR(50),       -- home_top/home_mid/category
  start_time  DATETIME,
  end_time    DATETIME,
  status      TINYINT DEFAULT 0,
  sort_order  INT DEFAULT 0,
  created_at  DATETIME,
  INDEX idx_tenant_status (tenant_id, status)
);

-- 活动
CREATE TABLE activity (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  name        VARCHAR(200),
  type        VARCHAR(30),       -- discount/full_reduce/gift
  config      JSON,              -- 活动配置（折扣比例/满减规则等）
  banner_image VARCHAR(500),
  start_time  DATETIME,
  end_time    DATETIME,
  status      TINYINT DEFAULT 0,
  push_status TINYINT DEFAULT 0, -- 是否已推送
  push_time   DATETIME,
  created_at  DATETIME,
  INDEX idx_tenant (tenant_id)
);
```

### 号码牌与 POS 收银

```sql
-- 号码牌表（一物一码）
CREATE TABLE number_plate (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id       VARCHAR(64) NOT NULL,
  plate_code      VARCHAR(200) UNIQUE NOT NULL COMMENT '唯一编号',
  qrcode_url      VARCHAR(500),          -- 二维码图片地址（COS 预渲染）
  product_id      BIGINT NOT NULL,
  sku_id          BIGINT NOT NULL,
  sku_color       VARCHAR(50),
  sku_size        VARCHAR(20),
  status          TINYINT DEFAULT 0,     -- 0在库 1已售 2已退回 3作废
  batch_no        VARCHAR(100),          -- 打印批次号
  print_status    TINYINT DEFAULT 0,     -- 0未打印 1已打印
  sold_at         DATETIME,
  created_at      DATETIME,
  INDEX idx_tenant_sku (tenant_id, sku_id),
  INDEX idx_plate_code (plate_code),
  INDEX idx_batch (tenant_id, batch_no)
);

-- 收银订单（线下 POS 订单，区别于线上 C 端订单）
CREATE TABLE pos_order (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id       VARCHAR(64) NOT NULL,
  order_no        VARCHAR(32) UNIQUE NOT NULL COMMENT '收银单号（POS+时间戳生成）',
  total_amount    DECIMAL(10,2),         -- 原价总金额
  discount_amount DECIMAL(10,2) DEFAULT 0, -- 优惠金额
  final_amount    DECIMAL(10,2),         -- 实付金额
  pay_method      VARCHAR(20),           -- cash/wechat/alipay/card
  pay_status      TINYINT DEFAULT 0,     -- 0待付 1已付 2已退款
  operator_id     BIGINT NOT NULL,       -- 收银员
  activity_id     BIGINT,                -- 关联活动（若有）
  remark          VARCHAR(200),
  receipt_url     VARCHAR(500),          -- 电子小票图片/PDF
  created_at      DATETIME,
  INDEX idx_tenant (tenant_id),
  INDEX idx_operator (operator_id)
);

-- 收银订单明细
CREATE TABLE pos_order_item (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  pos_order_id    BIGINT NOT NULL,
  plate_id        BIGINT NOT NULL,       -- 关联扫到的号码牌
  product_id      BIGINT NOT NULL,
  sku_id          BIGINT NOT NULL,
  product_name    VARCHAR(200),
  sku_color       VARCHAR(50),
  sku_size        VARCHAR(20),
  unit_price      DECIMAL(10,2),
  quantity        INT DEFAULT 1,
  INDEX idx_order (pos_order_id)
);
```

### C 端订单与电商核心表

```sql
-- C端购物车
CREATE TABLE cart (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id     BIGINT NOT NULL,
  product_id  BIGINT NOT NULL,
  sku_id      BIGINT NOT NULL,
  quantity    INT DEFAULT 1,
  selected    TINYINT DEFAULT 1,         -- 是否勾选（结算时只取勾选的）
  created_at  DATETIME,
  updated_at  DATETIME,
  INDEX idx_user (user_id)
);

-- 收货地址
CREATE TABLE address (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id     BIGINT NOT NULL,
  name        VARCHAR(50) NOT NULL,
  phone       VARCHAR(20) NOT NULL,
  province    VARCHAR(50),
  city        VARCHAR(50),
  district    VARCHAR(50),
  detail      VARCHAR(300),
  is_default  TINYINT DEFAULT 0,
  created_at  DATETIME,
  updated_at  DATETIME,
  INDEX idx_user (user_id)
);

-- C端线上订单（区别于 POS 收银订单）
CREATE TABLE user_order (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_no        VARCHAR(32) UNIQUE NOT NULL,
  user_id         BIGINT NOT NULL,
  tenant_id       VARCHAR(64) NOT NULL,
  total_amount    DECIMAL(10,2),
  discount_amount DECIMAL(10,2) DEFAULT 0,
  freight         DECIMAL(10,2) DEFAULT 0,
  final_amount    DECIMAL(10,2),
  status          VARCHAR(20) DEFAULT 'pending',   
                  -- pending/unpaid/paid/shipped/received/finished/refunding/refunded/closed
  pay_method      VARCHAR(20),           -- wechat/wx_miniapp
  pay_time        DATETIME,
  ship_time       DATETIME,
  receive_time    DATETIME,
  address_snapshot JSON,                 -- 下单时地址快照
  remark          VARCHAR(500),
  coupon_id       BIGINT,                -- 使用的优惠券
  activity_id     BIGINT,                -- 参与的活动
  created_at      DATETIME,
  updated_at      DATETIME,
  INDEX idx_user (user_id),
  INDEX idx_tenant (tenant_id),
  INDEX idx_status (status)
);

-- 订单明细
CREATE TABLE order_item (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id        BIGINT NOT NULL,
  product_id      BIGINT NOT NULL,
  sku_id          BIGINT NOT NULL,
  product_name    VARCHAR(200),
  product_image   VARCHAR(500),
  sku_color       VARCHAR(50),
  sku_size        VARCHAR(20),
  unit_price      DECIMAL(10,2),
  quantity        INT DEFAULT 1,
  INDEX idx_order (order_id)
);

-- 物流表
CREATE TABLE shipment (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id        BIGINT NOT NULL,
  express_company VARCHAR(50),
  express_no      VARCHAR(100),
  tracking_data   JSON,                  -- 物流轨迹（缓存）
  created_at      DATETIME,
  updated_at      DATETIME,
  INDEX idx_order (order_id)
);
```

### 评价、收藏、浏览历史

```sql
-- 商品评价
CREATE TABLE review (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id     BIGINT NOT NULL,
  product_id  BIGINT NOT NULL,
  order_id    BIGINT,
  rating      TINYINT NOT NULL,        -- 1-5星
  content     TEXT,
  images      JSON,                    -- 晒图
  is_anonymous TINYINT DEFAULT 0,
  is_recommend TINYINT DEFAULT 1,      -- 是否推荐
  reply       VARCHAR(1000),           -- 商家回复
  reply_at    DATETIME,
  status      TINYINT DEFAULT 1,       -- 1正常 0隐藏
  created_at  DATETIME,
  INDEX idx_product (product_id),
  INDEX idx_user (user_id)
);

-- 商品收藏
CREATE TABLE favorite (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id     BIGINT NOT NULL,
  product_id  BIGINT NOT NULL,
  created_at  DATETIME,
  UNIQUE KEY uk_user_product (user_id, product_id),
  INDEX idx_user (user_id)
);

-- 浏览历史
CREATE TABLE browse_history (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id     BIGINT NOT NULL,
  product_id  BIGINT NOT NULL,
  viewed_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_time (user_id, viewed_at)
);
```

### 优惠券与试衣记录

```sql
-- 优惠券
CREATE TABLE coupon (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id   VARCHAR(64) NOT NULL,
  name        VARCHAR(200),
  type        VARCHAR(20),          -- discount/full_reduce/cash
  config      JSON,                 -- {discount:0.8} | {full:200,reduce:30} | {cash:50}
  total_qty   INT DEFAULT 0,        -- 发放总量
  used_qty    INT DEFAULT 0,
  min_amount  DECIMAL(10,2),        -- 最低消费门槛
  start_time  DATETIME,
  end_time    DATETIME,
  status      TINYINT DEFAULT 1,
  created_at  DATETIME,
  INDEX idx_tenant (tenant_id)
);

-- 用户优惠券（领取记录）
CREATE TABLE user_coupon (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id     BIGINT NOT NULL,
  coupon_id   BIGINT NOT NULL,
  status      VARCHAR(20) DEFAULT 'available',  -- available/used/expired
  used_order_id BIGINT,
  used_at     DATETIME,
  created_at  DATETIME,
  INDEX idx_user_status (user_id, status)
);

-- 试衣历史
CREATE TABLE tryon_history (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id     BIGINT NOT NULL,
  product_id  BIGINT,
  person_image VARCHAR(500),         -- 用户上传的人物图
  cloth_image  VARCHAR(500),         -- 试穿的服装图
  result_image VARCHAR(500),         -- AI合成效果图
  cloth_type   VARCHAR(20),          -- upper/lower/overall
  source       VARCHAR(20),          -- mock/ai_real
  cost_credit  INT DEFAULT 1,        -- 消耗试衣次数
  created_at   DATETIME,
  INDEX idx_user (user_id)
);

-- 广告观看记录（用于广告收益统计）
CREATE TABLE ad_watch_log (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id     BIGINT NOT NULL,
  ad_type     VARCHAR(30),          -- reward_video/interstitial
  ad_unit_id  VARCHAR(100),
  reward      VARCHAR(50),          -- tryon_credit/coupon
  watch_duration INT,               -- 观看时长（秒）
  completed   TINYINT DEFAULT 0,
  created_at  DATETIME,
  INDEX idx_user (user_id),
  INDEX idx_date (created_at)
);
```

---

## 七、库存并发控制方案

POS 线下收银和 C 端线上订单可能同时扣减同一 SKU 库存，必须防止超卖。

### 方案：Redis 分布式锁 + 乐观锁双保险

```
扣库存流程（库存服务）：
  1. 获取 Redis 分布式锁（key = "stock:{tenant_id}:{sku_id}"，超时 3 秒）
  2. 读取 MySQL 当前库存
  3. 校验库存 ≥ 扣减数量
  4. 执行 UPDATE product_sku SET stock = stock - ? WHERE id = ? AND stock >= ?
     如果 affected_rows = 0 → 库存不足，抛出超卖异常
  5. 写入 inventory_log 流水
  6. 释放 Redis 锁
  7. 返回扣减成功
```

### 库存变化来源

| 来源 | 类型 | 触发动作 |
|------|------|----------|
| 商家入库 | +库存 | 系统库存增加，自动生成对应号码牌 |
| POS 收银 | -库存 | 线下卖出，自动扣库存 + 号码牌标记"已售" |
| C 端下单 | -库存（预扣） | 下单时预扣、支付超时 15 分钟自动释放 |
| C 端退款 | +库存 | 退款后恢复库存 |
| 商家出库 | -库存 | 手动调拨/退货给供应商 |
| 库存盘点 | ±差异 | 盘点后校正差异 |

### C 端下单超时释放机制

C 端下单时预扣库存，若用户 15 分钟内未支付，库存需自动释放回池。

```
方案：定时任务扫描 + Redis 过期回调（双重保障）

1. 下单成功 → 预扣库存 → 写入 pending_order 记录到 Redis
   key = "pending_order:{order_id}"，value = {sku_id, quantity, expire_at}，TTL = 15min

2. 支付成功 → 删除 Redis key → 库存正式确认（不恢复）

3. 超时自动释放（二选一触发）：
   a) 定时任务：每 60 秒扫描 user_order 表 status='pending' 且 created_at < NOW()-15min
      逐个回滚库存 + 关闭订单
   b) Redis keyspace 通知：监听 key 过期事件 → 触发库存回滚

4. 用户主动取消 → 立即释放库存 + 删除 Redis key + 关闭订单
```

> 注意：如果 Redis 到期回调和定时任务同时触发，需做好幂等处理（通过 order_id 查当前状态，已支付/已取消则跳过）。

---

## 七点五、消息通知基础设施

### 通知类型与通道

| 通知类型 | 通道 | 触发场景 |
|----------|------|----------|
| 订单状态变更 | 微信订阅消息 | 支付成功、已发货、已签收 |
| 活动推送 | 微信订阅消息 | 商家创建活动并推送 |
| 库存预警 | 微信订阅消息（商家端） | SKU 库存低于阈值 |
| 试用到期提醒 | 微信订阅消息（商家端） | 到期前 7/3/1 天 |
| 审核结果通知 | 微信订阅消息（商家端） | 入驻审核通过/驳回 |
| 售后进度 | 微信订阅消息 | 退款处理中/已完成 |

### 推送流程

```
商家/系统触发推送
  │
  ▼
消息服务（message-service）
  ├── 查询目标用户列表（全量/筛选）
  ├── 按微信订阅消息模板组装内容
  ├── 调用 wx.subscribeMessage.send API（分批，每批 ≤ 1000 条）
  └── 记录推送日志（成功数/失败数/失败原因）
```

**关键约束：**
- 微信订阅消息需用户主动授权（每次弹窗授权），非长期订阅
- 订阅消息有每日推送限额，需做频率控制 + 排队
- 失败自动重试 2 次，间隔 30 秒
- 推送日志保留 30 天，方便排查

---

## 八、API 接口设计（核心接口）

### 商家端接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/merchant/auth/login` | POST | 商家微信授权登录 |
| `/merchant/products` | GET | 商品列表（分页/筛选） |
| `/merchant/products` | POST | 新建商品 |
| `/merchant/products/:id` | PUT | 编辑商品 |
| `/merchant/products/:id/status` | PATCH | 上/下架 |
| `/merchant/products/batch-status` | PATCH | 批量上/下架 |
| `/merchant/inventory/in` | POST | 入库登记 |
| `/merchant/inventory/out` | POST | 出库登记 |
| `/merchant/inventory/logs` | GET | 库存流水 |
| `/merchant/ads` | GET/POST/PUT/DELETE | 广告位 CRUD |
| `/merchant/activities` | GET/POST/PUT | 活动管理 |
| `/merchant/activities/:id/push` | POST | 推送活动消息 |
| `/merchant/orders` | GET | 线上订单列表（区分来源） |
| `/merchant/orders/:id/ship` | POST | 确认发货（填写物流单号） |
| `/merchant/orders/:id/review/reply` | POST | 回复商品评价 |
| `/merchant/suppliers` | GET/POST/PUT | 供应商管理 |
| `/merchant/categories` | GET/POST/PUT/DELETE | 分类管理（自定义） |
| `/merchant/coupons` | GET/POST/PUT | 优惠券管理（创建/发放） |
| `/merchant/dashboard` | GET | 数据看板（销售额/利润率/库存预警/热销商品排行） |
| `/merchant/inventory/check/submit` | POST | 提交盘点结果（差异对比） |
| `/merchant/inventory/check/logs` | GET | 盘点记录 |
| `/merchant/plates/generate` | POST | 批量生成号码牌（指定 SKU + 数量） |
| `/merchant/plates/batch` | GET | 查询号码牌批次 |
| `/merchant/plates/:code` | GET | 扫码查询号码牌详情 |
| `/merchant/plates/batch/print` | POST | 生成打印模板文件（A4 PDF/图片） |
| `/merchant/pos/scan` | POST | 扫码录入（加入收银购物车） |
| `/merchant/pos/cart` | GET | 查看当前收银购物车 |
| `/merchant/pos/cart/:itemId` | DELETE | 从购物车移除商品 |
| `/merchant/pos/cart/checkout` | POST | 收银结算（创建 POS 订单并扣库存） |
| `/merchant/pos/orders` | GET | 收银订单列表 |
| `/merchant/pos/orders/:id/refund` | POST | 收银退款（逆向流程） |
| `/merchant/pos/orders/:id/receipt` | GET | 获取电子小票 |
| `/merchant/reports/sales` | GET | 销售报表（按日/周/月汇总，含毛利率） |
| `/merchant/reports/inventory` | GET | 库存报表（库存周转率、滞销预警） |

### 用户端接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/user/auth/login` | POST | 用户微信授权登录 |
| `/user/home` | GET | 首页数据（Banner/推荐商品） |
| `/user/products` | GET | 商品列表（含分类/筛选） |
| `/user/products/:id` | GET | 商品详情 |
| `/user/cart` | GET/POST/PUT/DELETE | 购物车操作 |
| `/user/addresses` | GET/POST/PUT/DELETE | 收货地址管理 |
| `/user/coupons` | GET | 我的优惠券列表 |
| `/user/coupons/receive` | POST | 领取优惠券 |
| `/user/favorites` | GET/POST/DELETE | 商品收藏 |
| `/user/browse-history` | GET | 浏览历史（并支持清空） |
| `/user/reviews` | POST | 发表评价（评分+图片+文字） |
| `/user/reviews/:productId` | GET | 商品评价列表 |
| `/user/orders` | GET/POST | 订单列表 / 创建订单 |
| `/user/orders/:id/pay` | POST | 发起支付（微信支付） |
| `/user/orders/:id/cancel` | POST | 取消订单 |
| `/user/orders/:id/receive` | POST | 确认收货 |
| `/user/orders/:id/refund` | POST | 申请售后（退货/退款） |
| `/user/orders/:id/logistics` | GET | 查询物流轨迹 |
| `/user/categories` | GET | 获取分类树（关联商家租户） |
| `/user/tryon/credits` | GET | 查询试衣次数 |
| `/user/tryon/ad-reward` | POST | 看广告获取试衣次数 |
| `/user/tryon/generate` | POST | 发起试衣（预留 AI 接口） |
| `/user/tryon/history` | GET | 试衣历史 |
| `/user/products/:id/related` | GET | 相关推荐/搭配推荐 |
| `/user/checkout/preview` | POST | 结算预览（计算优惠、运费、实付金额） |

### 平台管理后台接口（Admin Web）

| 接口 | 方法 | 说明 |
|------|------|------|
| `/admin/auth/login` | POST | 管理员账号密码登录 |
| `/admin/tenants` | GET | 商家列表（按状态筛选、搜索） |
| `/admin/tenants/:id` | GET | 商家入驻详情（含执照/身份证图片） |
| `/admin/tenants/:id/audit` | POST | 审核通过（分配 tenant_id，开通试用） |
| `/admin/tenants/:id/reject` | POST | 驳回（填写驳回原因） |
| `/admin/tenants/:id/status` | PATCH | 修改商家状态（禁用/解禁/冻结） |
| `/admin/tenants/:id/plan` | PATCH | 修改套餐（trial→standard/premium） |
| `/admin/dashboard` | GET | 平台总数据（商家数/GMV/活跃用户） |
| `/admin/announcements` | GET/POST/PUT/DELETE | 平台公告管理 |

---

## 九、技术栈选型

### 前端（两个小程序）

| 技术 | 选型 | 说明 |
|------|------|------|
| 框架 | Taro 4.x | 支持多端（微信/支付宝），React 语法 |
| UI 组件库 | NutUI-React | 京东出品，移动端友好 |
| 状态管理 | Zustand | 轻量，比 Redux 简洁 |
| 扫码 | wx.scanCode 原生能力 | 条形码/二维码识别 |
| 蓝牙打印 | wx.writeBLECharacteristicValue | 小票打印机（商家端） |
| 网络请求 | Taro.request 封装 | 统一拦截器、Token 刷新 |
| 样式 | Tailwind CSS (mini) | 原子化 CSS，快速开发 |

### 平台管理后台（Admin Web）

| 技术 | 选型 | 说明 |
|------|------|------|
| 框架 | React 18 + Vite | 现代 Web 应用框架 |
| UI 组件库 | Ant Design 5 | 后台管理类组件丰富 |
| 状态管理 | Zustand | 与小程序端统一 |
| 路由 | React Router 6 | SPA 路由 |
| 图表 | ECharts / AntV | 数据大屏可视化 |
| 网络请求 | Axios 封装 | 统一拦截器、Token 管理 |

### 后端

| 技术 | 选型 | 说明 |
|------|------|------|
| 框架 | Node.js + Koa2 | 或 NestJS（更规范） |
| 数据库 | MySQL 8.0 | 主数据存储 |
| 缓存 | Redis 7 | 会话/热点数据/限流 |
| ORM | Sequelize / Prisma | 多租户查询封装 |
| 文件存储 | 腾讯云 COS | 商品图片、广告素材 |
| 推送 | 微信订阅消息 API | 活动推送 |
| 支付 | 微信支付 v3 API | 下单/退款 |
| 物流 | 快递100 / 菜鸟物流 | 物流轨迹查询 |
| API 文档 | Swagger / OpenAPI | 接口文档自动生成 |
| 监控 | Sentry + PM2 | 错误追踪 + 进程守护 |
| CI/CD | GitHub Actions | 自动构建/部署 |

---

## 十、开发阶段规划

### Phase 0 — 项目基建（预计 2 周，可与 Phase 1 部分并行）

**目标：** 搭好脚手架，建好 CI/CD，数据库初始化

| 周次 | 内容 |
|------|------|
| W0 | 项目脚手架搭建（3 个前端项目 + 后端项目）、ESLint/Prettier 配置、Git 仓库 |
| W0 | 数据库建表（完整执行第六章所有表）、初始种子数据 |
| W0-W1 | CI/CD 流水线（GitHub Actions 自动构建/部署）、开发/测试/生产环境配置 |

### Phase 1 — MVP（预计 8 周）

**目标：** 跑通核心购物闭环 + 商家基础管理 + 平台审核

| 周次 | 商家端 | 用户端 | 平台管理后台 | 后端 |
|------|--------|--------|-------------|------|
| W1-W2 | 商家登录、商品列表/上下架、分类管理 | 首页、商品列表、分类浏览 | 管理员登录、商家列表 | 租户体系、商品 API、分类 API |
| W3-W4 | 商品编辑、SKU 管理、供应商管理、号码牌生成与打印 | 商品详情、购物车、收货地址 | 商家入驻审核（查看资料→通过/驳回） | SKU/库存 API、号码牌 API、地址 API |
| W5-W6 | 库存管理（入库关联供应商、出库）、扫号码牌收银 | 订单创建、微信支付、优惠券领取 | 租户状态管理（禁用/解禁） | 订单/POS/支付 API、优惠券 API |
| W7-W8 | 订单管理（发货）、收银记录、数据看板、库存盘点 | 订单列表/物流追踪、个人中心、确认收货/评价 | 商家套餐管理 | 物流 API、评价 API、联调测试 + Bug 修复 |

### Phase 2 — 运营功能（预计 4 周）

| 周次 | 内容 |
|------|------|
| W9-W10 | 广告位管理（商家端发布）、首页 Banner 展示、广告点击数据统计 |
| W11-W12 | 活动管理、微信订阅消息推送、活动专区页、销售报表（按日/周/月） |
| 穿插 | 收藏功能、浏览历史、售后管理（退货退款流程）、平台公告 |

### Phase 3 — 试衣功能（预计 4 周）

| 周次 | 内容 |
|------|------|
| W13-W14 | 试衣流程主框架（看广告→选商品→调用→展示），照片上传，Mock AI 数据 |
| W15-W16 | 试衣效果分享海报、会员体系（消费累计升级）、平台数据大屏（Admin Dashboard） |

### Phase 4 — 稳定与上线（预计 2 周）

| 周次 | 内容 |
|------|------|
| W17 | 全链路回归测试、性能压测、安全审计（多租户数据隔离验证） |
| W18 | 小程序提审（两端同时）、上线准备（域名/SSL/监控告警）、灰度发布 |

---

## 十一、风险与注意事项

| 风险 | 等级 | 应对措施 |
|------|------|----------|
| 微信小程序审核（试衣功能涉及人像） | 高 | 提前阅读审核规范，合规说明；首版可不上传真人照片，使用预置模特 |
| 用户照片隐私合规（《个人信息保护法》） | 高 | 上传时用户主动勾选同意协议；照片仅用于试衣生成不另作他用；支持随时删除 |
| 三方 AI 试衣接口稳定性 | 中 | Mock 先行，正式接入时做超时/降级处理（3 秒超时，失败提示"暂不可用"） |
| 多租户数据泄露 | 高 | 所有查询必须过 tenant_id 过滤；接口层统一中间件注入；定期安全审计 |
| 库存并发超卖 | 高 | Redis 分布式锁 + MySQL 乐观锁双保险（见第七章） |
| 微信支付风控 | 中 | 按微信官方合规要求接入，先走沙箱测试 |
| 蓝牙打印兼容性 | 中 | 主流打印机品牌优先适配（佳博/芯烨）；提供备选电子小票方案 |
| 号码牌被复制/伪造 | 低 | 二维码含校验位；POS 扫码后需确认选择 SKU 才可结算；异常行为告警 |
| 微信审核周期不可控 | 中 | 预留 2 周审核缓冲期；功能开关（灰度发布），非核心功能可审核后开启 |
| 商品图片存储成本 | 低 | COS + CDN + 图片压缩；商家端限制单图 ≤ 2MB；自动压缩为 WebP |
| 高并发下的系统性能 | 中 | API 网关层限流；热点数据 Redis 缓存；MySQL 读写分离（视规模扩展） |
| 支付对账不一致 | 中 | 每日自动对账任务：比对微信支付流水与系统订单；差异自动告警；人工确认后平账 |
| 定时任务可靠性（库存超时释放） | 中 | 双保险方案（定时任务 + Redis 过期回调）；任务执行日志记录 + 失败重试 3 次 |
| 小程序包体积超限 | 低 | Taro 分包加载；图片资源 CDN 外链；主包控制在 1.5MB 以内；非首屏页面放入分包 |
| 商家入驻资料造假 | 低 | 营业执照 OCR 校验；人工复核机制；异常商家标记与风控规则 |

---

## 十二、项目目录结构

```
Clothes/
├── merchant-miniapp/        # 商家端小程序（Taro）
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/        # API 请求
│   │   ├── store/           # 状态管理
│   │   └── utils/
│   └── package.json
│
├── user-miniapp/            # 用户端小程序（Taro）
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   ├── store/
│   │   └── utils/
│   └── package.json
│
├── admin-web/               # 平台管理后台（React/Vue）
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   └── store/
│   └── package.json
│
├── server/                  # 后端服务（待创建）
│   ├── src/
│   │   ├── modules/
│   │   │   ├── tenant/
│   │   │   ├── product/
│   │   │   ├── inventory/
│   │   │   ├── order/
│   │   │   ├── ad/
│   │   │   ├── activity/
│   │   │   ├── tryon/
│   │   │   ├── pos/            # 扫号码牌收银
│   │   │   ├── supplier/       # 供应商管理
│   │   │   ├── category/       # 分类管理
│   │   │   ├── review/         # 评价管理
│   │   │   ├── coupon/         # 优惠券
│   │   ├── middleware/
│   │   │   └── tenant.middleware.js  # 多租户注入
│   │   └── common/
│   └── package.json
│
└── docs/
    ├── PROJECT_PLAN.md      # 本文档
    ├── API.md               # 接口文档
    └── DATABASE.md          # 数据库设计
```

---

*文档持续更新中，如有需求变更请同步修订本文档。*
