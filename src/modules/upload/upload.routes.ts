import { Router } from 'express';
import { UploadController, uploadMiddleware } from './upload.controller';
import { authMiddleware } from '../../shared/middlewares/auth.middleware';

const router = Router();
const uploadController = new UploadController();

// Rutas protegidas (requieren autenticación)
router.post(
  '/image',
  authMiddleware,
  uploadMiddleware,
  uploadController.uploadImage
);

router.delete(
  '/image',
  authMiddleware,
  uploadController.deleteImage
);

export default router;

