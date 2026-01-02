import { supabase } from '../../shared/config/supabase';
import { Event, EventSponsor, EventCreateDTO, EventUpdateDTO, ImpactStats } from './event.model';

export class EventService {
  private tableName = 'events';
  private sponsorsTable = 'event_sponsors';

  // Obtener todos los eventos (admin)
  async getAll(params?: { page?: number; limit?: number }): Promise<{ data: Event[]; total: number }> {
    try {
      const page = params?.page || 1;
      const limit = params?.limit || 100;
      const offset = (page - 1) * limit;

      const { count } = await supabase
        .from(this.tableName)
        .select('*', { count: 'exact', head: true });

      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .order('event_date', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        data: data || [],
        total: count || 0
      };
    } catch (error: any) {
      console.error('Error in EventService.getAll:', error);
      throw error;
    }
  }

  // Obtener eventos públicos (publicados y activos)
  async getPublic(params?: { status?: string; type?: string }): Promise<Event[]> {
    try {
      let query = supabase
        .from(this.tableName)
        .select('*')
        .eq('is_published', true)
        .eq('is_active', true);

      if (params?.status) {
        query = query.eq('status', params.status);
      }

      if (params?.type) {
        query = query.eq('event_type', params.type);
      }

      const { data, error } = await query.order('event_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error in EventService.getPublic:', error);
      throw error;
    }
  }

  // Obtener eventos destacados
  async getFeatured(): Promise<Event[]> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .eq('is_published', true)
        .eq('is_active', true)
        .eq('is_featured', true)
        .order('event_date', { ascending: false })
        .limit(6);

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error in EventService.getFeatured:', error);
      throw error;
    }
  }

  // Obtener estadísticas de impacto
  async getImpactStats(): Promise<ImpactStats> {
    try {
      const { data: events, error } = await supabase
        .from(this.tableName)
        .select('status, participants_count, scholarships_granted')
        .eq('is_published', true)
        .eq('is_active', true);

      if (error) throw error;

      const stats: ImpactStats = {
        total_events: events?.length || 0,
        total_participants: events?.reduce((sum, e) => sum + (e.participants_count || 0), 0) || 0,
        total_scholarships: events?.reduce((sum, e) => sum + (e.scholarships_granted || 0), 0) || 0,
        upcoming_events: events?.filter(e => e.status === 'upcoming').length || 0,
        completed_events: events?.filter(e => e.status === 'completed').length || 0
      };

      return stats;
    } catch (error: any) {
      console.error('Error in EventService.getImpactStats:', error);
      throw error;
    }
  }

  // Obtener por ID
  async getById(id: number): Promise<Event | null> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in EventService.getById:', error);
      throw error;
    }
  }

  // Crear evento
  async create(eventData: EventCreateDTO): Promise<Event> {
    try {
      // Generar slug si no existe
      const slug = eventData.slug || this.generateSlug(eventData.title);

      const { data, error } = await supabase
        .from(this.tableName)
        .insert({
          ...eventData,
          slug,
          is_published: true,
          is_active: true,
          is_featured: false,
          participants_count: eventData.participants_count || 0,
          scholarships_granted: eventData.scholarships_granted || 0,
          status: eventData.status || 'upcoming'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in EventService.create:', error);
      throw error;
    }
  }

  // Actualizar evento
  async update(id: number, eventData: EventUpdateDTO): Promise<Event> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .update(eventData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in EventService.update:', error);
      throw error;
    }
  }

  // Eliminar (soft delete)
  async delete(id: number): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error in EventService.delete:', error);
      throw error;
    }
  }

  // Actualizar imagen principal
  async updateMainImage(id: number, imageUrl: string): Promise<Event> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .update({ main_image: imageUrl })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in EventService.updateMainImage:', error);
      throw error;
    }
  }

  // Obtener patrocinadores de un evento
  async getEventSponsors(eventId: number): Promise<EventSponsor[]> {
    try {
      const { data, error } = await supabase
        .from(this.sponsorsTable)
        .select('*')
        .eq('event_id', eventId)
        .order('visibility_level', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error in EventService.getEventSponsors:', error);
      throw error;
    }
  }

  // Agregar patrocinador
  async addSponsor(sponsorData: Omit<EventSponsor, 'id' | 'created_at'>): Promise<EventSponsor> {
    try {
      const { data, error } = await supabase
        .from(this.sponsorsTable)
        .insert(sponsorData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in EventService.addSponsor:', error);
      throw error;
    }
  }

  // Helper: generar slug
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
