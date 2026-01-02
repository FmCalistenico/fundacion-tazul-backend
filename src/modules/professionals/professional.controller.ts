import { Request, Response } from 'express';
import { ProfessionalService } from './professional.service';
import { StorageService } from '../../shared/utils/storage.service';

const professionalService = new ProfessionalService();

export class ProfessionalController {

  // GET /api/professionals - Obtener todos (admin)
  async getAll(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 100;

      const result = await professionalService.getAll({ page, limit });

      res.json({
        success: true,
        data: result.data,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit)
        }
      });
    } catch (error: any) {
      console.error('Error in getAll:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching professionals',
        error: error.message
      });
    }
  }

  // GET /api/professionals/public - Obtener públicos
  async getPublic(req: Request, res: Response) {
    try {
      const profile_type = req.query.profile_type as string;
      const data = await professionalService.getPublic({ profile_type });

      res.json({
        success: true,
        data
      });
    } catch (error: any) {
      console.error('Error in getPublic:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching public professionals',
        error: error.message
      });
    }
  }

  // GET /api/professionals/:id - Obtener por ID
  async getById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const data = await professionalService.getById(id);

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Professional not found'
        });
      }

      res.json({
        success: true,
        data
      });
    } catch (error: any) {
      console.error('Error in getById:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching professional',
        error: error.message
      });
    }
  }

  // POST /api/professionals - Crear
  async create(req: Request, res: Response) {
    try {
      const data = await professionalService.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Professional created successfully',
        data
      });
    } catch (error: any) {
      console.error('Error in create:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating professional',
        error: error.message
      });
    }
  }

  // PUT /api/professionals/:id - Actualizar
  async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const data = await professionalService.update(id, req.body);

      res.json({
        success: true,
        message: 'Professional updated successfully',
        data
      });
    } catch (error: any) {
      console.error('Error in update:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating professional',
        error: error.message
      });
    }
  }

  // DELETE /api/professionals/:id - Eliminar
  async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await professionalService.delete(id);

      res.json({
        success: true,
        message: 'Professional deleted successfully'
      });
    } catch (error: any) {
      console.error('Error in delete:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting professional',
        error: error.message
      });
    }
  }

  // PATCH /api/professionals/:id/verify - Verificar/Desverificar
  async verify(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const { verified } = req.body;

      const data = await professionalService.verify(id, verified);

      res.json({
        success: true,
        message: `Professional ${verified ? 'verified' : 'unverified'} successfully`,
        data
      });
    } catch (error: any) {
      console.error('Error in verify:', error);
      res.status(500).json({
        success: false,
        message: 'Error verifying professional',
        error: error.message
      });
    }
  }

  // POST /api/professionals/:id/upload-image - Subir imagen
  async uploadProfileImage(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided'
        });
      }

      const professionalId = parseInt(req.params.id);

      // Verificar que existe
      const existing = await professionalService.getById(professionalId);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Professional not found'
        });
      }

      // Subir imagen
      const fileName = `professional-${professionalId}-${Date.now()}.${req.file.mimetype.split('/')[1]}`;
      const imageUrl = await StorageService.uploadImage(
        req.file.buffer,
        fileName,
        req.file.mimetype
      );

      // Actualizar profesional
      const data = await professionalService.updateProfileImage(professionalId, imageUrl);

      res.json({
        success: true,
        message: 'Profile image uploaded successfully',
        data: { image_url: imageUrl, professional: data }
      });
    } catch (error: any) {
      console.error('Error in uploadProfileImage:', error);
      res.status(500).json({
        success: false,
        message: 'Error uploading profile image',
        error: error.message
      });
    }
  }
}

export const professionalController = new ProfessionalController();
