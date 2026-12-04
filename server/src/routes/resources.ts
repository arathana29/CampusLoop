import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { prisma } from '../db.js';
import { authenticate, requireVerified, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

// File filter
const allowedExtensions = ['.pdf', '.docx', '.doc', '.pptx', '.ppt', '.txt', '.zip', '.md'];
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Allowed formats: PDF, DOCX, PPTX, TXT, ZIP, MD.'));
    }
  },
});

// GET /api/resources
router.get('/', async (req, res): Promise<void> => {
  try {
    const { q, category, department, page = '1', limit = '12' } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const where: any = { isApproved: true };

    if (category && category !== 'All') {
      where.category = category as string;
    }

    if (department && department !== 'All') {
      where.department = department as string;
    }

    if (q) {
      const searchTerm = (q as string).toLowerCase();
      where.OR = [
        { title: { contains: searchTerm } },
        { courseCode: { contains: searchTerm } },
        { description: { contains: searchTerm } },
        { department: { contains: searchTerm } },
      ];
    }

    const [resources, total] = await Promise.all([
      prisma.resource.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          uploader: {
            select: { id: true, fullName: true, department: true, collegeName: true, avatarUrl: true },
          },
          _count: {
            select: { bookmarks: true },
          },
        },
      }),
      prisma.resource.count({ where }),
    ]);

    res.json({
      resources: resources.map((r) => ({
        ...r,
        bookmarksCount: r._count.bookmarks,
      })),
      pagination: {
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch study resources.' });
  }
});

// POST /api/resources/upload
router.post(
  '/upload',
  authenticate,
  requireVerified,
  upload.single('file'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ message: 'No file uploaded or file rejected by validator.' });
        return;
      }

      const { title, courseCode, department, category, description } = req.body;
      const userId = req.user!.id;

      if (!title || !courseCode || !category) {
        // Clean up uploaded file if missing metadata
        fs.unlinkSync(req.file.path);
        res.status(400).json({ message: 'Title, course code, and category are required.' });
        return;
      }

      // Atomic transaction: create resource + award 10 credits for contributing study material
      const result = await prisma.$transaction(async (tx) => {
        const resource = await tx.resource.create({
          data: {
            title,
            courseCode: courseCode.toUpperCase(),
            department: department || 'General',
            category,
            description: description || 'Peer-shared course study material.',
            fileName: req.file!.originalname,
            fileUrl: `/uploads/${req.file!.filename}`,
            fileSize: req.file!.size,
            mimeType: req.file!.mimetype,
            uploaderId: userId,
            isApproved: true,
          },
        });

        // Award 10 resource contributor credits
        await tx.user.update({
          where: { id: userId },
          data: { credits: { increment: 10 } },
        });

        await tx.creditTransaction.create({
          data: {
            receiverId: userId,
            amount: 10,
            type: 'RESOURCE_REWARD',
            description: `Reward for sharing educational resource: "${title}"`,
          },
        });

        await tx.notification.create({
          data: {
            userId,
            title: '+10 Credits Awarded! 📚',
            message: `Thank you for sharing "${title}". Your contribution earned you 10 campus credits!`,
            type: 'CREDIT_RECEIVED',
            link: `/dashboard/resources`,
          },
        });

        // Achievement check: Resource Sharer
        const resAch = await tx.achievement.findUnique({ where: { code: 'RESOURCE_SHARER' } });
        if (resAch) {
          await tx.userAchievement.upsert({
            where: { userId_achievementId: { userId, achievementId: resAch.id } },
            create: { userId, achievementId: resAch.id },
            update: {},
          });
        }

        return resource;
      });

      res.status(201).json({
        message: 'Resource shared successfully! You earned +10 campus credits.',
        resource: result,
      });
    } catch (error: any) {
      console.error('Resource upload error:', error);
      res.status(500).json({ message: error.message || 'Failed to upload resource.' });
    }
  }
);

// GET /api/resources/:id/download
router.get('/:id/download', async (req, res): Promise<void> => {
  try {
    const { id } = req.params;

    const resource = await prisma.resource.findUnique({ where: { id } });
    if (!resource) {
      res.status(404).json({ message: 'Resource not found.' });
      return;
    }

    // Increment downloads count
    await prisma.resource.update({
      where: { id },
      data: { downloadsCount: { increment: 1 } },
    });

    const filename = path.basename(resource.fileUrl);
    const filePath = path.join(uploadsDir, filename);

    if (fs.existsSync(filePath)) {
      res.download(filePath, resource.fileName);
    } else {
      // If sample seed file doesn't exist on disk, send dynamic sample content
      res.setHeader('Content-Disposition', `attachment; filename="${resource.fileName}"`);
      res.setHeader('Content-Type', 'text/plain');
      res.send(`Campus Loop Resource: ${resource.title}\nCourse: ${resource.courseCode}\nDepartment: ${resource.department}\nDescription: ${resource.description}\n\nShared on Campus Loop — Your Skills. Their Growth. One Campus.`);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to download resource.' });
  }
});

// POST /api/resources/:id/bookmark (Toggle bookmark)
router.post('/:id/bookmark', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const existing = await prisma.resourceBookmark.findUnique({
      where: {
        userId_resourceId: {
          userId,
          resourceId: id,
        },
      },
    });

    if (existing) {
      await prisma.resourceBookmark.delete({ where: { id: existing.id } });
      res.json({ message: 'Bookmark removed.', isBookmarked: false });
    } else {
      await prisma.resourceBookmark.create({
        data: { userId, resourceId: id },
      });
      res.json({ message: 'Resource saved to bookmarks.', isBookmarked: true });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle bookmark.' });
  }
});

// GET /api/resources/my/bookmarks
router.get('/my/bookmarks', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    const bookmarks = await prisma.resourceBookmark.findMany({
      where: { userId },
      include: {
        resource: {
          include: {
            uploader: { select: { fullName: true, department: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ bookmarks: bookmarks.map((b) => b.resource) });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve bookmarks.' });
  }
});

// POST /api/resources/:id/report
router.post('/:id/report', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user!.id;

    if (!reason) {
      res.status(400).json({ message: 'Reason for report is required.' });
      return;
    }

    await prisma.report.create({
      data: {
        reporterId: userId,
        targetType: 'RESOURCE',
        targetId: id,
        reason,
        status: 'PENDING',
      },
    });

    res.json({ message: 'Report submitted. Our campus moderators will review this content.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit report.' });
  }
});

export default router;
