import { supabase } from '../config/supabase';

export class StorageService {
  private static bucketName = 'product-images';

  /**
   * Sube una imagen al bucket de Supabase
   */
  static async uploadImage(file: Buffer, originalName: string): Promise<string> {
    try {
      // Generar nombre único
      const fileExt = originalName.split('.').pop();
      const fileName = `product-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = fileName;

      // Subir archivo
      const { data, error } = await supabase.storage
        .from(this.bucketName)
        .upload(filePath, file, {
          contentType: this.getContentType(fileExt || ''),
          upsert: false
        });

      if (error) {
        console.error('Error uploading to Supabase:', error);
        throw new Error(`Error al subir imagen: ${error.message}`);
      }

      // Obtener URL pública
      const publicUrl = this.getPublicUrl(filePath);

      return publicUrl;
    } catch (error: any) {
      console.error('Storage service error:', error);
      throw error;
    }
  }

  /**
   * Obtiene la URL pública de un archivo
   */
  static getPublicUrl(filePath: string): string {
    const { data } = supabase.storage
      .from(this.bucketName)
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  /**
   * Elimina una imagen del bucket
   */
  static async deleteImage(imageUrl: string): Promise<void> {
    try {
      // Extraer el nombre del archivo de la URL
      const fileName = imageUrl.split('/').pop();
      if (!fileName) return;

      const { error } = await supabase.storage
        .from(this.bucketName)
        .remove([fileName]);

      if (error) {
        console.error('Error deleting from Supabase:', error);
        throw new Error(`Error al eliminar imagen: ${error.message}`);
      }
    } catch (error: any) {
      console.error('Delete image error:', error);
      throw error;
    }
  }

  /**
   * Obtiene el content type basado en la extensión
   */
  private static getContentType(ext: string): string {
    const types: { [key: string]: string } = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'webp': 'image/webp',
      'gif': 'image/gif'
    };
    return types[ext.toLowerCase()] || 'image/jpeg';
  }
}
