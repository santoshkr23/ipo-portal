// PM2 process file: pm2 start ecosystem.config.cjs
module.exports = {
  apps: [{
    name: 'ipo-portal',
    script: 'server.js',
    node_args: '--disable-warning=ExperimentalWarning',
    instances: 1, // SQLite + in-process scheduler: keep a single instance
    autorestart: true,
    max_memory_restart: '600M',
    env: { NODE_ENV: 'production' },
  }],
};
