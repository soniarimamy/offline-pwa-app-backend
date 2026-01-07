import { Request, Response } from 'express';
import { db } from '../models/Database';
import os from 'os';
import fs from 'fs';
import path from 'path';

export const healthController = {
  // GET /api/health
  getHealth: (req: Request, res: Response) => {
    try {
      const stats = db.getStats();
      const uploadDir = process.env.UPLOAD_DIR || './uploads/pdfs';

      // Vérifier l'espace disque
      let diskSpace = { total: 0, free: 0, used: 0 };
      try {
        const diskInfo = fs.statfsSync(path.resolve(uploadDir));
        diskSpace = {
          total: diskInfo.blocks * diskInfo.bsize,
          free: diskInfo.bfree * diskInfo.bsize,
          used: (diskInfo.blocks - diskInfo.bfree) * diskInfo.bsize,
        };
      } catch (error) {
        console.warn('Impossible de récupérer les infos disque:', error);
      }

      // Vérifier l'accessibilité du répertoire uploads
      const uploadsAccessible = fs.existsSync(uploadDir);

      const healthData = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        system: {
          platform: process.platform,
          nodeVersion: process.version,
          memory: process.memoryUsage(),
          cpu: os.cpus().length,
          loadavg: os.loadavg(),
        },
        database: {
          status: 'connected',
          messages: stats.totalMessages,
          pdfs: stats.totalPDFs,
          totalSize: stats.totalSize,
          lastSync: stats.lastSync,
        },
        storage: {
          uploadsAccessible,
          diskSpace: {
            total: Math.round(diskSpace.total / 1024 / 1024), // MB
            free: Math.round(diskSpace.free / 1024 / 1024), // MB
            used: Math.round(diskSpace.used / 1024 / 1024), // MB
            percentage:
              diskSpace.total > 0 ? Math.round((diskSpace.used / diskSpace.total) * 100) : 0,
          },
        },
        api: {
          version: '1.0.0',
          endpoints: ['/messages', '/pdfs', '/health'],
        },
      };

      res.json({
        success: true,
        data: healthData,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors de la vérification de santé:', error);

      res.status(503).json({
        success: false,
        error: 'Service non disponible',
        data: {
          status: 'unhealthy',
          timestamp: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error',
        },
        timestamp: new Date().toISOString(),
      });
    }
  },

  // GET /api/health/ping
  ping: (req: Request, res: Response) => {
    res.json({
      success: true,
      message: 'pong',
      timestamp: new Date().toISOString(),
    });
  },

  // GET /api/health/version
  version: (req: Request, res: Response) => {
    const packageJson = require('../../package.json');

    res.json({
      success: true,
      data: {
        name: packageJson.name,
        version: packageJson.version,
        description: packageJson.description,
        node: process.version,
        platform: process.platform,
      },
      timestamp: new Date().toISOString(),
    });
  },
};
