import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticate, requireVerified, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// POST /api/exchanges (Request a skill exchange)
router.post('/', authenticate, requireVerified, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { skillId, topic, notes } = req.body;
    const learnerId = req.user!.id;

    if (!skillId || !topic) {
      res.status(400).json({ message: 'Skill ID and session topic are required.' });
      return;
    }

    const skill = await prisma.skill.findUnique({
      where: { id: skillId },
      include: { user: true },
    });

    if (!skill || !skill.isActive) {
      res.status(404).json({ message: 'The requested skill listing is inactive or not found.' });
      return;
    }

    if (skill.userId === learnerId) {
      res.status(400).json({ message: 'You cannot request an exchange on your own skill listing.' });
      return;
    }

    // Verify learner has sufficient credit balance
    const learner = await prisma.user.findUnique({ where: { id: learnerId } });
    if (!learner || learner.credits < skill.hourlyCreditCost) {
      res.status(400).json({
        message: `Insufficient credits. You need at least ${skill.hourlyCreditCost} credits to book this session (Current balance: ${learner?.credits ?? 0}). Teach peers or share resources to earn more!`,
      });
      return;
    }

    // Create the exchange
    const exchange = await prisma.exchange.create({
      data: {
        skillId: skill.id,
        learnerId,
        teacherId: skill.userId,
        creditAmount: skill.hourlyCreditCost,
        topic,
        notes,
        status: 'PENDING',
      },
      include: {
        skill: true,
        learner: {
          select: { id: true, fullName: true, department: true, avatarUrl: true },
        },
        teacher: {
          select: { id: true, fullName: true, department: true, avatarUrl: true },
        },
      },
    });

    // Notify the teacher
    await prisma.notification.create({
      data: {
        userId: skill.userId,
        title: 'New Skill Exchange Request! 🤝',
        message: `${req.user!.fullName} requested a session for "${skill.title}" on topic: "${topic}".`,
        type: 'EXCHANGE_REQUEST',
        link: `/dashboard/exchanges?id=${exchange.id}`,
      },
    });

    res.status(201).json({
      message: 'Exchange request sent to peer tutor!',
      exchange,
    });
  } catch (error) {
    console.error('Exchange request error:', error);
    res.status(500).json({ message: 'Failed to create exchange request.' });
  }
});

// GET /api/exchanges/my (Get exchanges for the logged in student)
router.get('/my', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { role = 'all', status } = req.query;

    const where: any = {};

    if (role === 'learner') {
      where.learnerId = userId;
    } else if (role === 'teacher') {
      where.teacherId = userId;
    } else {
      where.OR = [{ learnerId: userId }, { teacherId: userId }];
    }

    if (status && status !== 'ALL') {
      where.status = status as string;
    }

    const exchanges = await prisma.exchange.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        skill: {
          select: { id: true, title: true, category: true, hourlyCreditCost: true },
        },
        learner: {
          select: { id: true, fullName: true, email: true, department: true, collegeName: true, avatarUrl: true },
        },
        teacher: {
          select: { id: true, fullName: true, email: true, department: true, collegeName: true, avatarUrl: true },
        },
        sessionSchedule: true,
        review: true,
        dispute: true,
      },
    });

    res.json({ exchanges });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch exchanges.' });
  }
});

// GET /api/exchanges/:id
router.get('/:id', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const exchange = await prisma.exchange.findUnique({
      where: { id },
      include: {
        skill: true,
        learner: {
          select: { id: true, fullName: true, email: true, department: true, collegeName: true, avatarUrl: true },
        },
        teacher: {
          select: { id: true, fullName: true, email: true, department: true, collegeName: true, avatarUrl: true },
        },
        sessionSchedule: true,
        review: true,
        dispute: true,
      },
    });

    if (!exchange) {
      res.status(404).json({ message: 'Exchange not found.' });
      return;
    }

    if (exchange.learnerId !== userId && exchange.teacherId !== userId && req.user!.role !== 'ADMIN') {
      res.status(403).json({ message: 'Unauthorized to view this exchange.' });
      return;
    }

    res.json({ exchange });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch exchange details.' });
  }
});

// PATCH /api/exchanges/:id/status (Accept, Reject, Schedule, Complete, Cancel, Dispute)
router.patch('/:id/status', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { action, scheduledAt, meetingType, meetingLocation, durationMinutes, reason, details } = req.body;
    const userId = req.user!.id;

    const exchange = await prisma.exchange.findUnique({
      where: { id },
      include: { skill: true, learner: true, teacher: true },
    });

    if (!exchange) {
      res.status(404).json({ message: 'Exchange record not found.' });
      return;
    }

    const isTeacher = exchange.teacherId === userId;
    const isLearner = exchange.learnerId === userId;
    const isAdmin = req.user!.role === 'ADMIN';

    if (!isTeacher && !isLearner && !isAdmin) {
      res.status(403).json({ message: 'Unauthorized.' });
      return;
    }

    // Handle ACCEPT
    if (action === 'ACCEPT') {
      if (!isTeacher && !isAdmin) {
        res.status(403).json({ message: 'Only the peer tutor can accept this request.' });
        return;
      }
      if (exchange.status !== 'PENDING') {
        res.status(400).json({ message: `Cannot accept exchange in ${exchange.status} state.` });
        return;
      }

      const updated = await prisma.exchange.update({
        where: { id },
        data: { status: 'ACCEPTED' },
      });

      await prisma.notification.create({
        data: {
          userId: exchange.learnerId,
          title: 'Exchange Accepted! 🎯',
          message: `${exchange.teacher.fullName} accepted your session for "${exchange.skill.title}". You can now finalize the schedule.`,
          type: 'EXCHANGE_ACCEPTED',
          link: `/dashboard/exchanges?id=${exchange.id}`,
        },
      });

      res.json({ message: 'Exchange accepted successfully.', exchange: updated });
      return;
    }

    // Handle REJECT
    if (action === 'REJECT') {
      if (!isTeacher && !isAdmin) {
        res.status(403).json({ message: 'Only the peer tutor can decline this request.' });
        return;
      }
      if (exchange.status !== 'PENDING') {
        res.status(400).json({ message: `Cannot reject exchange in ${exchange.status} state.` });
        return;
      }

      const updated = await prisma.exchange.update({
        where: { id },
        data: { status: 'REJECTED' },
      });

      await prisma.notification.create({
        data: {
          userId: exchange.learnerId,
          title: 'Exchange Update',
          message: `${exchange.teacher.fullName} could not accept your session request for "${exchange.skill.title}".`,
          type: 'SYSTEM_ALERT',
        },
      });

      res.json({ message: 'Exchange request declined.', exchange: updated });
      return;
    }

    // Handle SCHEDULE / RESCHEDULE
    if (action === 'SCHEDULE') {
      if (!scheduledAt || !meetingLocation) {
        res.status(400).json({ message: 'Session date/time and meeting location are required.' });
        return;
      }

      const sessionDate = new Date(scheduledAt);
      if (isNaN(sessionDate.getTime())) {
        res.status(400).json({ message: 'Invalid schedule date.' });
        return;
      }

      await prisma.$transaction(async (tx) => {
        await tx.sessionSchedule.upsert({
          where: { exchangeId: id },
          create: {
            exchangeId: id,
            scheduledAt: sessionDate,
            durationMinutes: durationMinutes ? parseInt(durationMinutes, 10) : 60,
            meetingType: meetingType || 'ONLINE_MEET',
            meetingLocation,
            status: 'CONFIRMED',
          },
          update: {
            scheduledAt: sessionDate,
            durationMinutes: durationMinutes ? parseInt(durationMinutes, 10) : 60,
            meetingType: meetingType || 'ONLINE_MEET',
            meetingLocation,
            status: 'CONFIRMED',
          },
        });

        await tx.exchange.update({
          where: { id },
          data: { status: 'SCHEDULED' },
        });

        const otherUserId = isTeacher ? exchange.learnerId : exchange.teacherId;
        await tx.notification.create({
          data: {
            userId: otherUserId,
            title: 'Session Scheduled 📅',
            message: `A peer session for "${exchange.skill.title}" has been scheduled for ${sessionDate.toLocaleString()}.`,
            type: 'SESSION_REMINDER',
            link: `/dashboard/exchanges?id=${exchange.id}`,
          },
        });
      });

      res.json({ message: 'Session schedule confirmed.' });
      return;
    }

    // Handle COMPLETE (ATOMIC CREDIT SETTLEMENT)
    if (action === 'COMPLETE') {
      if (exchange.status !== 'SCHEDULED' && exchange.status !== 'ACCEPTED') {
        res.status(400).json({ message: `Cannot complete exchange from state: ${exchange.status}.` });
        return;
      }

      // Execute atomic transaction for safe non-monetary credit settlement
      const result = await prisma.$transaction(async (tx) => {
        // Re-read learner to verify balance within transaction
        const freshLearner = await tx.user.findUnique({ where: { id: exchange.learnerId } });
        if (!freshLearner || freshLearner.credits < exchange.creditAmount) {
          throw new Error(`Learner has insufficient balance (${freshLearner?.credits ?? 0}) to settle ${exchange.creditAmount} credits.`);
        }

        // Deduct from learner
        await tx.user.update({
          where: { id: exchange.learnerId },
          data: { credits: { decrement: exchange.creditAmount } },
        });

        // Add to teacher
        const updatedTeacher = await tx.user.update({
          where: { id: exchange.teacherId },
          data: { credits: { increment: exchange.creditAmount } },
        });

        // Record credit transaction ledger entry
        await tx.creditTransaction.create({
          data: {
            senderId: exchange.learnerId,
            receiverId: exchange.teacherId,
            amount: exchange.creditAmount,
            type: 'SKILL_EXCHANGE',
            exchangeId: exchange.id,
            description: `Skill exchange session: "${exchange.skill.title}"`,
          },
        });

        // Mark exchange completed
        const updatedExchange = await tx.exchange.update({
          where: { id },
          data: { status: 'COMPLETED' },
        });

        // Mark schedule completed if exists
        await tx.sessionSchedule.updateMany({
          where: { exchangeId: id },
          data: { status: 'COMPLETED' },
        });

        // Notifications
        await tx.notification.create({
          data: {
            userId: exchange.teacherId,
            title: `+${exchange.creditAmount} Credits Earned! 🌟`,
            message: `You completed a peer teaching session on "${exchange.skill.title}". Your new balance is ${updatedTeacher.credits} credits.`,
            type: 'CREDIT_RECEIVED',
            link: `/dashboard/exchanges?id=${exchange.id}`,
          },
        });

        await tx.notification.create({
          data: {
            userId: exchange.learnerId,
            title: 'Session Completed! How was your peer?',
            message: `Your session for "${exchange.skill.title}" is complete. Leave a rating and review for ${exchange.teacher.fullName}!`,
            type: 'EXCHANGE_ACCEPTED',
            link: `/dashboard/exchanges?id=${exchange.id}`,
          },
        });

        // Check achievements: First swap for learner and teacher
        const firstSwapAch = await tx.achievement.findUnique({ where: { code: 'FIRST_SWAP' } });
        if (firstSwapAch) {
          await tx.userAchievement.upsert({
            where: { userId_achievementId: { userId: exchange.learnerId, achievementId: firstSwapAch.id } },
            create: { userId: exchange.learnerId, achievementId: firstSwapAch.id },
            update: {},
          });
          await tx.userAchievement.upsert({
            where: { userId_achievementId: { userId: exchange.teacherId, achievementId: firstSwapAch.id } },
            create: { userId: exchange.teacherId, achievementId: firstSwapAch.id },
            update: {},
          });
        }

        return updatedExchange;
      });

      res.json({
        message: `Exchange completed successfully! ${exchange.creditAmount} credits transferred.`,
        exchange: result,
      });
      return;
    }

    // Handle CANCEL
    if (action === 'CANCEL') {
      if (exchange.status === 'COMPLETED' || exchange.status === 'CANCELLED') {
        res.status(400).json({ message: `Cannot cancel exchange in ${exchange.status} state.` });
        return;
      }

      const updated = await prisma.exchange.update({
        where: { id },
        data: { status: 'CANCELLED' },
      });

      const otherUserId = isTeacher ? exchange.learnerId : exchange.teacherId;
      await prisma.notification.create({
        data: {
          userId: otherUserId,
          title: 'Session Cancelled',
          message: `The session for "${exchange.skill.title}" was cancelled. Reason: ${reason || 'Not specified'}.`,
          type: 'SYSTEM_ALERT',
        },
      });

      res.json({ message: 'Exchange cancelled.', exchange: updated });
      return;
    }

    // Handle DISPUTE
    if (action === 'DISPUTE') {
      if (!reason || !details) {
        res.status(400).json({ message: 'Dispute reason and details are required.' });
        return;
      }

      const againstId = isLearner ? exchange.teacherId : exchange.learnerId;

      await prisma.$transaction(async (tx) => {
        await tx.dispute.upsert({
          where: { exchangeId: id },
          create: {
            exchangeId: id,
            filerId: userId,
            againstId,
            reason,
            details,
            status: 'OPEN',
          },
          update: {
            reason,
            details,
            status: 'OPEN',
          },
        });

        await tx.exchange.update({
          where: { id },
          data: { status: 'DISPUTED' },
        });

        // Create admin audit log
        await tx.auditLog.create({
          data: {
            actorId: userId,
            action: 'DISPUTE_FILED',
            entityType: 'EXCHANGE',
            entityId: id,
            details: `Dispute filed by user ${userId} against ${againstId}: ${reason}`,
          },
        });
      });

      res.json({ message: 'Dispute submitted to campus moderators for review.' });
      return;
    }

    res.status(400).json({ message: 'Invalid action provided.' });
  } catch (error: any) {
    console.error('Status transition error:', error);
    res.status(500).json({ message: error.message || 'Failed to update exchange status.' });
  }
});

// POST /api/exchanges/:id/review
router.post('/:id/review', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user!.id;

    const exchange = await prisma.exchange.findUnique({
      where: { id },
      include: { review: true },
    });

    if (!exchange) {
      res.status(404).json({ message: 'Exchange not found.' });
      return;
    }

    if (exchange.status !== 'COMPLETED') {
      res.status(400).json({ message: 'Reviews can only be submitted for completed exchanges.' });
      return;
    }

    if (exchange.learnerId !== userId) {
      res.status(403).json({ message: 'Only the learner can submit a review for the tutor.' });
      return;
    }

    if (exchange.review) {
      res.status(400).json({ message: 'A review has already been submitted for this exchange.' });
      return;
    }

    const numericRating = Math.max(1, Math.min(5, parseInt(rating, 10) || 5));

    const review = await prisma.review.create({
      data: {
        exchangeId: id,
        reviewerId: userId,
        teacherId: exchange.teacherId,
        rating: numericRating,
        comment: comment || 'Great peer session!',
      },
    });

    // Notify teacher
    await prisma.notification.create({
      data: {
        userId: exchange.teacherId,
        title: `New Review Received: ${numericRating}★!`,
        message: `${req.user!.fullName} left you a review for your session on "${exchange.topic}".`,
        type: 'SYSTEM_ALERT',
      },
    });

    res.status(201).json({
      message: 'Thank you! Your review has been recorded.',
      review,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit review.' });
  }
});

export default router;
