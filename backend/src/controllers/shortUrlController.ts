import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/authMiddleware';

const prisma = new PrismaClient();

export const createShortUrl = async (req: AuthRequest, res: Response) => {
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
        } else {
            const { nanoid } = await import('nanoid');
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
    } catch (error) {
        console.error('Create Short URL error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getShortUrl = async (req: AuthRequest, res: Response) => {
    try {
        const { shortCode } = req.params as { shortCode: string };
        const url = await prisma.shortUrl.findUnique({
            where: { shortCode }
        });

        if (!url) {
            return res.status(404).json({ message: 'URL not found' });
        }

        res.json(url);
    } catch (error) {
        console.error('Get Short URL error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUserLinks = async (req: AuthRequest, res: Response) => {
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
    } catch (error) {
        console.error('Get User Links error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUrlAnalytics = async (req: AuthRequest, res: Response) => {
    try {
        const { shortCode } = req.params as { shortCode: string };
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
    } catch (error) {
        console.error('Get URL Analytics error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getAllLinks = async (req: AuthRequest, res: Response) => {
    try {
        // In a real app, verify req.user.role === 'ADMIN'
        const links = await prisma.shortUrl.findMany({
            orderBy: { createdAt: 'desc' },
            take: 100 // Limit for now
        });
        res.json(links);
    } catch (error) {
        console.error('Get All Links error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const redirectShortUrl = async (req: Request, res: Response): Promise<void> => {
    try {
        const { shortCode } = req.params as { shortCode: string };
        const url = await prisma.shortUrl.findUnique({
            where: { shortCode }
        });

        if (!url) {
            res.status(404).json({ message: 'URL not found' });
            return;
        }

        // Async update clicks (fire and forget or await depending on critical nature)
        const userAgent = req.headers['user-agent'] || 'unknown';
        const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';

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
    } catch (error) {
        console.error('Redirect URL error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
