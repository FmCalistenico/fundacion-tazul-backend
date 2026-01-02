import { Router } from 'express';
import { ProductController, uploadMiddleware } from './product.controller';
import {
  createProductValidator,
  updateProductValidator,
  productIdValidator,
  listProductsValidator,
  updateStockValidator,
} from './product.validator';
import { authMiddleware } from '../../shared/middlewares/auth.middleware';

const router = Router();
const productController = new ProductController();

// Rutas públicas para la tienda (solo productos activos)
router.get('/public', productController.listPublicProducts);
router.get('/public/:id', productIdValidator, productController.getPublicProduct);

// Rutas públicas (lectura - para admin)
router.get('/', listProductsValidator, productController.listProducts);
router.get('/:id', productIdValidator, productController.getProduct);

// Rutas protegidas (escritura - requieren autenticación)
router.post(
  '/',
  authMiddleware,
  createProductValidator,
  productController.createProduct
);
router.put(
  '/:id',
  authMiddleware,
  updateProductValidator,
  productController.updateProduct
);
router.delete(
  '/:id',
  authMiddleware,
  productIdValidator,
  productController.deleteProduct
);
router.patch(
  '/:id/stock',
  authMiddleware,
  updateStockValidator,
  productController.updateStock
);

// Ruta para subir imagen (protegida con auth)
router.post(
  '/:id/upload-image',
  authMiddleware,
  uploadMiddleware,
  productController.uploadProductImage
);

export default router;
