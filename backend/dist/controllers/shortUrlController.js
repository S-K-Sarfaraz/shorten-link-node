"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.redirectShortUrl = exports.getAllLinks = exports.getUrlAnalytics = exports.getUserLinks = exports.getShortUrl = exports.createShortUrl = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const createShortUrl = async (req, res) => {
    try {
        const { originalUrl, customAlias } = req.body;
        const userId = req.user?.id;
        if (!originalUrl) {
            return res.status(400).json({ message: 'Original URL is required' });
        }
        let shortCode = customAlias;
        if (shortCode) {
            const existing = await prisma.shortUrl.findUnique({ where: { shortCode } });
            if (existing) {
                return res.status(409).json({ message: 'Alias already in use' });
            }
        }
        else {
            const { nanoid } = await Promise.resolve().then(() => __importStar(require('nanoid')));
            shortCode = nanoid(6);
            // Ensure uniqueness logic could be improved here (retry loop), but nanoid(6) collision is rare enough for MVP
        }
        const newUrl = await prisma.shortUrl.create({
            data: {
                originalUrl,
                shortCode,
                userId: req.user?.id, // User must be authenticated
            }
        });
        res.status(201).json(newUrl);
    }
    catch (error) {
        console.error('Create Short URL error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.createShortUrl = createShortUrl;
const getShortUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;
        const url = await prisma.shortUrl.findUnique({
            where: { shortCode }
        });
        if (!url) {
            return res.status(404).json({ message: 'URL not found' });
        }
        res.json(url);
    }
    catch (error) {
        console.error('Get Short URL error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getShortUrl = getShortUrl;
const getUserLinks = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const links = await prisma.shortUrl.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(links);
    }
    catch (error) {
        console.error('Get User Links error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getUserLinks = getUserLinks;
const getUrlAnalytics = async (req, res) => {
    try {
        const { shortCode } = req.params;
        const userId = req.user?.id;
        const url = await prisma.shortUrl.findUnique({
            where: { shortCode },
            include: { analytics: { orderBy: { timestamp: 'desc' }, take: 100 } }
        });
        if (!url) {
            return res.status(404).json({ message: 'URL not found' });
        }
        if (url.userId !== userId) {
            return res.status(403).json({ message: 'Unauthorized' });
        }
        res.json(url);
    }
    catch (error) {
        console.error('Get URL Analytics error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getUrlAnalytics = getUrlAnalytics;
const getAllLinks = async (req, res) => {
    try {
        // In a real app, verify req.user.role === 'ADMIN'
        const links = await prisma.shortUrl.findMany({
            orderBy: { createdAt: 'desc' },
            take: 100 // Limit for now
        });
        res.json(links);
    }
    catch (error) {
        console.error('Get All Links error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getAllLinks = getAllLinks;
const redirectShortUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;
        const url = await prisma.shortUrl.findUnique({
            where: { shortCode }
        });
        if (!url) {
            res.status(404).json({ message: 'URL not found' });
            return;
        }
        // Async update clicks (fire and forget or await depending on critical nature)
        const userAgent = req.headers['user-agent'] || 'unknown';
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
        await prisma.$transaction([
            prisma.shortUrl.update({
                where: { id: url.id },
                data: { clicks: { increment: 1 } }
            }),
            prisma.click.create({
                data: {
                    shortUrlId: url.id,
                    userAgent,
                    ipAddress,
                }
            })
        ]);
        res.redirect(url.originalUrl);
    }
    catch (error) {
        console.error('Redirect URL error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.redirectShortUrl = redirectShortUrl;
