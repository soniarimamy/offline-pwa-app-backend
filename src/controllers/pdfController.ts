import { Request, Response } from 'express';
import { db } from '../models/Database';
import { CreatePDFDTO } from '../models/PDF';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

export const pdfController = {
  // GET /api/pdfs
  getAllPDFs: (req: Request, res: Response) => {
    try {
      const pdfs = db.getPDFs();

      res.json({
        success: true,
        count: pdfs.length,
        data: pdfs,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des PDFs:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },

  // POST /api/pdfs (upload via base64)
  uploadPDFBase64: (req: Request, res: Response) => {
    try {
      const { name, size, data, timestamp, id } = req.body as CreatePDFDTO & { id?: string };

      // Validation
      if (!name || typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Le nom du fichier est requis',
          timestamp: new Date().toISOString(),
        });
      }

      if (!size || typeof size !== 'number' || size <= 0) {
        return res.status(400).json({
          success: false,
          error: 'La taille du fichier est invalide',
          timestamp: new Date().toISOString(),
        });
      }

      if (!data || typeof data !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Les données base64 du fichier sont requises',
          timestamp: new Date().toISOString(),
        });
      }

      // Vérifier la taille maximale
      const maxSize = parseInt(process.env.UPLOAD_MAX_SIZE || '10485760'); // 10MB
      if (size > maxSize) {
        return res.status(413).json({
          success: false,
          error: `Le fichier dépasse la taille maximale de ${maxSize / 1024 / 1024}MB`,
          timestamp: new Date().toISOString(),
        });
      }

      // Créer un nom de fichier unique
      const fileId = uuidv4();
      const extension = path.extname(name) || '.pdf';
      const filename = `${fileId}${extension}`;
      const uploadDir = process.env.UPLOAD_DIR || './uploads/pdfs';
      const filePath = path.resolve(uploadDir, filename);

      // S'assurer que le répertoire existe
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // Décoder et sauvegarder le fichier base64
      const base64Data = data.replace(/^data:application\/pdf;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');

      fs.writeFileSync(filePath, buffer);

      // Créer l'entrée dans la base de données
      const pdfData = {
        name: name.trim(),
        size,
        filename,
        path: filePath,
        url: `/api/uploads/${filename}`,
        timestamp: timestamp || new Date().toISOString(),
      };

      let pdf;

      // Si un ID est fourni, utiliser la méthode avec ID
      if (id) {
        pdf = db.createPDFWithId({
          id,
          ...pdfData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } else {
        // Sinon, créer un nouveau PDF avec ID généré
        pdf = db.createPDF(pdfData);
      }

      res.status(201).json({
        success: true,
        message: 'PDF téléversé avec succès',
        data: pdf,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors du téléversement du PDF:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },

  // GET /api/pdfs/:id
  getPDF: (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'ID du PDF requis',
          timestamp: new Date().toISOString(),
        });
      }

      const pdf = db.getPDF(id);

      if (!pdf) {
        return res.status(404).json({
          success: false,
          error: 'PDF non trouvé',
          timestamp: new Date().toISOString(),
        });
      }

      res.json({
        success: true,
        data: pdf,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors de la récupération du PDF:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },

  // DELETE /api/pdfs/:id
  deletePDF: (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'ID du PDF requis',
          timestamp: new Date().toISOString(),
        });
      }

      const deleted = db.deletePDF(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'PDF non trouvé',
          timestamp: new Date().toISOString(),
        });
      }

      res.json({
        success: true,
        message: 'PDF supprimé avec succès',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors de la suppression du PDF:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },

  // GET /api/pdfs/:id/download
  downloadPDF: (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'ID du PDF requis',
          timestamp: new Date().toISOString(),
        });
      }

      const pdf = db.getPDF(id);

      if (!pdf) {
        return res.status(404).json({
          success: false,
          error: 'PDF non trouvé',
          timestamp: new Date().toISOString(),
        });
      }

      if (!fs.existsSync(pdf.path)) {
        return res.status(404).json({
          success: false,
          error: 'Fichier PDF introuvable sur le serveur',
          timestamp: new Date().toISOString(),
        });
      }

      res.download(pdf.path, pdf.name, (error) => {
        if (error) {
          console.error('Erreur lors du téléchargement:', error);
        }
      });
    } catch (error) {
      console.error('Erreur lors du téléchargement du PDF:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },
};
