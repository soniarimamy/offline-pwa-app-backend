import { Router } from 'express';
import { pdfController } from '../controllers/pdfController';

const router = Router();

// GET /api/pdfs
router.get('/', pdfController.getAllPDFs);

// POST /api/pdfs
router.post('/', pdfController.uploadPDFBase64);

// GET /api/pdfs/:id
router.get('/:id', pdfController.getPDF);

// DELETE /api/pdfs/:id
router.delete('/:id', pdfController.deletePDF);

// GET /api/pdfs/:id/download
router.get('/:id/download', pdfController.downloadPDF);

export default router;
