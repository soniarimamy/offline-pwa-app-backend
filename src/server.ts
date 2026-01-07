import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';

// Routes
import messageRoutes from './routes/messageRoutes';
import pdfRoutes from './routes/pdfRoutes';
import healthRoutes from './routes/healthRoutes';

const app = express();

// Middleware
app.use(helmet());

// Configuration CORS plus flexible
const corsOptions = {
  origin: (
    origin: string | undefined,
    callback: (error: Error | null, allow?: boolean) => void
  ) => {
    // Liste des origines autorisées
    const allowedOrigins = [
      'http://localhost:5173', // Vite dev server
      'http://localhost:4173', // Vite preview
      'http://localhost:3000', // Backend lui-même
      'http://127.0.0.1:5173',
      'http://127.0.0.1:4173',
      'http://127.0.0.1:3000',
    ];

    // En développement, autoriser toutes les origines ou vérifier
    if (process.env.NODE_ENV === 'development') {
      // Autoriser toutes les origines en dev (moins sécurisé mais pratique)
      callback(null, true);
    } else {
      // En production, être plus strict
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
  ],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400, // 24 heures
};

app.use(cors(corsOptions));

// Gérer les pré-requêtes OPTIONS
app.options('*', cors(corsOptions));

// Compression (optionnel)
let compression;
try {
  compression = require('compression');
  if (compression) {
    app.use(compression());
  }
} catch (error) {
  console.warn('Compression module not available');
}

app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers uploadés statiquement
const uploadDir = process.env.UPLOAD_DIR || './uploads/pdfs';
app.use('/api/uploads', express.static(path.resolve(uploadDir)));

// Créer les répertoires nécessaires
const dataDir = path.dirname(process.env.DATA_FILE || './data/database.json');
const uploadPath = path.resolve(uploadDir);

[dataDir, uploadPath].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`📁 Répertoire créé: ${dir}`);
  }
});

// Routes API
app.use('/api/messages', messageRoutes);
app.use('/api/pdfs', pdfRoutes);
app.use('/api/health', healthRoutes);

// Route racine
app.get('/api', (req, res) => {
  res.json({
    name: 'Offline PWA Backend API',
    version: '1.0.0',
    description: 'Backend pour application PWA offline-first',
    endpoints: {
      messages: '/api/messages',
      pdfs: '/api/pdfs',
      health: '/api/health',
    },
  });
});

// 404 Handler
app.use('/api/*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint non trouvé',
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  });
});

// Error handler global
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Erreur serveur:', error);

  // Gestion spécifique des erreurs CORS
  if (error.message === 'Not allowed by CORS') {
    return res.status(403).json({
      error: 'Accès interdit par la politique CORS',
      origin: req.headers.origin,
      timestamp: new Date().toISOString(),
    });
  }

  res.status(error.status || 500).json({
    error: error.message || 'Erreur interne du serveur',
    timestamp: new Date().toISOString(),
    path: req.path,
  });
});

export default app;
