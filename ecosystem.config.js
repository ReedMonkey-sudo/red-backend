// ecosystem.config.js 
module.exports = {
  apps: [
    {
      name: "backend",
      script: "./dist/index.js",
      interpreter: "bun",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_restarts: 10,
      restart_delay: 5000,
      env: {
        NODE_ENV: "production",
      },
      error_file: "./logs/backend-error.log",
      out_file: "./logs/backend-out.log",
    },
    {
      name: "notification-worker",
      script: "./dist/config/worker.js",
      interpreter: "bun",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_restarts: 10,
      restart_delay: 5000,
      env: {
        NODE_ENV: "production",
      },
      error_file: "./logs/notification-worker-error.log",
      out_file: "./logs/notification-worker-out.log",
    },
    {
      name: "socket-server",
      script: "../joyo-socket/dist/server.js",
      interpreter: "bun",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_restarts: 10,
      restart_delay: 5000,
      env: {
        NODE_ENV: "production",
      },
      error_file: "./logs/socket-error.log",
      out_file: "./logs/socket-out.log",
    },
  ],
}; 
