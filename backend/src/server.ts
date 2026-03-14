import app from './app';
import { config } from './config/env';
import prisma from './config/db';
import { initializeFirebase } from './config/firebase';

const startServer = async () => {
  try {
    // Initialize Firebase Admin
    initializeFirebase();

    await prisma.$connect();
    console.log('✅ PostgreSQL Database connected successfully via Prisma');
    
    const server = app.listen(Number(config.port), '0.0.0.0', () => {
      console.log(`🚀 API Server running on port ${config.port} (Exposed to all interfaces)`);
    });

    server.on('error', (err: any) => {
      console.error('❌ Server error:', err);
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
