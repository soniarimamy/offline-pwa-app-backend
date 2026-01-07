import { Message } from './Message';
import { PDF } from './PDF';
import fs from 'fs';
import path from 'path';

export interface DatabaseData {
  messages: Message[];
  pdfs: PDF[];
  lastSync: string;
}

export class Database {
  private filePath: string;
  private data: DatabaseData;

  constructor() {
    this.filePath = path.resolve(process.env.DATA_FILE || './data/database.json');
    this.data = this.loadData();
  }

  private loadData(): DatabaseData {
    try {
      if (fs.existsSync(this.filePath)) {
        const fileContent = fs.readFileSync(this.filePath, 'utf-8');
        return JSON.parse(fileContent);
      }
    } catch (error) {
      console.error('Erreur lors du chargement de la base de données:', error);
    }

    // Retourner une base de données vide
    return {
      messages: [],
      pdfs: [],
      lastSync: new Date().toISOString(),
    };
  }

  private saveData(): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      this.data.lastSync = new Date().toISOString();
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de la base de données:', error);
      throw new Error('Impossible de sauvegarder les données');
    }
  }

  // Messages
  getMessages(): Message[] {
    return this.data.messages.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  getMessage(id: string): Message | undefined {
    return this.data.messages.find((msg) => msg.id === id);
  }

  // CORRECTION: Retirer l'accès à messageData.id
  createMessage(messageData: Omit<Message, 'id' | 'createdAt' | 'updatedAt'>): Message {
    const now = new Date().toISOString();
    const message: Message = {
      id: this.generateId(), // Générer l'ID ici, pas le prendre de messageData
      msg: messageData.msg,
      date: messageData.date,
      createdAt: now,
      updatedAt: now,
    };

    this.data.messages.push(message);
    this.saveData();

    return message;
  }

  // Nouvelle méthode pour créer un message avec un ID spécifique (utile pour la sync)
  createMessageWithId(messageData: Message): Message {
    const now = new Date().toISOString();
    const message: Message = {
      ...messageData,
      createdAt: messageData.createdAt || now,
      updatedAt: now,
    };

    // Vérifier si l'ID existe déjà
    const existingIndex = this.data.messages.findIndex((msg) => msg.id === message.id);
    if (existingIndex >= 0) {
      // Mettre à jour le message existant
      this.data.messages[existingIndex] = message;
    } else {
      // Ajouter le nouveau message
      this.data.messages.push(message);
    }

    this.saveData();
    return message;
  }

  deleteMessage(id: string): boolean {
    const initialLength = this.data.messages.length;
    this.data.messages = this.data.messages.filter((msg) => msg.id !== id);

    if (this.data.messages.length !== initialLength) {
      this.saveData();
      return true;
    }

    return false;
  }

  // PDFs
  getPDFs(): PDF[] {
    return this.data.pdfs.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  getPDF(id: string): PDF | undefined {
    return this.data.pdfs.find((pdf) => pdf.id === id);
  }

  // CORRECTION: Retirer l'accès à pdfData.id
  createPDF(pdfData: Omit<PDF, 'id' | 'createdAt' | 'updatedAt'>): PDF {
    const now = new Date().toISOString();
    const pdf: PDF = {
      id: this.generateId(), // Générer l'ID ici, pas le prendre de pdfData
      name: pdfData.name,
      size: pdfData.size,
      filename: pdfData.filename,
      path: pdfData.path,
      url: pdfData.url,
      timestamp: pdfData.timestamp,
      createdAt: now,
      updatedAt: now,
    };

    this.data.pdfs.push(pdf);
    this.saveData();

    return pdf;
  }

  // Nouvelle méthode pour créer un PDF avec un ID spécifique
  createPDFWithId(pdfData: PDF): PDF {
    const now = new Date().toISOString();
    const pdf: PDF = {
      ...pdfData,
      createdAt: pdfData.createdAt || now,
      updatedAt: now,
    };

    // Vérifier si l'ID existe déjà
    const existingIndex = this.data.pdfs.findIndex((p) => p.id === pdf.id);
    if (existingIndex >= 0) {
      // Mettre à jour le PDF existant
      this.data.pdfs[existingIndex] = pdf;
    } else {
      // Ajouter le nouveau PDF
      this.data.pdfs.push(pdf);
    }

    this.saveData();
    return pdf;
  }

  deletePDF(id: string): boolean {
    const pdf = this.getPDF(id);
    if (!pdf) return false;

    try {
      // Supprimer le fichier physique
      if (fs.existsSync(pdf.path)) {
        fs.unlinkSync(pdf.path);
      }
    } catch (error) {
      console.warn(`Impossible de supprimer le fichier ${pdf.path}:`, error);
    }

    // Supprimer de la base de données
    this.data.pdfs = this.data.pdfs.filter((p) => p.id !== id);
    this.saveData();

    return true;
  }

  // Utilitaires
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  getStats() {
    return {
      totalMessages: this.data.messages.length,
      totalPDFs: this.data.pdfs.length,
      totalSize: this.data.pdfs.reduce((sum, pdf) => sum + pdf.size, 0),
      lastSync: this.data.lastSync,
      databaseSize: Buffer.byteLength(JSON.stringify(this.data), 'utf-8'),
    };
  }

  clearDatabase(): void {
    this.data.messages = [];
    this.data.pdfs = [];
    this.saveData();
  }
}

export const db = new Database();
