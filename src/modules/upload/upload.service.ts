import { supabase } from '../../shared/config/supabase';

export class UploadService {
  // Usar el mismo bucket que StorageService
  // Asegúrate de que este bucket existe en Supabase Storage y tiene las políticas correctas
  private static bucketName = 'product-images'; // Ajustar al nombre de tu bucket en Supabase si es diferente

  /**
   * Sube una imagen al bucket de Supabase
   * @param file - Buffer del archivo
   * @param folder - Carpeta destino ('products', 'events', 'professionals')
   * @param originalName - Nombre original del archivo
   * @returns URL pública de la imagen
   */
  static async uploadImage(
    file: Buffer,
    folder: 'products' | 'events' | 'professionals',
    originalName: string
  ): Promise<string> {
    try {
      // Generar nombre único
      const fileExt = originalName.split('.').pop() || 'jpg';
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const fileName = `${folder}/${timestamp}-${randomString}.${fileExt}`;

      // Subir archivo
      const { data, error } = await supabase.storage
        .from(this.bucketName)
        .upload(fileName, file, {
          contentType: this.getContentType(fileExt),
          upsert: false,
          cacheControl: '3600',
        });

      if (error) {
        console.error('Error uploading to Supabase:', error);
        throw new Error(`Error al subir imagen: ${error.message}`);
      }

      // Obtener URL pública
      const { data: urlData } = supabase.storage
        .from(this.bucketName)
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (error: any) {
      console.error('Upload service error:', error);
      throw error;
    }
  }

  /**
   * Elimina una imagen del bucket
   * @param imageUrl - URL completa de la imagen
   */
  static async deleteImage(imageUrl: string): Promise<void> {
    try {
      if (!imageUrl) {
        throw new Error('URL de imagen no proporcionada');
      }

      // Extraer el path del archivo de la URL
      // La URL de Supabase tiene formato: https://[project].supabase.co/storage/v1/object/public/[bucket]/[path]
      const urlParts = imageUrl.split('/');
      const bucketIndex = urlParts.findIndex(part => part === 'public');
      if (bucketIndex === -1 || bucketIndex >= urlParts.length - 1) {
        throw new Error('URL de imagen inválida');
      }

      const filePath = urlParts.slice(bucketIndex + 2).join('/'); // Saltar 'public' y el nombre del bucket

      const { error } = await supabase.storage
        .from(this.bucketName)
        .remove([filePath]);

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
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
    };
    return types[ext.toLowerCase()] || 'image/jpeg';
  }
}

