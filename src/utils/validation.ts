import { Request, Response, NextFunction } from 'express';

// Interface pour les erreurs de validation
export interface ValidationError {
  field: string;
  message: string;
}

// Classe utilitaire pour la validation
export class Validator {
  // Validation d'un message
  static validateMessage(data: any): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!data.msg || typeof data.msg !== 'string' || data.msg.trim().length === 0) {
      errors.push({
        field: 'msg',
        message: 'Le message est requis et ne doit pas être vide',
      });
    } else if (data.msg.length > 1000) {
      errors.push({
        field: 'msg',
        message: 'Le message ne doit pas dépasser 1000 caractères',
      });
    }

    if (!data.date || isNaN(Date.parse(data.date))) {
      errors.push({
        field: 'date',
        message: 'Une date valide est requise',
      });
    }

    return errors;
  }

  // Validation d'un PDF (données base64)
  static validatePDF(data: any): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
      errors.push({
        field: 'name',
        message: 'Le nom du fichier est requis',
      });
    } else if (data.name.length > 255) {
      errors.push({
        field: 'name',
        message: 'Le nom du fichier ne doit pas dépasser 255 caractères',
      });
    } else if (!data.name.toLowerCase().endsWith('.pdf')) {
      errors.push({
        field: 'name',
        message: 'Le fichier doit être un PDF (.pdf)',
      });
    }

    if (!data.size || typeof data.size !== 'number' || data.size <= 0) {
      errors.push({
        field: 'size',
        message: 'La taille du fichier est invalide',
      });
    } else {
      const maxSize = parseInt(process.env.UPLOAD_MAX_SIZE || '10485760'); // 10MB
      if (data.size > maxSize) {
        errors.push({
          field: 'size',
          message: `Le fichier dépasse la taille maximale de ${maxSize / 1024 / 1024}MB`,
        });
      }
    }

    if (!data.data || typeof data.data !== 'string') {
      errors.push({
        field: 'data',
        message: 'Les données base64 du fichier sont requises',
      });
    } else if (!data.data.startsWith('data:application/pdf;base64,')) {
      errors.push({
        field: 'data',
        message: 'Le format base64 est invalide (doit commencer par data:application/pdf;base64,)',
      });
    } else {
      // Vérifier que le base64 est valide
      const base64Data = data.data.replace(/^data:application\/pdf;base64,/, '');
      if (!this.isValidBase64(base64Data)) {
        errors.push({
          field: 'data',
          message: 'Les données base64 sont invalides',
        });
      }
    }

    if (data.timestamp && isNaN(Date.parse(data.timestamp))) {
      errors.push({
        field: 'timestamp',
        message: 'Le timestamp est invalide',
      });
    }

    return errors;
  }

  // Vérification de base64
  static isValidBase64(str: string): boolean {
    try {
      return Buffer.from(str, 'base64').toString('base64') === str;
    } catch (error) {
      return false;
    }
  }

  // Validation d'un ID
  static validateId(id: string): boolean {
    return typeof id === 'string' && id.length > 0 && id.length <= 100;
  }

  // Validation d'un email (pour future utilisation)
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validation d'un mot de passe (pour future utilisation)
  static validatePassword(password: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (password.length < 8) {
      errors.push({
        field: 'password',
        message: 'Le mot de passe doit contenir au moins 8 caractères',
      });
    }

    if (!/[A-Z]/.test(password)) {
      errors.push({
        field: 'password',
        message: 'Le mot de passe doit contenir au moins une majuscule',
      });
    }

    if (!/[a-z]/.test(password)) {
      errors.push({
        field: 'password',
        message: 'Le mot de passe doit contenir au moins une minuscule',
      });
    }

    if (!/[0-9]/.test(password)) {
      errors.push({
        field: 'password',
        message: 'Le mot de passe doit contenir au moins un chiffre',
      });
    }

    return errors;
  }
}

// Middleware de validation pour les messages
export const validateMessage = (req: Request, res: Response, next: NextFunction) => {
  const errors = Validator.validateMessage(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Erreur de validation',
      validationErrors: errors,
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

// Middleware de validation pour les PDFs
export const validatePDF = (req: Request, res: Response, next: NextFunction) => {
  const errors = Validator.validatePDF(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Erreur de validation',
      validationErrors: errors,
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

// Middleware de validation pour les IDs
export const validateIdParam = (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  if (!Validator.validateId(id)) {
    return res.status(400).json({
      success: false,
      error: 'ID invalide',
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

// Fonction pour formater les erreurs de validation
export const formatValidationErrors = (errors: ValidationError[]): string => {
  return errors.map((error) => `${error.field}: ${error.message}`).join(', ');
};

// Fonction pour valider les paramètres de pagination
export const validatePagination = (page: any, limit: any): { page: number; limit: number } => {
  let pageNum = parseInt(page) || 1;
  let limitNum = parseInt(limit) || 10;

  // Assurer des valeurs minimales
  pageNum = Math.max(1, pageNum);
  limitNum = Math.max(1, Math.min(100, limitNum)); // Limiter à 100 maximum

  return { page: pageNum, limit: limitNum };
};

// Fonction pour valider un filtre de date
export const validateDateRange = (
  startDate: any,
  endDate: any
): { start: Date | null; end: Date | null } => {
  let start: Date | null = null;
  let end: Date | null = null;

  if (startDate) {
    const startParsed = Date.parse(startDate);
    if (!isNaN(startParsed)) {
      start = new Date(startParsed);
    }
  }

  if (endDate) {
    const endParsed = Date.parse(endDate);
    if (!isNaN(endParsed)) {
      end = new Date(endParsed);
    }
  }

  // Vérifier que start est avant end si les deux sont présents
  if (start && end && start > end) {
    // Inverser si nécessaire
    [start, end] = [end, start];
  }

  return { start, end };
};

// Export pour utilisation dans d'autres fichiers
export default Validator;
