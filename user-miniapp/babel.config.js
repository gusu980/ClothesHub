module.exports = {
  presets: [
    ['@babel/preset-typescript', { jsxPragma: 'React' }],
    ['@babel/preset-react', { runtime: 'automatic' }],
    ['@babel/preset-env', { targets: { node: 'current' } }],
  ],
};
