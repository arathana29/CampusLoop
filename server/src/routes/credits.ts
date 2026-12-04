import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/credits/balance
router.get('/balance', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true, streakDays: true },
    });

    // Sum credits earned
    const earnedAggregate = await prisma.creditTransaction.aggregate({
      where: { receiverId: userId },
      _sum: { amount: true },
    });

    // Sum credits spent
    const spentAggregate = await prisma.creditTransaction.aggregate({
      where: { senderId: userId },
      _sum: { amount: true },
    });

    res.json({
      credits: user?.credits ?? 0,
      streakDays: user?.streakDays ?? 1,
      totalEarned: earnedAggregate._sum.amount ?? 0,
      totalSpent: spentAggregate._sum.amount ?? 0,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve credit balance.' });
  }
});

// GET /api/credits/transactions (Ledger history)
router.get('/transactions', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [transactions, total] = await Promise.all([
      prisma.creditTransaction.findMany({
        where: {
          OR: [{ senderId: userId }, { receiverId: userId }],
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
        include: {
          sender: { select: { id: true, fullName: true, department: true } },
          receiver: { select: { id: true, fullName: true, department: true } },
        },
      }),
      prisma.creditTransaction.count({
        where: {
          OR: [{ senderId: userId }, { receiverId: userId }],
        },
      }),
    ]);

    // Format whether this transaction was credit(+) or debit(-) for the user
    const formatted = transactions.map((t) => {
      const isPositive = t.receiverId === userId;
      return {
        ...t,
        isPositive,
        displayAmount: isPositive ? `+${t.amount}` : `-${t.amount}`,
      };
    });

    res.json({
      transactions: formatted,
      pagination: {
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve transaction history.' });
  }
});

// GET /api/credits/leaderboard
router.get('/leaderboard', async (_req, res): Promise<void> => {
  try {
    // Top tutors by completed sessions and rating
    const topTutors = await prisma.user.findMany({
      where: {
        isVerified: true,
        exchangesAsTeacher: { some: { status: 'COMPLETED' } },
      },
      select: {
        id: true,
        fullName: true,
        department: true,
        collegeName: true,
        avatarUrl: true,
        credits: true,
        streakDays: true,
        _count: {
          select: {
            exchangesAsTeacher: { where: { status: 'COMPLETED' } },
            resources: true,
          },
        },
        reviewsReceived: {
          select: { rating: true },
        },
      },
      take: 10,
    });

    const ranked = topTutors.map((user) => {
      const reviews = user.reviewsReceived || [];
      const avgRating =
        reviews.length > 0
          ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1))
          : 5.0;

      return {
        id: user.id,
        fullName: user.fullName,
        department: user.department,
        collegeName: user.collegeName,
        avatarUrl: user.avatarUrl,
        credits: user.credits,
        streakDays: user.streakDays,
        completedSessions: user._count.exchangesAsTeacher,
        sharedResources: user._count.resources,
        avgRating,
      };
    });

    ranked.sort((a, b) => b.completedSessions - a.completedSessions || b.credits - a.credits);

    res.json({ leaderboard: ranked });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve leaderboard.' });
  }
});

export default router;
