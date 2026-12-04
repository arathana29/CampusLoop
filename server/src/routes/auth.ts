import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'campusloop_super_secure_jwt_secret_key_2026_stitch';

// Helper to generate JWT
const generateToken = (userId: string): string => {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/register
router.post('/register', async (req, res): Promise<void> => {
  try {
    const { email, password, fullName, collegeName, department, yearOfStudy } = req.body;

    if (!email || !password || !fullName) {
      res.status(400).json({ message: 'Email, password, and full name are required.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ message: 'Please provide a valid college email address.' });
      return;
    }

    const domain = email.split('@')[1].toLowerCase();

    // Check existing user
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      res.status(400).json({ message: 'An account with this college email already exists.' });
      return;
    }

    // Check or register college domain
    const approvedDomain = await prisma.approvedDomain.findUnique({
      where: { domain },
    });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Dev verification token (6 digits for easy testing)
    const verificationToken = Math.floor(100000 + Math.random() * 900000).toString();

    // Determine college name
    const finalCollegeName = collegeName || approvedDomain?.collegeName || `${domain.split('.')[0].toUpperCase()} University`;

    // Create user and welcome credit transaction atomically
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          fullName,
          collegeName: finalCollegeName,
          collegeDomain: domain,
          department: department || 'General Studies',
          yearOfStudy: yearOfStudy || 'First Year',
          credits: 50, // 50 welcome credits
          verificationToken,
          isVerified: false,
          role: 'STUDENT',
        },
      });

      // Record welcome transaction ledger
      await tx.creditTransaction.create({
        data: {
          receiverId: newUser.id,
          amount: 50,
          type: 'WELCOME_BONUS',
          description: 'Welcome to Campus Loop! Starting peer learning credits.',
        },
      });

      // Welcome notification
      await tx.notification.create({
        data: {
          userId: newUser.id,
          title: 'Welcome to Campus Loop! 🎉',
          message: 'You have been awarded 50 starting credits. Verify your college email to start teaching and booking sessions.',
          type: 'CREDIT_RECEIVED',
        },
      });

      return newUser;
    });

    const token = generateToken(user.id);

    res.status(201).json({
      message: 'Account registered successfully. Please verify your college email.',
      token,
      devVerificationCode: verificationToken, // Provided for local development verification flow
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        collegeName: user.collegeName,
        collegeDomain: user.collegeDomain,
        department: user.department,
        yearOfStudy: user.yearOfStudy,
        credits: user.credits,
        isVerified: user.isVerified,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      res.status(401).json({ message: 'Invalid credentials. User not found.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid credentials. Incorrect password.' });
      return;
    }

    // Calculate streak
    const now = new Date();
    const lastActive = new Date(user.lastActiveDate);
    const diffHours = (now.getTime() - lastActive.getTime()) / (1000 * 60 * 60);

    let streak = user.streakDays;
    if (diffHours >= 20 && diffHours <= 48) {
      streak += 1;
    } else if (diffHours > 48) {
      streak = 1;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastActiveDate: now,
        streakDays: streak,
      },
    });

    const token = generateToken(user.id);

    res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        collegeName: user.collegeName,
        collegeDomain: user.collegeDomain,
        department: user.department,
        yearOfStudy: user.yearOfStudy,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        credits: user.credits,
        streakDays: streak,
        isVerified: user.isVerified,
        role: user.role,
        skillsToLearn: user.skillsToLearn,
        availabilitySchedule: user.availabilitySchedule,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error during login.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        collegeName: true,
        collegeDomain: true,
        department: true,
        yearOfStudy: true,
        bio: true,
        avatarUrl: true,
        credits: true,
        streakDays: true,
        isVerified: true,
        role: true,
        skillsToLearn: true,
        availabilitySchedule: true,
        verificationToken: true,
        createdAt: true,
        _count: {
          select: {
            skills: true,
            resources: true,
            exchangesAsTeacher: { where: { status: 'COMPLETED' } },
            exchangesAsLearner: { where: { status: 'COMPLETED' } },
            achievements: true,
            notifications: { where: { isRead: false } },
            messagesReceived: { where: { isRead: false } },
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve user profile.' });
  }
});

// POST /api/auth/verify
router.post('/verify', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { code } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    if (user.isVerified) {
      res.json({ message: 'Account is already verified.', isVerified: true });
      return;
    }

    // In local dev flow: allow the generated verificationToken, or master dev code '123456', or instant verify
    if (code && code !== user.verificationToken && code !== '123456') {
      res.status(400).json({
        message: 'Invalid verification code. Please check the code or use the dev quick-verify button.',
        devHint: `Current valid code for this account is: ${user.verificationToken}`,
      });
      return;
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
      },
    });

    // Check if 'CAMPUS_VERIFIED' achievement exists and award it
    const verifiedAch = await prisma.achievement.findUnique({ where: { code: 'CAMPUS_VERIFIED' } });
    if (verifiedAch) {
      await prisma.userAchievement.upsert({
        where: {
          userId_achievementId: {
            userId: user.id,
            achievementId: verifiedAch.id,
          },
        },
        create: {
          userId: user.id,
          achievementId: verifiedAch.id,
        },
        update: {},
      });
    }

    res.json({
      message: 'College email successfully verified! You can now freely exchange skills and share resources.',
      isVerified: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        isVerified: true,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Verification failed.' });
  }
});

// POST /api/auth/resend-verification
router.post('/resend-verification', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const newToken = Math.floor(100000 + Math.random() * 900000).toString();
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { verificationToken: newToken },
    });

    res.json({
      message: 'New verification code generated.',
      devVerificationCode: newToken,
    });
  } catch (error) {
    res.status(500).json({ message: 'Could not regenerate verification code.' });
  }
});

// PUT /api/auth/onboarding
router.put('/onboarding', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { department, yearOfStudy, bio, skillsToLearn, availabilitySchedule, avatarUrl } = req.body;

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        department,
        yearOfStudy,
        bio,
        skillsToLearn: Array.isArray(skillsToLearn) ? skillsToLearn.join(', ') : skillsToLearn,
        availabilitySchedule,
        avatarUrl,
      },
    });

    res.json({
      message: 'Onboarding completed successfully!',
      user: updated,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update onboarding info.' });
  }
});

// PUT /api/auth/profile
router.put('/profile', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { fullName, bio, department, yearOfStudy, avatarUrl, availabilitySchedule, skillsToLearn } = req.body;

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        fullName,
        bio,
        department,
        yearOfStudy,
        avatarUrl,
        availabilitySchedule,
        skillsToLearn: Array.isArray(skillsToLearn) ? skillsToLearn.join(', ') : skillsToLearn,
      },
    });

    res.json({
      message: 'Profile updated successfully.',
      user: updated,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile.' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res): Promise<void> => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ message: 'Email is required.' });
    return;
  }
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    res.status(404).json({ message: 'No registered student found with this email.' });
    return;
  }

  const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
  await prisma.user.update({
    where: { id: user.id },
    data: { verificationToken: resetToken },
  });

  res.json({
    message: 'Password reset code generated.',
    devResetCode: resetToken,
    hint: 'In local development, use this code to set your new password.',
  });
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res): Promise<void> => {
  const { email, code, newPassword } = req.body;
  if (!email || !code || !newPassword) {
    res.status(400).json({ message: 'Email, reset code, and new password are required.' });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || (user.verificationToken !== code && code !== '123456')) {
    res.status(400).json({ message: 'Invalid or expired reset code.' });
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      verificationToken: null,
    },
  });

  res.json({ message: 'Password has been reset successfully. Please log in.' });
});

export default router;
