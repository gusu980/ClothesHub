import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ---- 清理旧数据 ----
  await prisma.posOrderItem.deleteMany();
  await prisma.posOrder.deleteMany();
  await prisma.stockLog.deleteMany();
  await prisma.numberPlate.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.userCoupon.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.review.deleteMany();
  await prisma.address.deleteMany();
  await prisma.productSku.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.ad.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.user.deleteMany();
  await prisma.admin.deleteMany();
  await prisma.announcement.deleteMany();

  // ---- 管理员 ----
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.create({
    data: {
      username: 'admin',
      password: adminPassword,
      name: '超级管理员',
      role: 'admin',
    },
  });
  console.log(`✅ Admin created: ${admin.username}`);

  // ---- 租户 ----
  const tenantPassword = await bcrypt.hash('123456', 10);

  const tenant1 = await prisma.tenant.create({
    data: {
      id: 'T001',
      name: '童趣童装',
      contactName: '张伟',
      contactPhone: '13800001111',
      description: '专注0-12岁童装，品质生活从童趣开始',
      status: 1,
      auditStatus: 1,
      auditedAt: new Date('2026-04-01'),
      plan: 'standard',
      trialStart: new Date('2026-04-01'),
      trialEnd: new Date('2026-05-01'),
      password: tenantPassword,
    },
  });

  const tenant2 = await prisma.tenant.create({
    data: {
      id: 'T002',
      name: '优雅女装',
      contactName: '李芳',
      contactPhone: '13800002222',
      description: '轻熟女装品牌，优雅你的每一天',
      status: 1,
      auditStatus: 1,
      auditedAt: new Date('2026-03-15'),
      plan: 'premium',
      trialStart: new Date('2026-03-15'),
      trialEnd: new Date('2026-04-15'),
      password: tenantPassword,
    },
  });

  const tenant3 = await prisma.tenant.create({
    data: {
      id: 'T003',
      name: '宝贝衣橱',
      contactName: '王芳',
      contactPhone: '13800003333',
      description: '高品质婴幼儿服装，爱从衣开始',
      status: 0,
      auditStatus: 0,
      plan: 'trial',
      password: tenantPassword,
    },
  });
  console.log(`✅ Tenants created: ${tenant1.id}, ${tenant2.id}, ${tenant3.id}`);

  // ---- 供应商 ----
  const supplier1 = await prisma.supplier.create({
    data: {
      tenantId: 'T001',
      name: '广州服装批发市场A区',
      contactName: '陈老板',
      contactPhone: '13900001111',
      address: '广州市白云区石井镇服装批发市场A区3楼',
      status: 1,
    },
  });

  const supplier2 = await prisma.supplier.create({
    data: {
      tenantId: 'T001',
      name: '浙江织里童装供应链',
      contactName: '周经理',
      contactPhone: '13900005555',
      address: '湖州市织里镇童装城',
      status: 1,
    },
  });

  const supplier3 = await prisma.supplier.create({
    data: {
      tenantId: 'T002',
      name: '深圳女装供应链',
      contactName: '李经理',
      contactPhone: '13900002222',
      address: '深圳市南山区服装产业园',
      status: 1,
    },
  });
  console.log(`✅ Suppliers created: ${supplier1.id}, ${supplier2.id}, ${supplier3.id}`);

  // ---- 分类 ----
  const cat1_1 = await prisma.category.create({ data: { tenantId: 'T001', name: '童装', icon: '👶', sort: 1, status: 1 } });
  const cat1_2 = await prisma.category.create({ data: { tenantId: 'T001', name: '0-2岁', icon: '🧸', parentId: cat1_1.id, sort: 1, status: 1 } });
  const cat1_3 = await prisma.category.create({ data: { tenantId: 'T001', name: '3-6岁', icon: '🎨', parentId: cat1_1.id, sort: 2, status: 1 } });
  const cat1_4 = await prisma.category.create({ data: { tenantId: 'T001', name: '7-12岁', icon: '🎒', parentId: cat1_1.id, sort: 3, status: 1 } });
  const cat1_5 = await prisma.category.create({ data: { tenantId: 'T001', name: '配饰', icon: '🎀', sort: 2, status: 1 } });

  const cat2_1 = await prisma.category.create({ data: { tenantId: 'T002', name: '女装', icon: '👗', sort: 1, status: 1 } });
  const cat2_2 = await prisma.category.create({ data: { tenantId: 'T002', name: '裙装', icon: '💃', parentId: cat2_1.id, sort: 1, status: 1 } });
  const cat2_3 = await prisma.category.create({ data: { tenantId: 'T002', name: '裤装', icon: '👖', parentId: cat2_1.id, sort: 2, status: 1 } });
  const cat2_4 = await prisma.category.create({ data: { tenantId: 'T002', name: '上装', icon: '👚', parentId: cat2_1.id, sort: 3, status: 1 } });
  const cat2_5 = await prisma.category.create({ data: { tenantId: 'T002', name: '外套', icon: '🧥', parentId: cat2_1.id, sort: 4, status: 1 } });
  console.log('✅ Categories created');

  // ---- 商品 + SKU ----
  // T001 商品
  const prod1 = await prisma.product.create({
    data: {
      tenantId: 'T001', name: '碎花连衣裙', categoryId: cat1_3.id,
      price: 199, originalPrice: 299, costPrice: 85,
      mainImage: '/uploads/product-dress-1.jpg',
      images: ['/uploads/product-dress-1.jpg', '/uploads/product-dress-2.jpg'],
      description: '法式复古碎花连衣裙，纯棉面料，舒适透气', tryonEnabled: 1, status: 1, soldCount: 358,
    },
  });
  const sku1_1 = await prisma.productSku.create({ data: { productId: prod1.id, color: '红色', size: 'S', price: 199, stock: 30, version: 0 } });
  const sku1_2 = await prisma.productSku.create({ data: { productId: prod1.id, color: '红色', size: 'M', price: 199, stock: 45, version: 0 } });
  const sku1_3 = await prisma.productSku.create({ data: { productId: prod1.id, color: '蓝色', size: 'M', price: 199, stock: 25, version: 0 } });

  const prod2 = await prisma.product.create({
    data: {
      tenantId: 'T001', name: '卡通T恤', categoryId: cat1_2.id,
      price: 89, originalPrice: 129, costPrice: 35,
      mainImage: '/uploads/product-tshirt-1.jpg',
      images: ['/uploads/product-tshirt-1.jpg', '/uploads/product-tshirt-2.jpg'],
      description: '纯棉卡通印花T恤，柔软亲肤', tryonEnabled: 1, status: 1, soldCount: 620,
    },
  });
  const sku2_1 = await prisma.productSku.create({ data: { productId: prod2.id, color: '白色', size: '100', price: 89, stock: 80, version: 0 } });
  const sku2_2 = await prisma.productSku.create({ data: { productId: prod2.id, color: '粉色', size: '110', price: 89, stock: 50, version: 0 } });

  const prod3 = await prisma.product.create({
    data: {
      tenantId: 'T001', name: '运动套装', categoryId: cat1_4.id,
      price: 159, originalPrice: 219, costPrice: 65,
      mainImage: '/uploads/product-sport-1.jpg',
      images: ['/uploads/product-sport-1.jpg', '/uploads/product-sport-2.jpg'],
      description: '儿童运动套装，活力四射', tryonEnabled: 0, status: 1, soldCount: 280,
    },
  });
  const sku3_1 = await prisma.productSku.create({ data: { productId: prod3.id, color: '蓝色', size: '130', price: 159, stock: 40, version: 0 } });
  const sku3_2 = await prisma.productSku.create({ data: { productId: prod3.id, color: '红色', size: '140', price: 159, stock: 35, version: 0 } });

  const prod4 = await prisma.product.create({
    data: {
      tenantId: 'T001', name: '毛线背心', categoryId: cat1_5.id,
      price: 69, originalPrice: 99, costPrice: 28,
      mainImage: '/uploads/product-vest-1.jpg',
      images: ['/uploads/product-vest-1.jpg', '/uploads/product-vest-2.jpg'],
      description: '温暖毛线背心，秋冬必备', tryonEnabled: 0, status: 0, soldCount: 45,
    },
  });
  const sku4_1 = await prisma.productSku.create({ data: { productId: prod4.id, color: '米色', size: '110', price: 69, stock: 20, version: 0 } });

  // T002 商品
  const prod5 = await prisma.product.create({
    data: {
      tenantId: 'T002', name: '阔腿牛仔裤', categoryId: cat2_3.id,
      price: 259, originalPrice: 359, costPrice: 110,
      mainImage: '/uploads/product-jeans-1.jpg',
      images: ['/uploads/product-jeans-1.jpg', '/uploads/product-jeans-2.jpg'],
      description: '高腰阔腿牛仔裤，显瘦利器', tryonEnabled: 0, status: 1, soldCount: 210,
    },
  });
  const sku5_1 = await prisma.productSku.create({ data: { productId: prod5.id, color: '深蓝', size: '26', price: 259, stock: 40, version: 0 } });
  const sku5_2 = await prisma.productSku.create({ data: { productId: prod5.id, color: '深蓝', size: '27', price: 259, stock: 35, version: 0 } });

  const prod6 = await prisma.product.create({
    data: {
      tenantId: 'T002', name: '丝绒连衣裙', categoryId: cat2_2.id,
      price: 399, originalPrice: 599, costPrice: 160,
      mainImage: '/uploads/product-velvet-1.jpg',
      images: ['/uploads/product-velvet-1.jpg', '/uploads/product-velvet-2.jpg'],
      description: '丝绒面料连衣裙，优雅大气', tryonEnabled: 1, status: 1, soldCount: 156,
    },
  });
  const sku6_1 = await prisma.productSku.create({ data: { productId: prod6.id, color: '酒红', size: 'S', price: 399, stock: 20, version: 0 } });
  const sku6_2 = await prisma.productSku.create({ data: { productId: prod6.id, color: '酒红', size: 'M', price: 399, stock: 30, version: 0 } });

  const prod7 = await prisma.product.create({
    data: {
      tenantId: 'T002', name: '羊绒大衣', categoryId: cat2_5.id,
      price: 899, originalPrice: 1299, costPrice: 380,
      mainImage: '/uploads/product-coat-1.jpg',
      images: ['/uploads/product-coat-1.jpg', '/uploads/product-coat-2.jpg'],
      description: '100%羊绒大衣，奢华质感', tryonEnabled: 0, status: 1, soldCount: 89,
    },
  });
  const sku7_1 = await prisma.productSku.create({ data: { productId: prod7.id, color: '驼色', size: 'M', price: 899, stock: 15, version: 0 } });
  console.log('✅ Products and SKUs created');

  // ---- 号码牌 ----
  const plate1 = await prisma.numberPlate.create({ data: { tenantId: 'T001', plateCode: 'T001:1:1:001', productId: prod1.id, skuId: sku1_1.id, status: 0 } });
  const plate2 = await prisma.numberPlate.create({ data: { tenantId: 'T001', plateCode: 'T001:1:2:001', productId: prod1.id, skuId: sku1_2.id, status: 0 } });
  const plate3 = await prisma.numberPlate.create({ data: { tenantId: 'T001', plateCode: 'T001:2:4:001', productId: prod2.id, skuId: sku2_1.id, status: 0 } });
  const plate4 = await prisma.numberPlate.create({ data: { tenantId: 'T002', plateCode: 'T002:5:7:001', productId: prod5.id, skuId: sku5_1.id, status: 0 } });
  console.log('✅ Number plates created');

  // ---- 库存流水 ----
  await prisma.stockLog.createMany({
    data: [
      { tenantId: 'T001', productId: prod1.id, skuId: sku1_1.id, type: 'purchase', quantity: 50, remark: '首批入库', supplierId: supplier1.id },
      { tenantId: 'T001', productId: prod1.id, skuId: sku1_2.id, type: 'purchase', quantity: 60, remark: '首批入库', supplierId: supplier1.id },
      { tenantId: 'T001', productId: prod2.id, skuId: sku2_1.id, type: 'purchase', quantity: 100, remark: '首批入库', supplierId: supplier2.id },
      { tenantId: 'T001', productId: prod2.id, skuId: sku2_1.id, type: 'sale', quantity: -20, remark: '用户下单' },
      { tenantId: 'T002', productId: prod5.id, skuId: sku5_1.id, type: 'purchase', quantity: 50, remark: '首批入库', supplierId: supplier3.id },
      { tenantId: 'T002', productId: prod6.id, skuId: sku6_1.id, type: 'purchase', quantity: 30, remark: '首批入库', supplierId: supplier3.id },
    ],
  });
  console.log('✅ Stock logs created');

  // ---- 用户 ----
  const user1Password = await bcrypt.hash('123456', 10);
  const user1 = await prisma.user.create({
    data: {
      phone: '13812341234', password: user1Password, nickname: '张女士',
      avatar: '', membership: 'normal', tryonCredits: 3, tenantId: null,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      phone: '13856785678', password: user1Password, nickname: '李先生',
      avatar: '', membership: 'gold', tryonCredits: 5, tenantId: null,
    },
  });

  const user3 = await prisma.user.create({
    data: {
      phone: '13899999999', password: user1Password, nickname: '王小姐',
      avatar: '', membership: 'normal', tryonCredits: 1, tenantId: null,
    },
  });
  console.log(`✅ Users created: ${user1.id}, ${user2.id}, ${user3.id}`);

  // ---- 地址 ----
  const addr1 = await prisma.address.create({
    data: { userId: user1.id, name: '张女士', phone: '13812341234', province: '广东省', city: '深圳市', district: '南山区', detail: '科技园南路88号', isDefault: 1 },
  });
  const addr2 = await prisma.address.create({
    data: { userId: user1.id, name: '张女士(公司)', phone: '13812341234', province: '广东省', city: '深圳市', district: '福田区', detail: '华强北路168号', isDefault: 0 },
  });
  const addr3 = await prisma.address.create({
    data: { userId: user2.id, name: '李先生', phone: '13856785678', province: '浙江省', city: '杭州市', district: '西湖区', detail: '文三路398号', isDefault: 1 },
  });
  console.log('✅ Addresses created');

  // ---- 优惠券 ----
  const coupon1 = await prisma.coupon.create({
    data: {
      tenantId: 'T001', name: '新人满减券', type: 'fixed', value: 20, minAmount: 100,
      totalCount: 500, usedCount: 0, startTime: new Date('2026-01-01'), endTime: new Date('2026-12-31'), status: 1,
    },
  });
  const coupon2 = await prisma.coupon.create({
    data: {
      tenantId: 'T001', name: '8折优惠券', type: 'percent', value: 0.8, minAmount: 200,
      totalCount: 200, usedCount: 0, startTime: new Date('2026-06-01'), endTime: new Date('2026-06-30'), status: 1,
    },
  });
  const coupon3 = await prisma.coupon.create({
    data: {
      tenantId: 'T002', name: '满300减50', type: 'fixed', value: 50, minAmount: 300,
      totalCount: 300, usedCount: 0, startTime: new Date('2026-03-01'), endTime: new Date('2026-09-30'), status: 1,
    },
  });
  console.log('✅ Coupons created');

  // ---- 用户优惠券 ----
  await prisma.userCoupon.createMany({
    data: [
      { userId: user1.id, couponId: coupon1.id, status: 0 },
      { userId: user1.id, couponId: coupon2.id, status: 0 },
      { userId: user2.id, couponId: coupon3.id, status: 0 },
    ],
  });
  console.log('✅ User coupons created');

  // ---- 购物车 ----
  await prisma.cartItem.createMany({
    data: [
      { userId: user1.id, productId: prod1.id, skuId: sku1_2.id, quantity: 1, checked: 1 },
      { userId: user1.id, productId: prod2.id, skuId: sku2_1.id, quantity: 2, checked: 1 },
    ],
  });
  console.log('✅ Cart items created');

  // ---- 订单 ----
  const order1 = await prisma.order.create({
    data: {
      orderNo: 'ORD20260515000001', tenantId: 'T001', userId: user1.id,
      status: 'paid', totalAmount: 199, discountAmount: 10, finalAmount: 189,
      payMethod: 'wechat', payTime: new Date('2026-05-15T10:30:00'),
      addressSnapshot: { name: '张女士', phone: '13812341234', province: '广东省', city: '深圳市', district: '南山区', detail: '科技园南路88号' },
      couponId: coupon1.id,
      items: {
        create: [{ productId: prod1.id, skuId: sku1_2.id, productName: '碎花连衣裙', skuColor: '红色', skuSize: 'M', unitPrice: 199, quantity: 1 }],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNo: 'ORD20260520000001', tenantId: 'T001', userId: user1.id,
      status: 'shipped', totalAmount: 178, discountAmount: 0, finalAmount: 178,
      payMethod: 'wechat', payTime: new Date('2026-05-20T14:20:00'),
      shipNo: 'SF1234567890', shipCompany: '顺丰速运', shipTime: new Date('2026-05-21T09:00:00'),
      addressSnapshot: { name: '张女士', phone: '13812341234', province: '广东省', city: '深圳市', district: '南山区', detail: '科技园南路88号' },
      items: {
        create: [{ productId: prod2.id, skuId: sku2_1.id, productName: '卡通T恤', skuColor: '白色', skuSize: '100', unitPrice: 89, quantity: 2 }],
      },
    },
  });

  const order3 = await prisma.order.create({
    data: {
      orderNo: 'ORD20260525000001', tenantId: 'T002', userId: user2.id,
      status: 'pending', totalAmount: 259, discountAmount: 0, finalAmount: 259,
      addressSnapshot: { name: '李先生', phone: '13856785678', province: '浙江省', city: '杭州市', district: '西湖区', detail: '文三路398号' },
      items: {
        create: [{ productId: prod5.id, skuId: sku5_1.id, productName: '阔腿牛仔裤', skuColor: '深蓝', skuSize: '26', unitPrice: 259, quantity: 1 }],
      },
    },
  });
  console.log('✅ Orders created');

  // ---- 收藏 ----
  await prisma.favorite.createMany({
    data: [
      { userId: user1.id, productId: prod1.id },
      { userId: user1.id, productId: prod5.id },
      { userId: user2.id, productId: prod6.id },
    ],
  });
  console.log('✅ Favorites created');

  // ---- 评价 ----
  await prisma.review.createMany({
    data: [
      { userId: user1.id, productId: prod1.id, orderId: order1.id, rating: 5, content: '质量很好，女儿很喜欢！', images: [] },
      { userId: user1.id, productId: prod2.id, orderId: order2.id, rating: 4, content: '面料柔软，但稍有点大' },
    ],
  });
  console.log('✅ Reviews created');

  // ---- 员工 ----
  await prisma.staff.createMany({
    data: [
      { tenantId: 'T001', name: '张伟', phone: '13800001111', role: 'owner', status: 1 },
      { tenantId: 'T001', name: '小李', phone: '13800001112', role: 'staff', status: 1 },
      { tenantId: 'T002', name: '李芳', phone: '13800002222', role: 'owner', status: 1 },
    ],
  });
  console.log('✅ Staff created');

  // ---- 公告 ----
  await prisma.announcement.createMany({
    data: [
      { title: '五一期间平台服务调整通知', content: '五一期间审核服务将暂停，请商家提前做好准备。恢复时间：5月6日。', status: 1 },
      { title: '新版商家入驻流程上线', content: '优化入驻审核流程，提升审核效率，新流程预计可缩短50%审核时间。', status: 1 },
    ],
  });
  console.log('✅ Announcements created');

  // ---- 广告 ----
  await prisma.ad.createMany({
    data: [
      { tenantId: 'T001', title: '618年中大促', type: 'banner', position: 'home_top', imageUrl: '/uploads/ad-618.jpg', status: 1, startTime: new Date('2026-06-01'), endTime: new Date('2026-06-18') },
      { tenantId: 'T001', title: '新用户专享', type: 'popup', imageUrl: '/uploads/ad-new.jpg', status: 1, startTime: new Date('2026-05-20'), endTime: new Date('2026-06-20') },
    ],
  });
  console.log('✅ Ads created');

  // ---- 活动 ----
  await prisma.activity.createMany({
    data: [
      { tenantId: 'T001', name: '满200减30', type: 'full_reduce', config: { full: 200, reduce: 30 }, pushStatus: 0, status: 1, startTime: new Date('2026-06-01'), endTime: new Date('2026-06-18') },
      { tenantId: 'T001', name: '新品8折', type: 'discount', config: { discount: 0.8 }, pushStatus: 1, status: 1, startTime: new Date('2026-05-01'), endTime: new Date('2026-05-31') },
    ],
  });
  console.log('✅ Activities created');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
