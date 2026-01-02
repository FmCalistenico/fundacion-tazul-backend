import { Router } from 'express';
import { AuthController } from './auth.controller';
import { AuthValidator } from './auth.validator';
import { authMiddleware } from '../../shared/middlewares/auth.middleware';

const router = Router();
const authController = new AuthController();
const authValidator = new AuthValidator();

// Rutas públicas
router.post('/register', authValidator.validateRegister, authController.register);
router.post('/login', authValidator.validateLogin, authController.login);
router.post('/verify-token', authController.verifyToken);

// Rutas protegidas (requieren autenticación)
router.get('/profile', authMiddleware, authController.getProfile);

export default router;
