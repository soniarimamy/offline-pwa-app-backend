import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

// Configuration du stockage des fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || './uploads/pdfs';

    // Créer le répertoire s'il n'existe pas
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Générer un nom de fichier unique
    const uniqueSuffix = uuidv4();
    const extension = path.extname(file.originalname) || '.pdf';
    const filename = `${uniqueSuffix}${extension}`;

    cb(null, filename);
  },
});

// Filtrage des fichiers
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accepter seulement les fichiers PDF
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Seuls les fichiers PDF sont autorisés'));
  }
};

// Configuration de l'upload
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.UPLOAD_MAX_SIZE || '10485760'), // 10MB par défaut
    files: 1, // Un seul fichier à la fois
  },
});

// Fonction utilitaire pour supprimer un fichier
export const deleteFile = (filePath: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(filePath)) {
      resolve();
      return;
    }

    fs.unlink(filePath, (error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
};

// Fonction pour vérifier si un fichier existe
export const fileExists = (filePath: string): boolean => {
  return fs.existsSync(filePath);
};

// Fonction pour obtenir la taille d'un fichier
export const getFileSize = (filePath: string): number => {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch (error) {
    return 0;
  }
};

// Fonction pour lire un fichier en base64
export const readFileAsBase64 = (filePath: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    fs.readFile(filePath, (error, data) => {
      if (error) {
        reject(error);
      } else {
        const base64 = data.toString('base64');
        resolve(`data:application/pdf;base64,${base64}`);
      }
    });
  });
};

// Fonction pour sauvegarder un fichier base64
export const saveBase64File = async (
  base64Data: string,
  filename: string,
  directory?: string
): Promise<{ filePath: string; filename: string; size: number }> => {
  const uploadDir = directory || process.env.UPLOAD_DIR || './uploads/pdfs';

  // Créer le répertoire s'il n'existe pas
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // Générer un nom de fichier unique
  const uniqueId = uuidv4();
  const extension = path.extname(filename) || '.pdf';
  const finalFilename = `${uniqueId}${extension}`;
  const filePath = path.join(uploadDir, finalFilename);

  // Extraire les données base64 (enlever le préfixe data:...)
  const base64Content = base64Data.replace(/^data:application\/pdf;base64,/, '');

  // Convertir base64 en buffer
  const buffer = Buffer.from(base64Content, 'base64');

  // Sauvegarder le fichier
  await fs.promises.writeFile(filePath, buffer);

  return {
    filePath,
    filename: finalFilename,
    size: buffer.length,
  };
};

// Fonction pour nettoyer les fichiers orphelins
export const cleanupOrphanedFiles = async (validFilePaths: string[]): Promise<string[]> => {
  const uploadDir = process.env.UPLOAD_DIR || './uploads/pdfs';
  const deletedFiles: string[] = [];

  if (!fs.existsSync(uploadDir)) {
    return deletedFiles;
  }

  try {
    const files = await fs.promises.readdir(uploadDir);

    for (const file of files) {
      const filePath = path.join(uploadDir, file);

      // Vérifier si le fichier est dans la liste des fichiers valides
      if (!validFilePaths.includes(filePath)) {
        try {
          await fs.promises.unlink(filePath);
          deletedFiles.push(file);
          console.log(`🧹 Fichier orphelin supprimé: ${file}`);
        } catch (error) {
          console.warn(`Impossible de supprimer le fichier orphelin ${file}:`, error);
        }
      }
    }

    return deletedFiles;
  } catch (error) {
    console.error('Erreur lors du nettoyage des fichiers orphelins:', error);
    return deletedFiles;
  }
};

// Middleware pour gérer les erreurs d'upload
export const handleUploadError = (error: any, req: any, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: 'Le fichier est trop volumineux',
        maxSize: process.env.UPLOAD_MAX_SIZE || '10MB',
        timestamp: new Date().toISOString(),
      });
    }

    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: 'Trop de fichiers envoyés',
        timestamp: new Date().toISOString(),
      });
    }
  }

  if (error.message === 'Seuls les fichiers PDF sont autorisés') {
    return res.status(400).json({
      success: false,
      error: 'Seuls les fichiers PDF sont autorisés',
      timestamp: new Date().toISOString(),
    });
  }

  // Pour les autres erreurs
  next(error);
};
