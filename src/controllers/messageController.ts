import { Request, Response } from 'express';
import { db } from '../models/Database';
import { Message, CreateMessageDTO } from '../models/Message';

export const messageController = {
  // GET /api/messages
  getAllMessages: (req: Request, res: Response) => {
    try {
      const messages = db.getMessages();

      res.json({
        success: true,
        count: messages.length,
        data: messages,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des messages:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },

  // POST /api/messages
  createMessage: (req: Request, res: Response) => {
    try {
      const { msg, date, id } = req.body as CreateMessageDTO & { id?: string };

      // Validation
      if (!msg || typeof msg !== 'string' || msg.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Le message est requis et ne doit pas être vide',
          timestamp: new Date().toISOString(),
        });
      }

      if (!date || isNaN(Date.parse(date))) {
        return res.status(400).json({
          success: false,
          error: 'Une date valide est requise',
          timestamp: new Date().toISOString(),
        });
      }

      // Créer le message
      const messageData = {
        msg: msg.trim(),
        date: new Date(date).toISOString(),
      };

      let message: Message;

      // Si un ID est fourni, utiliser la méthode avec ID
      if (id) {
        message = db.createMessageWithId({
          id,
          ...messageData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } else {
        // Sinon, créer un nouveau message avec ID généré
        message = db.createMessage(messageData);
      }

      res.status(201).json({
        success: true,
        message: 'Message créé avec succès',
        data: message,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors de la création du message:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },

  // DELETE /api/messages/:id
  deleteMessage: (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'ID du message requis',
          timestamp: new Date().toISOString(),
        });
      }

      const deleted = db.deleteMessage(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Message non trouvé',
          timestamp: new Date().toISOString(),
        });
      }

      res.json({
        success: true,
        message: 'Message supprimé avec succès',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors de la suppression du message:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },

  // GET /api/messages/stats
  getStats: (req: Request, res: Response) => {
    try {
      const stats = db.getStats();

      res.json({
        success: true,
        data: {
          messages: stats.totalMessages,
          pdfs: stats.totalPDFs,
          totalSize: stats.totalSize,
          lastSync: stats.lastSync,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur',
        timestamp: new Date().toISOString(),
      });
    }
  },
};
