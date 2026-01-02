import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import customerRoutes from './modules/customers/customer.routes';
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/products/product.routes';
import { errorHandler } from './shared/middlewares/errorHandler';
import orderRoutes from './modules/orders/order.routes';
import settingsRoutes from './modules/settings/settings.routes';
import professionalRoutes from './modules/professionals/professional.routes';
import eventRoutes from './modules/events/event.routes';
import uploadRoutes from './modules/upload/upload.routes';


dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:3005', 'http://localhost:4200', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/customers', customerRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/professionals', professionalRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/upload', uploadRoutes);

// Error handler (debe estar al final)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
