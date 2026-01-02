import { Request, Response, NextFunction } from 'express';
import { UploadService } from './upload.service';
import multer from 'multer';

export class UploadController {
  /**
   * Subir imagen general
   * POST /api/upload/image?folder=products|events|professionals
   */
  uploadImage = async (req: any, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided',
        });
      }

      const folder = (req.query.folder as 'products' | 'events' | 'professionals') || 'products';

      // Validar folder
      if (!['products', 'events', 'professionals'].includes(folder)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid folder. Must be: products, events, or professionals',
        });
      }

      // Subir imagen
      const imageUrl = await UploadService.uploadImage(
        req.file.buffer,
        folder,
        req.file.originalname
      );

      res.status(200).json({
        success: true,
        message: 'Image uploaded successfully',
        data: {
          url: imageUrl,
        },
      });
    } catch (error: any) {
      console.error('Error uploading image:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error uploading image',
      });
    }
  };

  /**
   * Eliminar imagen
   * DELETE /api/upload/image
   * Body: { imageUrl: string }
   */
  deleteImage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { imageUrl } = req.body;

      if (!imageUrl) {
        return res.status(400).json({
          success: false,
          message: 'imageUrl is required',
        });
      }

      await UploadService.deleteImage(imageUrl);

      res.status(200).json({
        success: true,
        message: 'Image deleted successfully',
      });
    } catch (error: any) {
      console.error('Error deleting image:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error deleting image',
      });
    }
  };
}

// Configurar multer para memoria
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido. Solo JPG, PNG y WEBP.'));
    }
  },
});

export const uploadMiddleware = upload.single('file');

