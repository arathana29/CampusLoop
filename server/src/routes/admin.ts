import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticate, requireAdmin, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// Apply auth and admin check to all admin routes
router.use(authenticate, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const [
      totalStudents,
      verifiedStudents,
      totalSkills,
      completedExchanges,
      activeExchanges,
      totalResources,
      pendingDisputes,
      pendingReports,
      creditsSum,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'STUDENT', isVerified: true } }),
      prisma.skill.count({ where: { isActive: true } }),
      prisma.exchange.count({ where: { status: 'COMPLETED' } }),
      prisma.exchange.count({ where: { status: { in: ['PENDING', 'ACCEPTED', 'SCHEDULED'] } } }),
      prisma.resource.count({ where: { isApproved: true } }),
      prisma.dispute.count({ where: { status: 'OPEN' } }),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.user.aggregate({ _sum: { credits: true } }),
    ]);

    res.json({
      totalStudents,
      verifiedStudents,
      totalSkills,
      completedExchanges,
      activeExchanges,
      totalResources,
      pendingDisputes,
      pendingReports,
      creditsInCirculation: creditsSum._sum.credits || 0,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch admin stats.' });
  }
});

// GET /api/admin/students
router.get('/students', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { q, verified, page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (verified === 'true') where.isVerified = true;
    if (verified === 'false') where.isVerified = false;

    if (q) {
      const term = (q as string).toLowerCase();
      where.OR = [
        { fullName: { contains: term } },
        { email: { contains: term } },
        { collegeName: { contains: term } },
        { department: { contains: term } },
      ];
    }

    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          collegeName: true,
          collegeDomain: true,
          department: true,
          yearOfStudy: true,
          credits: true,
          isVerified: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              skills: true,
              resources: true,
              exchangesAsTeacher: { where: { status: 'COMPLETED' } },
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      students,
      pagination: {
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch students list.' });
  }
});

// PATCH /api/admin/students/:id/toggle-verify
router.patch('/students/:id/toggle-verify', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user!.id;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      res.status(404).json({ message: 'Student not found.' });
      return;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isVerified: !user.isVerified },
    });

    await prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: updated.isVerified ? 'VERIFY_STUDENT' : 'UNVERIFY_STUDENT',
        entityType: 'USER',
        entityId: id,
        details: `Admin toggled verification for ${user.email} to ${updated.isVerified}`,
      },
    });

    res.json({
      message: `Student verification updated to ${updated.isVerified}.`,
      isVerified: updated.isVerified,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle student verification.' });
  }
});

// POST /api/admin/credits/adjust
router.post('/credits/adjust', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { studentId, amount, reason } = req.body;
    const adminId = req.user!.id;

    if (!studentId || amount === undefined || !reason) {
      res.status(400).json({ message: 'Student ID, adjustment amount, and reason are required.' });
      return;
    }

    const parsedAmount = parseInt(amount, 10);
    if (isNaN(parsedAmount) || parsedAmount === 0) {
      res.status(400).json({ message: 'Amount must be a non-zero integer.' });
      return;
    }

    const student = await prisma.user.findUnique({ where: { id: studentId } });
    if (!student) {
      res.status(404).json({ message: 'Student not found.' });
      return;
    }

    if (student.credits + parsedAmount < 0) {
      res.status(400).json({
        message: `Adjustment would result in negative balance. Current balance: ${student.credits}.`,
      });
      return;
    }

    // Atomic transaction
    const result = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: studentId },
        data: { credits: { increment: parsedAmount } },
      });

      await tx.creditTransaction.create({
        data: {
          receiverId: studentId,
          amount: Math.abs(parsedAmount),
          type: 'ADMIN_ADJUSTMENT',
          description: `Admin adjustment (${parsedAmount > 0 ? '+' : ''}${parsedAmount}): ${reason}`,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: adminId,
          action: 'CREDIT_ADJUSTMENT',
          entityType: 'USER',
          entityId: studentId,
          details: `Adjusted credits by ${parsedAmount} for student ${student.email}. Reason: ${reason}`,
        },
      });

      await tx.notification.create({
        data: {
          userId: studentId,
          title: `Credit Adjustment: ${parsedAmount > 0 ? '+' : ''}${parsedAmount} Credits`,
          message: `Campus administration adjusted your credit balance. Reason: ${reason}`,
          type: 'CREDIT_RECEIVED',
        },
      });

      return updatedUser;
    });

    res.json({
      message: 'Credits adjusted successfully.',
      newBalance: result.credits,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to adjust student credits.' });
  }
});

// GET /api/admin/domains
router.get('/domains', async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const domains = await prisma.approvedDomain.findMany({
      orderBy: { domain: 'asc' },
    });
    res.json({ domains });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch approved domains.' });
  }
});

// POST /api/admin/domains
router.post('/domains', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { domain, collegeName } = req.body;
    const adminId = req.user!.id;

    if (!domain || !collegeName) {
      res.status(400).json({ message: 'Domain and college name are required.' });
      return;
    }

    const cleanDomain = domain.toLowerCase().trim().replace(/^@/, '');

    const newDomain = await prisma.approvedDomain.create({
      data: {
        domain: cleanDomain,
        collegeName: collegeName.trim(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: 'ADD_APPROVED_DOMAIN',
        entityType: 'DOMAIN',
        entityId: newDomain.id,
        details: `Added approved domain ${cleanDomain} for ${collegeName}`,
      },
    });

    res.status(201).json({ message: 'Approved domain added.', domain: newDomain });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add approved domain. May already exist.' });
  }
});

// DELETE /api/admin/domains/:id
router.delete('/domains/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const adminId = req.user!.id;

    const domain = await prisma.approvedDomain.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: 'DELETE_APPROVED_DOMAIN',
        entityType: 'DOMAIN',
        entityId: id,
        details: `Removed approved domain ${domain.domain}`,
      },
    });

    res.json({ message: 'Approved domain removed.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove approved domain.' });
  }
});

// GET /api/admin/disputes
router.get('/disputes', async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const disputes = await prisma.dispute.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        filer: { select: { id: true, fullName: true, email: true } },
        against: { select: { id: true, fullName: true, email: true } },
        exchange: {
          include: {
            skill: { select: { title: true, hourlyCreditCost: true } },
          },
        },
      },
    });
    res.json({ disputes });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve disputes.' });
  }
});

// PATCH /api/admin/disputes/:id/resolve
router.patch('/disputes/:id/resolve', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { resolutionAction, notes } = req.body;
    const adminId = req.user!.id;

    const dispute = await prisma.dispute.findUnique({
      where: { id },
      include: { exchange: true, filer: true, against: true },
    });

    if (!dispute) {
      res.status(404).json({ message: 'Dispute not found.' });
      return;
    }

    await prisma.$transaction(async (tx) => {
      let newStatus = 'RESOLVED_DISMISSED';

      if (resolutionAction === 'REFUND_LEARNER') {
        newStatus = 'RESOLVED_REFUNDED';
        // Refund credits to learner
        await tx.user.update({
          where: { id: dispute.exchange.learnerId },
          data: { credits: { increment: dispute.exchange.creditAmount } },
        });

        await tx.creditTransaction.create({
          data: {
            receiverId: dispute.exchange.learnerId,
            amount: dispute.exchange.creditAmount,
            type: 'DISPUTE_REFUND',
            exchangeId: dispute.exchangeId,
            description: `Refund for disputed session: "${dispute.reason}"`,
          },
        });
      }

      await tx.dispute.update({
        where: { id },
        data: {
          status: newStatus,
          resolutionNotes: notes || `Resolved by admin as ${resolutionAction}`,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: adminId,
          action: 'RESOLVE_DISPUTE',
          entityType: 'DISPUTE',
          entityId: id,
          details: `Dispute resolved as ${newStatus}. Notes: ${notes}`,
        },
      });
    });

    res.json({ message: 'Dispute resolved successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to resolve dispute.' });
  }
});

// GET /api/admin/reports
router.get('/reports', async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { fullName: true, email: true } },
      },
    });
    res.json({ reports });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reports.' });
  }
});

// GET /api/admin/audit-logs
router.get('/audit-logs', async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch audit logs.' });
  }
});

export default router;
