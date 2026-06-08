/**
 * ClothesHub 开发模式启动器
 * 同时启动后端服务和前端开发服务器
 */
const { spawn } = require('child_process');

const services = [
  { name: 'Server', cmd: 'npx', args: ['-w', 'server', 'npm', 'run', 'dev'], color: '\x1b[32m' },
  { name: 'Admin', cmd: 'npx', args: ['-w', 'admin-web', 'npm', 'run', 'dev'], color: '\x1b[34m' },
];

function startService({ name, cmd, args, color }) {
  const child = spawn(cmd, args, {
    stdio: 'pipe',
    shell: true,
    cwd: process.cwd(),
  });

  child.stdout.on('data', (data) => {
    data.toString().split('\n').filter(Boolean).forEach(line => {
      console.log(`${color}[${name}]\x1b[0m ${line}`);
    });
  });

  child.stderr.on('data', (data) => {
    data.toString().split('\n').filter(Boolean).forEach(line => {
      console.log(`${color}[${name}]\x1b[0m ${line}`);
    });
  });

  child.on('error', (err) => {
    console.error(`${color}[${name}]\x1b[0m 启动失败: ${err.message}`);
  });

  return child;
}

console.log('\x1b[1;35m╔══════════════════════════════════╗\x1b[0m');
console.log('\x1b[1;35m║   ClothesHub 开发模式启动      ║\x1b[0m');
console.log('\x1b[1;35m╚══════════════════════════════════╝\x1b[0m');
console.log('');

services.forEach(startService);

process.on('SIGINT', () => {
  console.log('\n\x1b[33m正在关闭所有服务...\x1b[0m');
  process.exit(0);
});
