#!/usr/bin/env node
/**
 * Prisma schema 双引擎管理
 *
 * 背景：云端（CloudBase 云托管）用 PostgreSQL，本地开发仍用 SQLite。
 * Prisma 的 datasource provider 不支持用环境变量切换，所以维护两份 schema：
 *   - prisma/schema.prisma          → PostgreSQL（唯一真相源，改这里）
 *   - prisma/schema.sqlite.prisma   → 本地开发（由本脚本从上面生成）
 *
 * 用法：
 *   node scripts/prisma-db.js gen      # 重新生成 sqlite 变体并校验
 *   node scripts/prisma-db.js check    # 只校验是否漂移
 *
 * 注意：sqlite 变体只允许与主 schema 相差 datasource 的 provider 一行。
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PRISMA_DIR = path.resolve(__dirname, '..', 'prisma');
const MAIN = path.join(PRISMA_DIR, 'schema.prisma');
const SQLITE = path.join(PRISMA_DIR, 'schema.sqlite.prisma');

const PROVIDER_RE = /provider\s*=\s*"(postgresql|sqlite|mysql)"/;

/** 由主 schema 生成 sqlite 变体 */
function generate() {
  const src = fs.readFileSync(MAIN, 'utf8');
  if (!PROVIDER_RE.test(src)) {
    console.error('❌ 主 schema 里找不到 datasource provider');
    process.exit(1);
  }
  const out = src.replace(PROVIDER_RE, 'provider = "sqlite"');
  const header =
    '// ⚠️ 本文件由 scripts/prisma-db.js 从 prisma/schema.prisma 自动生成，请勿手改。\n' +
    '// 用途：本地开发用 SQLite（零外部依赖）。云端请用 prisma/schema.prisma（PostgreSQL）。\n' +
    '// 改 schema 请改主文件后运行：npm run prisma:sqlite\n\n';
  fs.writeFileSync(SQLITE, header + out, 'utf8');
}

/** 校验：两份文件除 provider 外必须完全一致 */
function check() {
  if (!fs.existsSync(SQLITE)) {
    console.error('❌ schema.sqlite.prisma 不存在，请运行：npm run prisma:sqlite');
    process.exit(1);
  }
  const strip = (f) =>
    fs
      .readFileSync(f, 'utf8')
      .replace(/^\/\/.*$/gm, '')
      .replace(PROVIDER_RE, 'provider = "X"')
      .replace(/\s+/g, ' ')
      .trim();

  if (strip(MAIN) !== strip(SQLITE)) {
    console.error('❌ schema.sqlite.prisma 与主 schema 已漂移（除 provider 外存在差异）');
    console.error('   请运行：npm run prisma:sqlite');
    process.exit(1);
  }
  console.log('✅ schema.sqlite.prisma 与主 schema 一致（仅 provider 不同）');
}

/** 用 sqlite 变体执行 prisma 命令 */
function run(args) {
  execFileSync('npx', ['prisma', ...args, '--schema', SQLITE], {
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '..'),
  });
}

const cmd = process.argv[2] || 'gen';

if (cmd === 'gen') {
  generate();
  check();
  console.log('✅ 已生成 prisma/schema.sqlite.prisma');
} else if (cmd === 'check') {
  check();
} else if (cmd === 'push') {
  generate();
  check();
  run(['db', 'push']);
} else if (cmd === 'seed') {
  run(['db', 'seed']);
} else if (cmd === 'generate') {
  // 用 sqlite 变体生成客户端（本地开发）。
  // ⚠️ Prisma 客户端是按 provider 编译查询引擎的：本地生成的是 SQLite 引擎，
  //    云端必须用 PG schema 重新生成（npm run prisma:generate:pg）。
  run(['generate']);
} else {
  console.error(`未知命令：${cmd}（可用：gen | check | push | seed | generate）`);
  process.exit(1);
}
