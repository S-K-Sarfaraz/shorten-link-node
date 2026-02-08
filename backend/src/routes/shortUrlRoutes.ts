import { Router } from 'express';
import { createShortUrl, getShortUrl, getUserLinks, getAllLinks, getUrlAnalytics } from '../controllers/shortUrlController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

// POST /api/urls - Create a short URL (Protected)
router.post('/', authenticate, createShortUrl);

// GET /api/urls - Get all links for the authenticated user
router.get('/', authenticate, getUserLinks);

// GET /api/urls/admin/urls - Get all links (Admin) - Mounting precaution: if mounted at /api/urls, this path is /api/urls/admin/urls
// Better to put specific paths before parameterized paths like /:shortCode
router.get('/admin/urls', authenticate, getAllLinks);

// GET /api/urls/:shortCode - Get URL details (Protected)
router.get('/:shortCode', authenticate, getShortUrl);

// GET /api/urls/:shortCode/analytics - Get URL analytics (Protected)
router.get('/:shortCode/analytics', authenticate, getUrlAnalytics);

export default router;
