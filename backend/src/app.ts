import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import shortUrlRoutes from './routes/shortUrlRoutes';
import authRoutes from './routes/auth.routes';

import { redirectShortUrl } from './controllers/shortUrlController';

const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(cookieParser());

app.get('/:shortCode', redirectShortUrl);
app.use('/api/auth', authRoutes);
app.use('/api/urls', shortUrlRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;
