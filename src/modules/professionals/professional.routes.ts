import { Router } from 'express';
import { professionalController } from './professional.controller';
import { authMiddleware } from '../../shared/middlewares/auth.middleware';
import multer from 'multer';

const router = Router();

// Configurar Multer
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Rutas públicas
router.get('/public', professionalController.getPublic.bind(professionalController));

// Rutas protegidas (requieren autenticación)
router.get('/', authMiddleware, professionalController.getAll.bind(professionalController));
router.get('/:id', authMiddleware, professionalController.getById.bind(professionalController));
router.post('/', authMiddleware, professionalController.create.bind(professionalController));
router.put('/:id', authMiddleware, professionalController.update.bind(professionalController));
router.delete('/:id', authMiddleware, professionalController.delete.bind(professionalController));
router.patch('/:id/verify', authMiddleware, professionalController.verify.bind(professionalController));
router.post('/:id/upload-image', authMiddleware, upload.single('image'), professionalController.uploadProfileImage.bind(professionalController));

export default router;
