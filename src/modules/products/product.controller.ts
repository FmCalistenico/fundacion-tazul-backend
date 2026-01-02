import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import multer from 'multer';
import { ProductService } from './product.service';
import {
  ProductCreateDTO,
  ProductUpdateDTO,
  ProductListQuery,
} from './product.model';
import { StorageService } from '../../shared/utils/storage.service';
import { supabase } from '../../shared/config/supabase';

export class ProductController {
  private productService: ProductService;

  constructor() {
    this.productService = new ProductService();
  }

  listProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const query: ProductListQuery = {
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
        search: req.query.search as string,
        minPrice: req.query.minPrice
          ? parseFloat(req.query.minPrice as string)
          : undefined,
        maxPrice: req.query.maxPrice
          ? parseFloat(req.query.maxPrice as string)
          : undefined,
        inStock: req.query.inStock === 'true' ? true : undefined,
      };

      const result = await this.productService.listProducts(query);

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  getProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const id = parseInt(req.params.id);
      const product = await this.productService.getProductById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  };

  createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const productData: ProductCreateDTO = req.body;
      const newProduct = await this.productService.createProduct(productData);

      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: newProduct,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('already exists')) {
          return res.status(409).json({
            success: false,
            message: error.message,
          });
        }
        if (error.message.includes('must be a positive')) {
          return res.status(400).json({
            success: false,
            message: error.message,
          });
        }
      }
      next(error);
    }
  };

  updateProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const id = parseInt(req.params.id);
      const productData: ProductUpdateDTO = req.body;

      const updatedProduct = await this.productService.updateProduct(
        id,
        productData
      );

      res.status(200).json({
        success: true,
        message: 'Product updated successfully',
        data: updatedProduct,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Product not found') {
          return res.status(404).json({
            success: false,
            message: error.message,
          });
        }
        if (error.message.includes('already exists')) {
          return res.status(409).json({
            success: false,
            message: error.message,
          });
        }
        if (error.message.includes('must be a positive')) {
          return res.status(400).json({
            success: false,
            message: error.message,
          });
        }
      }
      next(error);
    }
  };

  deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const id = parseInt(req.params.id);
      await this.productService.deleteProduct(id);

      res.status(200).json({
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Product not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }
      next(error);
    }
  };

  updateStock = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const id = parseInt(req.params.id);
      const { quantity } = req.body;

      const updatedProduct = await this.productService.updateStock(
        id,
        quantity
      );

      res.status(200).json({
        success: true,
        message: 'Stock updated successfully',
        data: updatedProduct,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Product not found') {
          return res.status(404).json({
            success: false,
            message: error.message,
          });
        }
        if (error.message === 'Insufficient stock') {
          return res.status(400).json({
            success: false,
            message: error.message,
          });
        }
      }
      next(error);
    }
  };

  // Métodos públicos para la tienda
  listPublicProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const products = await this.productService.listPublicProducts();

      res.status(200).json({
        success: true,
        data: products,
      });
    } catch (error) {
      next(error);
    }
  };

  getPublicProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const id = parseInt(req.params.id);
      const product = await this.productService.getPublicProductById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found or not available',
        });
      }

      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  };

  // Método para subir imagen
  uploadProductImage = async (req: any, res: Response, next: NextFunction) => {
    try {
      console.log('='.repeat(50));
      console.log('📸 UPLOAD IMAGE REQUEST');
      console.log('Product ID:', req.params.id);
      console.log('File received:', req.file ? 'YES' : 'NO');

      if (req.file) {
        console.log('File details:', {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size
        });
      }

      if (!req.file) {
        console.error('❌ No file in request');
        return res.status(400).json({
          success: false,
          message: 'No image file provided'
        });
      }

      const productId = parseInt(req.params.id);

      // PASO 1: Verificar que el producto existe
      console.log('🔍 Verificando que el producto existe...');
      const { data: existingProduct, error: checkError } = await supabase
        .from('products')
        .select('id, image_url')
        .eq('id', productId)
        .maybeSingle();

      if (checkError) {
        console.error('❌ Error verificando producto:', checkError);
        return res.status(500).json({
          success: false,
          message: 'Error checking product',
          error: checkError.message
        });
      }

      if (!existingProduct) {
        console.error('❌ Producto no encontrado con ID:', productId);
        return res.status(404).json({
          success: false,
          message: `Product with ID ${productId} not found`
        });
      }

      console.log('✅ Producto encontrado:', existingProduct);

      // PASO 2: Eliminar imagen antigua si existe
      if (existingProduct.image_url && existingProduct.image_url.trim() !== '') {
        console.log('🗑️ Eliminando imagen antigua:', existingProduct.image_url);
        try {
          await StorageService.deleteImage(existingProduct.image_url);
          console.log('✅ Imagen antigua eliminada');
        } catch (err: any) {
          console.warn('⚠️ No se pudo eliminar imagen antigua:', err.message);
          // Continuar de todas formas
        }
      }

      // PASO 3: Subir nueva imagen a Storage
      console.log('📤 Subiendo imagen a Supabase Storage...');
      const fileExtension = req.file.originalname.split('.').pop() || 'jpg';
      const fileName = `product-${productId}-${Date.now()}.${fileExtension}`;

      let imageUrl: string;
      try {
        imageUrl = await StorageService.uploadImage(
          req.file.buffer,
          fileName
        );
        console.log('✅ Imagen subida correctamente a Storage');
        console.log('🔗 URL pública:', imageUrl);
      } catch (uploadError: any) {
        console.error('❌ Error subiendo a Storage:', uploadError);
        return res.status(500).json({
          success: false,
          message: 'Error uploading to storage',
          error: uploadError.message
        });
      }

      // PASO 4: Actualizar producto en la base de datos
      console.log('💾 Actualizando producto en base de datos...');
      const { data: updatedProduct, error: updateError } = await supabase
        .from('products')
        .update({ image_url: imageUrl })
        .eq('id', productId)
        .select()
        .maybeSingle();

      if (updateError) {
        console.error('❌ Error actualizando producto:', updateError);

        // ROLLBACK: Eliminar la imagen que acabamos de subir
        console.log('⏪ Haciendo rollback: eliminando imagen subida...');
        try {
          await StorageService.deleteImage(imageUrl);
          console.log('✅ Rollback exitoso: imagen eliminada');
        } catch (deleteErr: any) {
          console.error('⚠️ No se pudo hacer rollback:', deleteErr.message);
        }

        return res.status(500).json({
          success: false,
          message: 'Error updating product in database',
          error: updateError.message
        });
      }

      if (!updatedProduct) {
        console.error('❌ No se retornó el producto actualizado');
        return res.status(500).json({
          success: false,
          message: 'Product update returned no data'
        });
      }

      console.log('✅ Producto actualizado exitosamente');
      console.log('📦 Producto:', updatedProduct);
      console.log('='.repeat(50));

      res.json({
        success: true,
        message: 'Image uploaded successfully',
        data: {
          image_url: imageUrl,
          product: updatedProduct
        }
      });

    } catch (error: any) {
      console.error('='.repeat(50));
      console.error('❌ EXCEPCIÓN NO CONTROLADA EN UPLOAD');
      console.error('Tipo de error:', error.constructor.name);
      console.error('Mensaje:', error.message);
      console.error('Stack:', error.stack);
      console.error('='.repeat(50));

      res.status(500).json({
        success: false,
        message: 'Unexpected error uploading image',
        error: error.message
      });
    }
  };
}

// Configurar multer para memoria (no guardar en disco)
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido. Solo JPG, PNG y WEBP.'));
    }
  }
});

export const uploadMiddleware = upload.single('image');
