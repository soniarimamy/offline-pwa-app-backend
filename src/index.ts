import dotenv from 'dotenv';
import app from './server';

// Charger les variables d'environnement
dotenv.config();

const PORT = process.env.PORT || 3000;

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend démarré sur le port ${PORT}`);
  console.log(`📡 API disponible à: http://localhost:${PORT}/api`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📝 Messages API: http://localhost:${PORT}/api/messages`);
  console.log(`📄 PDFs API: http://localhost:${PORT}/api/pdfs`);
  console.log(`📂 Uploads: ${process.env.UPLOAD_DIR || './uploads/pdfs'}`);
});
