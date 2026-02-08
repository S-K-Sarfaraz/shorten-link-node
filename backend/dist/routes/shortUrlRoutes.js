"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const shortUrlController_1 = require("../controllers/shortUrlController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// POST /api/urls - Create a short URL (Protected)
router.post('/', authMiddleware_1.authenticate, shortUrlController_1.createShortUrl);
// GET /api/urls - Get all links for the authenticated user
router.get('/', authMiddleware_1.authenticate, shortUrlController_1.getUserLinks);
// GET /api/urls/admin/urls - Get all links (Admin) - Mounting precaution: if mounted at /api/urls, this path is /api/urls/admin/urls
// Better to put specific paths before parameterized paths like /:shortCode
router.get('/admin/urls', authMiddleware_1.authenticate, shortUrlController_1.getAllLinks);
// GET /api/urls/:shortCode - Get URL details (Protected)
router.get('/:shortCode', authMiddleware_1.authenticate, shortUrlController_1.getShortUrl);
// GET /api/urls/:shortCode/analytics - Get URL analytics (Protected)
router.get('/:shortCode/analytics', authMiddleware_1.authenticate, shortUrlController_1.getUrlAnalytics);
exports.default = router;
