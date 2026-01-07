const fs = require('fs');
const path = require('path');

console.log('📊 Initialisation de la base de données...');

const dataDir = path.resolve('./data');
const uploadDir = path.resolve('./uploads/pdfs');

// Créer les répertoires s'ils n'existent pas
[dataDir, uploadDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Répertoire créé: ${dir}`);
  }
});

// Données initiales
const initialData = {
  messages: [
    {
      id: 'welcome-message-001',
      msg: "Bienvenue sur l'application PWA Offline-First !",
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'instructions-message-002',
      msg: 'Cette application fonctionne même sans connexion internet.',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'tips-message-003',
      msg: 'Les données sont sauvegardées localement et synchronisées automatiquement quand la connexion revient.',
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  pdfs: [
    {
      id: 'demo-pdf-001',
      name: 'Guide-utilisation-PWA.pdf',
      size: 1048576,
      filename: 'demo-guide.pdf',
      path: path.join(uploadDir, 'demo-guide.pdf'),
      url: '/api/uploads/demo-guide.pdf',
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  lastSync: new Date().toISOString(),
};

// Créer un fichier PDF de démonstration (vide)
const demoPdfPath = path.join(uploadDir, 'demo-guide.pdf');
const demoPdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/Resources <<
/Font <<
/F1 4 0 R
>>
>>
/MediaBox [0 0 612 792]
/Contents 5 0 R
>>
endobj
4 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj
5 0 obj
<<
/Length 44
>>
stream
BT
/F1 24 Tf
100 700 Td
(Guide d'utilisation PWA) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000053 00000 n 
0000000105 00000 n 
0000000173 00000 n 
0000000272 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
381
%%EOF`;

if (!fs.existsSync(demoPdfPath)) {
  fs.writeFileSync(demoPdfPath, demoPdfContent);
  console.log(`✅ Fichier PDF de démonstration créé: ${demoPdfPath}`);
}

// Sauvegarder les données initiales
const dbPath = path.join(dataDir, 'database.json');
fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2));
console.log(`✅ Base de données initialisée: ${dbPath}`);
console.log(`📝 Messages de démonstration: ${initialData.messages.length}`);
console.log(`📄 PDFs de démonstration: ${initialData.pdfs.length}`);
console.log('✨ Initialisation terminée avec succès !');
