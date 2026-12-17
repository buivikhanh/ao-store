import app from './app.js';
import config from './config/env.js';
import { initializeDatabase } from './config/database.js';

async function startServer() {
  try {
    // Initialize database
    await initializeDatabase();

    // Start server
    const server = app.listen(config.port, () => {
      console.log(`
╔════════════════════════════════════════╗
║   🚀 AP Store Backend v2.1 Started     ║
╚════════════════════════════════════════╝
      
  Environment: ${config.env}
  Port: ${config.port}
  Database: ${config.database.database}
  API URL: http://localhost:${config.port}/api
  
  Endpoints:
    - GET  /api/health              (Health check)
    - GET  /api/                    (API info)
  
════════════════════════════════════════
      `);
    });

    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log('\nSIGINT received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
