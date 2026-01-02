import { Router } from 'express';
import { eventController } from './event.controller';
import { authMiddleware } from '../../shared/middlewares/auth.middleware';
import multer from 'multer';

const router = Router();

// Configurar Multer para upload de imágenes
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

// ============================================
// RUTAS PÚBLICAS (sin autenticación)
// ============================================

// Obtener eventos públicos
router.get('/public', eventController.getPublic.bind(eventController));

// Obtener eventos destacados
router.get('/featured', eventController.getFeatured.bind(eventController));

// Obtener estadísticas de impacto
router.get('/impact-stats', eventController.getImpactStats.bind(eventController));

// Obtener patrocinadores de un evento (público)
router.get('/:id/sponsors', eventController.getEventSponsors.bind(eventController));

// ============================================
// RUTAS PROTEGIDAS (requieren autenticación)
// ============================================

// Obtener todos los eventos (admin)
router.get('/', authMiddleware, eventController.getAll.bind(eventController));

// Obtener evento por ID (admin)
router.get('/:id', authMiddleware, eventController.getById.bind(eventController));

// Crear evento
router.post('/', authMiddleware, eventController.create.bind(eventController));

// Actualizar evento
router.put('/:id', authMiddleware, eventController.update.bind(eventController));

// Eliminar evento
router.delete('/:id', authMiddleware, eventController.delete.bind(eventController));

// Subir imagen principal
router.post(
  '/:id/upload-image',
  authMiddleware,
  upload.single('image'),
  eventController.uploadMainImage.bind(eventController)
);

// Agregar patrocinador
router.post('/:id/sponsors', authMiddleware, eventController.addSponsor.bind(eventController));

export default router;
