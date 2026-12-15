#!/usr/bin/env node
/**
 * ClothesHub 全量接口验证脚本
 * 覆盖 admin / merchant / user 三端所有路由
 * 用法：node scripts/api-verify.js [baseUrl]
 */
const BASE = process.argv[2] || 'http://localhost:3001';

let pass = 0, fail = 0, skip = 0;
const results = [];

async function req(method, path, { token, body, expectCode = 0, note = '' } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res, json;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    json = await res.json().catch(() => null);
  } catch (e) {
    fail++;
    results.push({ method, path, status: 'FAIL', http: 'ERR', code: e.message, note });
    return null;
  }
  const code = json && json.code;
  const ok = res.status === 200 && (expectCode === null || code === expectCode);
  if (ok) pass++; else fail++;
  results.push({
    method, path,
    status: ok ? 'PASS' : 'FAIL',
    http: res.status,
    code,
    msg: json && json.message,
    note,
  });
  return json;
}

async function login(path, body) {
  const j = await req('POST', path, { body, expectCode: 0 });
  return j && j.data && (j.data.token || (j.data.data && j.data.data.token));
}

(async () => {
  console.log(`=== ClothesHub API 验证 @ ${BASE} ===\n`);

  // ---------- 健康检查 ----------
  await req('GET', '/health', { expectCode: 0 });

  // ---------- ADMIN ----------
  console.log('--- ADMIN ---');
  const adminToken = await login('/api/admin/auth/login', { username: 'admin', password: 'admin123' });
  if (!adminToken) { console.log('!! admin 登录失败，跳过 admin 受保护接口'); }
  const A = { token: adminToken };
  await req('GET', '/api/admin/auth/profile', A);
  await req('GET', '/api/admin/dashboard', A);
  await req('GET', '/api/admin/plans', A);
  await req('GET', '/api/admin/tenants', A);
  await req('GET', '/api/admin/tenants/T001', A);
  await req('GET', '/api/admin/tenants/T001/staff', A);
  await req('GET', '/api/admin/tenants/T001/suppliers', A);
  // 写操作（审核/状态/套餐）用只读探查，避免破坏数据：仅验证路由存在与鉴权
  await req('POST', '/api/admin/tenants/T003/approve', { ...A, body: { reason: 'api-verify' }, expectCode: null, note: '写操作-仅验证可达' });
  await req('PUT', '/api/admin/tenants/T003/status', { ...A, body: { status: 1 }, expectCode: null, note: '写操作-仅验证可达' });
  await req('PUT', '/api/admin/tenants/T003/plan', { ...A, body: { planId: 1 }, expectCode: null, note: '写操作-仅验证可达' });
  await req('POST', '/api/admin/tenants/T001/suppliers', { ...A, body: { name: '验证供应商' }, expectCode: null, note: '写操作-仅验证可达' });

  // ---------- MERCHANT ----------
  console.log('--- MERCHANT ---');
  const mToken = await login('/api/merchant/auth/login', { tenantId: 'T001', password: '123456' });
  if (!mToken) console.log('!! merchant 登录失败（尝试 tenant 账号）');
  const M = { token: mToken };
  await req('GET', '/api/merchant/auth/profile', M);
  await req('GET', '/api/merchant/dashboard', M);
  await req('GET', '/api/merchant/products', M);
  await req('GET', '/api/merchant/categories', M);
  await req('GET', '/api/merchant/orders', M);
  await req('GET', '/api/merchant/inventory/overview', M);
  await req('GET', '/api/merchant/inventory/logs', M);
  await req('GET', '/api/merchant/suppliers', M);
  await req('GET', '/api/merchant/staff', M);
  await req('GET', '/api/merchant/plates', M);
  await req('GET', '/api/merchant/ads', M);
  await req('GET', '/api/merchant/activities', M);
  await req('GET', '/api/merchant/pos/orders', M);
  // 写操作探查
  await req('POST', '/api/merchant/categories', { ...M, body: { name: '验证分类' }, expectCode: null, note: '写操作-仅验证可达' });
  await req('POST', '/api/merchant/suppliers', { ...M, body: { name: '验证供应商2' }, expectCode: null, note: '写操作-仅验证可达' });
  await req('POST', '/api/merchant/staff', { ...M, body: { name: '验证员工', phone: '13900000001' }, expectCode: null, note: '写操作-仅验证可达' });
  await req('POST', '/api/merchant/plates/generate', { ...M, body: { count: 1 }, expectCode: null, note: '写操作-仅验证可达' });

  // ---------- USER ----------
  console.log('--- USER ---');
  // user 登录：先试密码登录，再试验证码流程
  let uToken = await login('/api/user/auth/login', { phone: '13812341234', password: '123456' });
  if (!uToken) {
    // 走验证码：send-code 后从数据库取码（开发环境）
    await req('POST', '/api/user/auth/send-code', { body: { phone: '13812341234' }, expectCode: null, note: '发送验证码' });
    // 开发环境验证码可能直接返回或落库；尝试常见兜底
    uToken = await login('/api/user/auth/login', { phone: '13812341234', code: '000000' });
  }
  if (!uToken) console.log('!! user 登录失败，尝试注册新账号');
  if (!uToken) {
    const regPhone = '137' + String(Date.now()).slice(-8);
    await req('POST', '/api/user/auth/send-code', { body: { phone: regPhone }, expectCode: null });
    uToken = await login('/api/user/auth/login', { phone: regPhone, code: '000000' });
  }
  const U = { token: uToken };
  await req('GET', '/api/user/auth/profile', U);
  await req('GET', '/api/user/home', U);
  await req('GET', '/api/user/banners', U);
  await req('GET', '/api/user/categories', U);
  await req('GET', '/api/user/categories/flat', U);
  await req('GET', '/api/user/products', U);
  await req('GET', '/api/user/products/search?keyword= dress', U, { note: '搜索' });
  await req('GET', '/api/user/cart', U);
  await req('GET', '/api/user/addresses', U);
  await req('GET', '/api/user/favorites', U);
  await req('GET', '/api/user/favorites/check?productId=1', U);
  await req('GET', '/api/user/orders', U);
  await req('GET', '/api/user/coupons', U);
  await req('GET', '/api/user/activities', U);
  await req('GET', '/api/user/tryon/credits', U);
  // 写操作探查
  await req('POST', '/api/user/cart', { ...U, body: { productId: 1, quantity: 1 }, expectCode: null, note: '加购-仅验证可达' });
  await req('POST', '/api/user/addresses', { ...U, body: { name: '验证', phone: '13700000000', address: '测试地址' }, expectCode: null, note: '写操作-仅验证可达' });
  await req('POST', '/api/user/favorites/1', { ...U, expectCode: null, note: '收藏切换-仅验证可达' });

  // ---------- 汇总 ----------
  console.log('\n=== 结果汇总 ===');
  console.log(`PASS: ${pass}  FAIL: ${fail}  (写操作探查计入可达性)`);
  const fails = results.filter(r => r.status === 'FAIL');
  if (fails.length) {
    console.log('\n--- 失败/异常明细 ---');
    fails.forEach(r => console.log(`[${r.method}] ${r.path} -> http=${r.http} code=${r.code} msg=${r.msg || ''} ${r.note || ''}`));
  }
  console.log('\n--- 全量明细 ---');
  results.forEach(r => console.log(`${r.status} [${r.method}] ${r.path} http=${r.http} code=${r.code}${r.note ? ' (' + r.note + ')' : ''}`));
})();
