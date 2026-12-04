import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/messages/conversations
router.get('/conversations', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    // Fetch all messages where user was sender or receiver
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: {
          select: { id: true, fullName: true, department: true, avatarUrl: true },
        },
        receiver: {
          select: { id: true, fullName: true, department: true, avatarUrl: true },
        },
      },
    });

    // Group into conversations by peer ID
    const peerMap = new Map<string, any>();

    for (const msg of messages) {
      const peer = msg.senderId === userId ? msg.receiver : msg.sender;
      if (!peerMap.has(peer.id)) {
        peerMap.set(peer.id, {
          peer,
          lastMessage: {
            id: msg.id,
            content: msg.content,
            createdAt: msg.createdAt,
            isSender: msg.senderId === userId,
            isRead: msg.isRead,
          },
          unreadCount: 0,
        });
      }

      if (msg.receiverId === userId && !msg.isRead) {
        const conv = peerMap.get(peer.id);
        conv.unreadCount += 1;
      }
    }

    res.json({ conversations: Array.from(peerMap.values()) });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve conversations.' });
  }
});

// GET /api/messages/:peerId
router.get('/:peerId', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { peerId } = req.params;

    const [peer, messages] = await Promise.all([
      prisma.user.findUnique({
        where: { id: peerId },
        select: {
          id: true,
          fullName: true,
          department: true,
          collegeName: true,
          avatarUrl: true,
          isVerified: true,
        },
      }),
      prisma.message.findMany({
        where: {
          OR: [
            { senderId: userId, receiverId: peerId },
            { senderId: peerId, receiverId: userId },
          ],
        },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    if (!peer) {
      res.status(404).json({ message: 'Peer user not found.' });
      return;
    }

    // Mark messages received from this peer as read
    await prisma.message.updateMany({
      where: {
        senderId: peerId,
        receiverId: userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    res.json({
      peer,
      messages,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve messages.' });
  }
});

// POST /api/messages (Send message)
router.post('/', authenticate, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { receiverId, content, exchangeId } = req.body;
    const senderId = req.user!.id;

    if (!receiverId || !content || !content.trim()) {
      res.status(400).json({ message: 'Receiver ID and content are required.' });
      return;
    }

    const message = await prisma.message.create({
      data: {
        senderId,
        receiverId,
        exchangeId: exchangeId || null,
        content: content.trim(),
      },
      include: {
        sender: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
      },
    });

    // Notify receiver
    await prisma.notification.create({
      data: {
        userId: receiverId,
        title: `Message from ${req.user!.fullName}`,
        message: content.length > 60 ? `${content.substring(0, 60)}...` : content,
        type: 'SYSTEM_ALERT',
        link: `/dashboard/messages?peer=${senderId}`,
      },
    });

    res.status(201).json({ message });
  } catch (error) {
    res.status(500).json({ message: 'Failed to send message.' });
  }
});

export default router;
