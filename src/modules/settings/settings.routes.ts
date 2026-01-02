import { Router } from 'express';
import { supabase } from '../../shared/config/supabase';

const router = Router();

/**
 * GET /api/settings/public
 * Obtiene todas las configuraciones públicas del sitio
 */
router.get('/public', async (req, res) => {
  try {
    console.log('📋 Obteniendo configuraciones públicas...');

    const { data, error } = await supabase
      .from('site_settings')
      .select('key, value')
      .eq('is_public', true);

    if (error) {
      console.error('❌ Error obteniendo settings:', error);
      throw error;
    }

    console.log('✅ Settings obtenidos:', data?.length || 0, 'configuraciones');

    res.json({
      success: true,
      data: data || []
    });

  } catch (error: any) {
    console.error('❌ Error en /api/settings/public:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching public settings',
      error: error.message
    });
  }
});

export default router;
