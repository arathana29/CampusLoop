import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticate, requireVerified, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/skills
// Public or authenticated list with search, filter, and sorting
router.get('/', async (req, res): Promise<void> => {
  try {
    const {
      q,
      category,
      proficiency,
      maxCredits,
      minRating,
      sort = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const where: any = {
      isActive: true,
    };

    if (category && category !== 'All') {
      where.category = category as string;
    }

    if (proficiency && proficiency !== 'All') {
      where.proficiency = proficiency as string;
    }

    if (maxCredits) {
      where.hourlyCreditCost = { lte: parseInt(maxCredits as string, 10) };
    }

    if (q) {
      const searchTerm = (q as string).toLowerCase();
      where.OR = [
        { title: { contains: searchTerm } },
        { description: { contains: searchTerm } },
        { tags: { contains: searchTerm } },
        { learningOutcomes: { contains: searchTerm } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'cost_asc') {
      orderBy = { hourlyCreditCost: 'asc' };
    } else if (sort === 'cost_desc') {
      orderBy = { hourlyCreditCost: 'desc' };
    } else if (sort === 'oldest') {
      orderBy = { createdAt: 'asc' };
    }

    const [skills, total] = await Promise.all([
      prisma.skill.findMany({
        where,
        skip,
        take: limitNum,
        orderBy,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              collegeName: true,
              department: true,
              yearOfStudy: true,
              avatarUrl: true,
              isVerified: true,
              reviewsReceived: {
                select: { rating: true, comment: true, createdAt: true },
              },
            },
          },
          _count: {
            select: { exchanges: { where: { status: 'COMPLETED' } } },
          },
        },
      }),
      prisma.skill.count({ where }),
    ]);

    // Enhance skills with average rating
    const enhancedSkills = skills.map((skill) => {
      const reviews = skill.user.reviewsReceived || [];
      const avgRating =
        reviews.length > 0
          ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1))
          : 5.0; // Fresh default high or unrated

      return {
        ...skill,
        averageRating: avgRating,
        reviewCount: reviews.length,
        completedExchanges: skill._count.exchanges,
      };
    });

    // If sorting by rating, do in-memory sort
    if (sort === 'rating') {
      enhancedSkills.sort((a, b) => b.averageRating - a.averageRating);
    }

    res.json({
      skills: enhancedSkills,
      pagination: {
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error) {
    console.error('Skills fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch skills.' });
  }
});

// GET /api/skills/categories
router.get('/categories', async (_req, res): Promise<void> => {
  try {
    const categories = [
      { name: 'Programming & CS', icon: 'Code', slug: 'Programming' },
      { name: 'Design & UX', icon: 'Palette', slug: 'Design' },
      { name: 'Mathematics & Stats', icon: 'Calculator', slug: 'Mathematics' },
      { name: 'Science & Engineering', icon: 'Atom', slug: 'Science' },
      { name: 'Languages & Writing', icon: 'Globe', slug: 'Languages' },
      { name: 'Business & Finance', icon: 'Briefcase', slug: 'Business' },
      { name: 'Music & Arts', icon: 'Music', slug: 'Music' },
      { name: 'Exam & Interview Prep', icon: 'GraduationCap', slug: 'Exam Prep' },
    ];

    const counts = await prisma.skill.groupBy({
      by: ['category'],
      _count: { id: true },
      where: { isActive: true },
    });

    const countsMap = new Map(counts.map((c) => [c.category, c._count.id]));

    const result = categories.map((cat) => ({
      ...cat,
      count: countsMap.get(cat.slug) || 0,
    }));

    res.json({ categories: result });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch categories.' });
  }
});

// GET /api/skills/recommended
// Personalized recommendation engine explaining match reasons
router.get('/recommended', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const currentUserId = req.user!.id;
    const user = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: {
        department: true,
        collegeDomain: true,
        skillsToLearn: true,
        availabilitySchedule: true,
      },
    });

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    const learningKeywords = (user.skillsToLearn || '')
      .toLowerCase()
      .split(/[,;\s]+/)
      .map((k) => k.trim())
      .filter((k) => k.length > 2);

    // Fetch active skills excluding current user
    const candidateSkills = await prisma.skill.findMany({
      where: {
        isActive: true,
        userId: { not: currentUserId },
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            collegeName: true,
            department: true,
            yearOfStudy: true,
            avatarUrl: true,
            isVerified: true,
            reviewsReceived: { select: { rating: true } },
          },
        },
        _count: {
          select: { exchanges: { where: { status: 'COMPLETED' } } },
        },
      },
      take: 20,
    });

    // Score and rank candidates
    const scoredSkills = candidateSkills.map((skill) => {
      let score = 20; // baseline
      const reasons: string[] = [];

      const reviews = skill.user.reviewsReceived || [];
      const avgRating =
        reviews.length > 0
          ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
          : 4.8;

      // 1. Keyword match with user's skillsToLearn
      const skillText = `${skill.title} ${skill.description} ${skill.tags} ${skill.category}`.toLowerCase();
      const matchedKeywords = learningKeywords.filter((kw) => skillText.includes(kw));

      if (matchedKeywords.length > 0) {
        score += 45 + matchedKeywords.length * 10;
        reasons.push(`Direct match for your interest in "${matchedKeywords.join(', ')}"`);
      }

      // 2. Department or Campus match
      if (skill.user.department && skill.user.department === user.department) {
        score += 25;
        reasons.push(`Shared Department: ${user.department}`);
      }

      // 3. High Rating match
      if (avgRating >= 4.7 && reviews.length >= 1) {
        score += 20;
        reasons.push(`Top-rated peer mentor (${avgRating.toFixed(1)}★ rating)`);
      } else if (skill._count.exchanges >= 3) {
        score += 15;
        reasons.push(`Active tutor with ${skill._count.exchanges} completed swaps`);
      }

      // Default reason fallback if none
      if (reasons.length === 0) {
        reasons.push(`Popular ${skill.category} skill on campus`);
      }

      return {
        ...skill,
        averageRating: Number(avgRating.toFixed(1)),
        reviewCount: reviews.length,
        completedExchanges: skill._count.exchanges,
        recommendationScore: score,
        matchReason: reasons.join(' • '),
      };
    });

    // Sort by recommendation score descending
    scoredSkills.sort((a, b) => b.recommendationScore - a.recommendationScore);

    res.json({ recommended: scoredSkills.slice(0, 6) });
  } catch (error) {
    console.error('Recommendation engine error:', error);
    res.status(500).json({ message: 'Failed to generate recommendations.' });
  }
});

// GET /api/skills/:id
router.get('/:id', async (req, res): Promise<void> => {
  try {
    const { id } = req.params;

    const skill = await prisma.skill.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            collegeName: true,
            collegeDomain: true,
            department: true,
            yearOfStudy: true,
            bio: true,
            avatarUrl: true,
            isVerified: true,
            createdAt: true,
            skills: {
              where: { id: { not: id }, isActive: true },
              take: 3,
            },
            reviewsReceived: {
              include: {
                reviewer: {
                  select: { fullName: true, department: true, avatarUrl: true },
                },
              },
              orderBy: { createdAt: 'desc' },
              take: 5,
            },
          },
        },
        _count: {
          select: { exchanges: { where: { status: 'COMPLETED' } } },
        },
      },
    });

    if (!skill) {
      res.status(404).json({ message: 'Skill listing not found.' });
      return;
    }

    const reviews = skill.user.reviewsReceived || [];
    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1))
        : 5.0;

    res.json({
      skill: {
        ...skill,
        averageRating: avgRating,
        reviewCount: reviews.length,
        completedExchanges: skill._count.exchanges,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve skill details.' });
  }
});

// POST /api/skills (Create skill - authenticated & verified)
router.post('/', authenticate, requireVerified, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      title,
      category,
      proficiency,
      description,
      learningOutcomes,
      hourlyCreditCost = 15,
      availability,
      tags,
    } = req.body;

    if (!title || !category || !proficiency || !description || !learningOutcomes) {
      res.status(400).json({ message: 'Title, category, proficiency, description, and outcomes are required.' });
      return;
    }

    const creditCost = Math.max(5, Math.min(100, parseInt(hourlyCreditCost, 10) || 15));

    const skill = await prisma.skill.create({
      data: {
        title,
        category,
        proficiency,
        description,
        learningOutcomes,
        hourlyCreditCost: creditCost,
        availability: availability || 'Flexible / As agreed',
        tags: Array.isArray(tags) ? tags.join(', ') : (tags || ''),
        userId: req.user!.id,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            department: true,
          },
        },
      },
    });

    // Check achievement for first skill listed
    const userSkillsCount = await prisma.skill.count({ where: { userId: req.user!.id } });
    if (userSkillsCount === 1) {
      const tutorAch = await prisma.achievement.findUnique({ where: { code: 'FIRST_SKILL_LISTED' } });
      if (tutorAch) {
        await prisma.userAchievement.upsert({
          where: {
            userId_achievementId: {
              userId: req.user!.id,
              achievementId: tutorAch.id,
            },
          },
          create: {
            userId: req.user!.id,
            achievementId: tutorAch.id,
          },
          update: {},
        });
      }
    }

    res.status(201).json({
      message: 'Skill listing published successfully!',
      skill,
    });
  } catch (error) {
    console.error('Skill creation error:', error);
    res.status(500).json({ message: 'Failed to publish skill listing.' });
  }
});

// PUT /api/skills/:id (Update skill)
router.put('/:id', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.skill.findUnique({ where: { id } });

    if (!existing) {
      res.status(404).json({ message: 'Skill not found.' });
      return;
    }

    if (existing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ message: 'Unauthorized to modify this skill.' });
      return;
    }

    const {
      title,
      category,
      proficiency,
      description,
      learningOutcomes,
      hourlyCreditCost,
      availability,
      tags,
      isActive,
    } = req.body;

    const updated = await prisma.skill.update({
      where: { id },
      data: {
        title,
        category,
        proficiency,
        description,
        learningOutcomes,
        hourlyCreditCost: hourlyCreditCost !== undefined ? Math.max(5, parseInt(hourlyCreditCost, 10)) : undefined,
        availability,
        tags: Array.isArray(tags) ? tags.join(', ') : tags,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined,
      },
    });

    res.json({
      message: 'Skill updated successfully.',
      skill: updated,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update skill.' });
  }
});

// DELETE /api/skills/:id
router.delete('/:id', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const existing = await prisma.skill.findUnique({ where: { id } });

    if (!existing) {
      res.status(404).json({ message: 'Skill not found.' });
      return;
    }

    if (existing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ message: 'Unauthorized to delete this skill.' });
      return;
    }

    await prisma.skill.delete({ where: { id } });

    res.json({ message: 'Skill listing deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete skill.' });
  }
});

export default router;
