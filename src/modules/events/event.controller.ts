import { Request, Response } from 'express';
import { EventService } from './event.service';
import { StorageService } from '../../shared/utils/storage.service';

const eventService = new EventService();

export class EventController {

  // GET /api/events - Obtener todos (admin)
  async getAll(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 100;

      const result = await eventService.getAll({ page, limit });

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
        message: 'Error fetching events',
        error: error.message
      });
    }
  }

  // GET /api/events/public - Obtener públicos
  async getPublic(req: Request, res: Response) {
    try {
      const status = req.query.status as string;
      const type = req.query.type as string;

      const data = await eventService.getPublic({ status, type });

      res.json({
        success: true,
        data
      });
    } catch (error: any) {
      console.error('Error in getPublic:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching public events',
        error: error.message
      });
    }
  }

  // GET /api/events/featured - Obtener destacados
  async getFeatured(req: Request, res: Response) {
    try {
      const data = await eventService.getFeatured();

      res.json({
        success: true,
        data
      });
    } catch (error: any) {
      console.error('Error in getFeatured:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching featured events',
        error: error.message
      });
    }
  }

  // GET /api/events/impact-stats - Obtener estadísticas de impacto
  async getImpactStats(req: Request, res: Response) {
    try {
      const stats = await eventService.getImpactStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      console.error('Error in getImpactStats:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching impact stats',
        error: error.message
      });
    }
  }

  // GET /api/events/:id - Obtener por ID
  async getById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const data = await eventService.getById(id);

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Event not found'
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
        message: 'Error fetching event',
        error: error.message
      });
    }
  }

  // POST /api/events - Crear evento
  async create(req: Request, res: Response) {
    try {
      const data = await eventService.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Event created successfully',
        data
      });
    } catch (error: any) {
      console.error('Error in create:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating event',
        error: error.message
      });
    }
  }

  // PUT /api/events/:id - Actualizar evento
  async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const data = await eventService.update(id, req.body);

      res.json({
        success: true,
        message: 'Event updated successfully',
        data
      });
    } catch (error: any) {
      console.error('Error in update:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating event',
        error: error.message
      });
    }
  }

  // DELETE /api/events/:id - Eliminar evento
  async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await eventService.delete(id);

      res.json({
        success: true,
        message: 'Event deleted successfully'
      });
    } catch (error: any) {
      console.error('Error in delete:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting event',
        error: error.message
      });
    }
  }

  // POST /api/events/:id/upload-image - Subir imagen principal
  async uploadMainImage(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided'
        });
      }

      const eventId = parseInt(req.params.id);

      // Verificar que existe
      const existing = await eventService.getById(eventId);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Event not found'
        });
      }

      // Subir imagen
      const fileName = `event-${eventId}-${Date.now()}.${req.file.mimetype.split('/')[1]}`;
      const imageUrl = await StorageService.uploadImage(
        req.file.buffer,
        fileName,
        req.file.mimetype
      );

      // Actualizar evento
      const data = await eventService.updateMainImage(eventId, imageUrl);

      res.json({
        success: true,
        message: 'Event image uploaded successfully',
        data: { image_url: imageUrl, event: data }
      });
    } catch (error: any) {
      console.error('Error in uploadMainImage:', error);
      res.status(500).json({
        success: false,
        message: 'Error uploading event image',
        error: error.message
      });
    }
  }

  // GET /api/events/:id/sponsors - Obtener patrocinadores de un evento
  async getEventSponsors(req: Request, res: Response) {
    try {
      const eventId = parseInt(req.params.id);
      const data = await eventService.getEventSponsors(eventId);

      res.json({
        success: true,
        data
      });
    } catch (error: any) {
      console.error('Error in getEventSponsors:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching event sponsors',
        error: error.message
      });
    }
  }

  // POST /api/events/:id/sponsors - Agregar patrocinador
  async addSponsor(req: Request, res: Response) {
    try {
      const eventId = parseInt(req.params.id);
      const sponsorData = {
        ...req.body,
        event_id: eventId
      };

      const data = await eventService.addSponsor(sponsorData);

      res.status(201).json({
        success: true,
        message: 'Sponsor added successfully',
        data
      });
    } catch (error: any) {
      console.error('Error in addSponsor:', error);
      res.status(500).json({
        success: false,
        message: 'Error adding sponsor',
        error: error.message
      });
    }
  }
}

export const eventController = new EventController();
