# Backend Offline PWA

Backend pour l'application PWA offline-first avec stockage de messages et fichiers PDF.

## Fonctionnalités

- ✅ API REST complète
- ✅ Stockage de messages
- ✅ Upload de fichiers PDF (base64)
- ✅ Health check endpoint
- ✅ CORS configurable
- ✅ Base de données JSON sur disque
- ✅ Gestion des fichiers uploadés
- ✅ Statistiques système

## Installation

```bash
# 1. Cloner le projet
git clone <repository>
cd offline-pwa-backend

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Éditer .env selon vos besoins

# 4. Créer les répertoires nécessaires
npm run setup

# 5. Démarrer en développement
npm run dev

# 6. Build pour production
npm run build
npm start
```

API Endpoints
Messages
GET /api/messages - Récupérer tous les messages

POST /api/messages - Créer un nouveau message

DELETE /api/messages/:id - Supprimer un message

GET /api/messages/stats - Statistiques des messages

PDFs
GET /api/pdfs - Récupérer tous les PDFs

POST /api/pdfs - Uploader un PDF (base64)

GET /api/pdfs/:id - Récupérer un PDF spécifique

DELETE /api/pdfs/:id - Supprimer un PDF

GET /api/pdfs/:id/download - Télécharger un PDF

Health
GET /api/health - Vérification complète de santé

GET /api/health/ping - Simple ping

GET /api/health/version - Version de l'API

Structure des données
Message
{
"id": "string",
"msg": "string",
"date": "ISO string",
"createdAt": "ISO string",
"updatedAt": "ISO string"
}
PDF
{
"id": "string",
"name": "string",
"size": "number",
"filename": "string",
"path": "string",
"url": "string",
"timestamp": "ISO string",
"createdAt": "ISO string",
"updatedAt": "ISO string"
}
Configuration
Créez un fichier .env:
NODE_ENV=development
PORT=3000
API_BASE_URL=http://localhost:3000/api
UPLOAD_MAX_SIZE=10485760
CORS_ORIGIN=http://localhost:5173
DATA_FILE=./data/database.json
UPLOAD_DIR=./uploads/pdfs

Connexion avec le frontend
Dans votre frontend React, configurez l'URL de base:
const API_BASE_URL = 'http://localhost:3000/api';

Le backend sera accessible sur http://localhost:3000/api

Pour démarrer le backend :
Créez le projet backend :
mkdir offline-pwa-backend
cd offline-pwa-backend
Copiez tous les fichiers dans leurs répertoires respectifs

Installez les dépendances :
npm install

Configurez l'environnement :
cp .env.example .env

# Modifiez .env si nécessaire

Créez les répertoires nécessaires :
npm run setup

Démarrez le serveur :
npm run dev

Le backend sera disponible sur http://localhost:3000 avec les endpoints :

GET http://localhost:3000/api/messages

POST http://localhost:3000/api/messages

GET http://localhost:3000/api/pdfs

POST http://localhost:3000/api/pdfs

GET http://localhost:3000/api/health

npm run init-db
npm run setup
