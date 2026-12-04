import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// POST /api/ai/assistant
router.post('/assistant', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { message } = req.body;
    const user = req.user!;

    if (!message || !message.trim()) {
      res.status(400).json({ message: 'A prompt or query message is required.' });
      return;
    }

    const query = message.trim();
    const queryLower = query.toLowerCase();

    // Check for GEMINI_API_KEY
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (geminiApiKey && geminiApiKey.trim() !== '') {
      try {
        // Fetch campus context
        const availableSkills = await prisma.skill.findMany({
          where: { isActive: true },
          take: 8,
          select: { title: true, category: true, hourlyCreditCost: true, user: { select: { fullName: true } } },
        });

        const systemPrompt = `You are LoopBot, an empathetic, smart peer-learning advisor for Campus Loop at ${user.collegeDomain}.
The student asking is ${user.fullName} (${user.role}). Available skills right now on campus include: ${JSON.stringify(
          availableSkills
        )}.
Recommend suitable peers, study resources, and outline a realistic 3-step learning path to help them achieve their learning goal. Keep the response encouraging, practical, and concise.`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [{ text: `${systemPrompt}\n\nStudent asks: ${query}` }],
                },
              ],
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiData = (await geminiRes.json()) as any;
          const responseText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

          if (responseText) {
            res.json({
              engine: 'gemini',
              engineLabel: 'Google Gemini 1.5 Assistant',
              reply: responseText,
              skills: availableSkills.slice(0, 3),
            });
            return;
          }
        }
      } catch (geminiError) {
        console.warn('Gemini API call failed, falling back to local heuristic engine:', geminiError);
      }
    }

    // LOCAL SMART RECOMMENDATION & KEYWORD-MATCHING HEURISTIC ENGINE
    // We clearly state this uses local search and heuristic algorithms.
    const stopWords = new Set(['i', 'want', 'to', 'learn', 'need', 'help', 'with', 'a', 'the', 'how', 'can', 'find', 'me', 'please', 'for', 'in', 'and', 'or', 'is']);
    const tokens = queryLower
      .split(/[^a-zA-Z0-9+#]+/)
      .filter((t: string) => t.length > 2 && !stopWords.has(t));

    // Search skills matching tokens
    const matchedSkills = await prisma.skill.findMany({
      where: {
        isActive: true,
        OR: [
          ...tokens.map((token: string) => ({ title: { contains: token } })),
          ...tokens.map((token: string) => ({ description: { contains: token } })),
          ...tokens.map((token: string) => ({ tags: { contains: token } })),
          ...tokens.map((token: string) => ({ category: { contains: token } })),
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            department: true,
            avatarUrl: true,
            reviewsReceived: { select: { rating: true } },
          },
        },
      },
      take: 4,
    });

    // Search matching resources
    const matchedResources = await prisma.resource.findMany({
      where: {
        isApproved: true,
        OR: [
          ...tokens.map((token: string) => ({ title: { contains: token } })),
          ...tokens.map((token: string) => ({ courseCode: { contains: token } })),
          ...tokens.map((token: string) => ({ description: { contains: token } })),
        ],
      },
      include: {
        uploader: { select: { fullName: true, department: true } },
      },
      take: 3,
    });

    // Fallbacks if no exact tokens match
    const finalSkills =
      matchedSkills.length > 0
        ? matchedSkills
        : await prisma.skill.findMany({
            where: { isActive: true },
            take: 3,
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  department: true,
                  avatarUrl: true,
                  reviewsReceived: { select: { rating: true } },
                },
              },
            },
            orderBy: { createdAt: 'desc' },
          });

    const finalResources =
      matchedResources.length > 0
        ? matchedResources
        : await prisma.resource.findMany({
            where: { isApproved: true },
            take: 2,
            include: { uploader: { select: { fullName: true } } },
            orderBy: { downloadsCount: 'desc' },
          });

    const topicLabel = tokens.length > 0 ? tokens.slice(0, 2).join(' & ') : 'your chosen topic';

    // Craft structured learning plan
    const replyText = `I analyzed your request for "${query}". Based on peer offerings on campus, here is an action plan to accelerate your learning:

### 🎯 Recommended 3-Step Campus Learning Path:
1. **Connect with a Peer Tutor**: Book an introductory 1-on-1 exchange session with ${
      finalSkills[0]?.user.fullName || 'a top peer'
    } focusing on foundational concepts in ${topicLabel}.
2. **Review Shared Notes & Past Papers**: Download peer-curated course materials from the Campus Loop resource repository to practice key problems.
3. **Practice & Review Swap**: Schedule a follow-up 45-minute code or problem review session, test your comprehension, and solidify your mastery.

Check out the peer mentors and resources matched below!`;

    res.json({
      engine: 'local_heuristic',
      engineLabel: 'Campus Loop Smart Discovery Engine (Local Heuristic)',
      reply: replyText,
      matchedSkills: finalSkills.map((s) => ({
        id: s.id,
        title: s.title,
        category: s.category,
        hourlyCreditCost: s.hourlyCreditCost,
        proficiency: s.proficiency,
        teacherName: s.user.fullName,
        department: s.user.department,
        matchReason: `Matched topic "${topicLabel}" with ${s.user.fullName}'s offering`,
      })),
      matchedResources: finalResources.map((r) => ({
        id: r.id,
        title: r.title,
        courseCode: r.courseCode,
        category: r.category,
      })),
    });
  } catch (error) {
    console.error('AI assistant error:', error);
    res.status(500).json({ message: 'Failed to process assistant request.' });
  }
});

export default router;
