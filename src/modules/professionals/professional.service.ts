import { supabase } from '../../shared/config/supabase';
import { Professional, ProfessionalCreateDTO, ProfessionalUpdateDTO } from './professional.model';

export class ProfessionalService {
  private tableName = 'professionals';

  // Obtener todos los profesionales (admin)
  async getAll(params?: { page?: number; limit?: number }): Promise<{ data: Professional[]; total: number }> {
    try {
      const page = params?.page || 1;
      const limit = params?.limit || 100;
      const offset = (page - 1) * limit;

      // Contar total
      const { count } = await supabase
        .from(this.tableName)
        .select('*', { count: 'exact', head: true });

      // Obtener datos
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        data: data || [],
        total: count || 0
      };
    } catch (error: any) {
      console.error('Error in ProfessionalService.getAll:', error);
      throw error;
    }
  }

  // Obtener profesionales públicos (solo verificados y activos)
  async getPublic(params?: { profile_type?: string }): Promise<Professional[]> {
    try {
      let query = supabase
        .from(this.tableName)
        .select('*')
        .eq('is_verified', true)
        .eq('is_active', true);

      if (params?.profile_type) {
        query = query.eq('profile_type', params.profile_type);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error in ProfessionalService.getPublic:', error);
      throw error;
    }
  }

  // Obtener por ID
  async getById(id: number): Promise<Professional | null> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in ProfessionalService.getById:', error);
      throw error;
    }
  }

  // Crear profesional
  async create(professionalData: ProfessionalCreateDTO): Promise<Professional> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .insert({
          ...professionalData,
          is_verified: false,
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in ProfessionalService.create:', error);
      throw error;
    }
  }

  // Actualizar profesional
  async update(id: number, professionalData: ProfessionalUpdateDTO): Promise<Professional> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .update(professionalData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in ProfessionalService.update:', error);
      throw error;
    }
  }

  // Eliminar (soft delete - marcar como inactivo)
  async delete(id: number): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error in ProfessionalService.delete:', error);
      throw error;
    }
  }

  // Verificar profesional
  async verify(id: number, verified: boolean): Promise<Professional> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .update({ is_verified: verified })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in ProfessionalService.verify:', error);
      throw error;
    }
  }

  // Subir imagen de perfil
  async updateProfileImage(id: number, imageUrl: string): Promise<Professional> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .update({ profile_image: imageUrl })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error in ProfessionalService.updateProfileImage:', error);
      throw error;
    }
  }
}
