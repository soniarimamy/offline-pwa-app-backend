import { Router } from 'express';
import { healthController } from '../controllers/healthController';

const router = Router();

// GET /api/health
router.get('/', healthController.getHealth);

// GET /api/health/ping
router.get('/ping', healthController.ping);

// GET /api/health/version
router.get('/version', healthController.version);

export default router;
