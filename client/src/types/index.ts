export interface User {
  id: string;
  email: string;
  fullName: string;
  collegeName: string;
  collegeDomain: string;
  department: string;
  yearOfStudy: string;
  bio?: string;
  avatarUrl?: string;
  credits: number;
  streakDays: number;
  isVerified: boolean;
  role: 'STUDENT' | 'ADMIN';
  skillsToLearn?: string;
  availabilitySchedule?: string;
  verificationToken?: string;
  createdAt?: string;
  _count?: {
    skills?: number;
    resources?: number;
    exchangesAsTeacher?: number;
    exchangesAsLearner?: number;
    achievements?: number;
    notifications?: number;
    messagesReceived?: number;
  };
}

export interface Skill {
  id: string;
  title: string;
  category: string;
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  description: string;
  learningOutcomes: string;
  hourlyCreditCost: number;
  availability: string;
  tags: string;
  isActive: boolean;
  userId: string;
  user: {
    id: string;
    fullName: string;
    collegeName: string;
    department: string;
    yearOfStudy: string;
    avatarUrl?: string;
    isVerified: boolean;
    bio?: string;
    createdAt?: string;
    skills?: Skill[];
    reviewsReceived?: Review[];
  };
  averageRating: number;
  reviewCount: number;
  completedExchanges: number;
  recommendationScore?: number;
  matchReason?: string;
  createdAt: string;
}

export interface Exchange {
  id: string;
  skillId: string;
  skill: {
    id: string;
    title: string;
    category: string;
    hourlyCreditCost: number;
  };
  learnerId: string;
  learner: {
    id: string;
    fullName: string;
    email: string;
    department: string;
    collegeName: string;
    avatarUrl?: string;
  };
  teacherId: string;
  teacher: {
    id: string;
    fullName: string;
    email: string;
    department: string;
    collegeName: string;
    avatarUrl?: string;
  };
  status: 'PENDING' | 'ACCEPTED' | 'SCHEDULED' | 'COMPLETED' | 'REJECTED' | 'CANCELLED' | 'DISPUTED';
  topic: string;
  notes?: string;
  creditAmount: number;
  createdAt: string;
  updatedAt: string;
  sessionSchedule?: SessionSchedule;
  review?: Review;
  dispute?: Dispute;
}

export interface SessionSchedule {
  id: string;
  exchangeId: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingType: 'ONLINE_MEET' | 'CAMPUS_LIBRARY' | 'STUDENT_CENTER' | 'LAB';
  meetingLocation: string;
  status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
  notes?: string;
}

export interface Review {
  id: string;
  exchangeId: string;
  reviewerId: string;
  reviewer?: {
    fullName: string;
    department: string;
    avatarUrl?: string;
  };
  teacherId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Resource {
  id: string;
  title: string;
  courseCode: string;
  department: string;
  category: 'Notes' | 'Past Papers' | 'Cheatsheet' | 'Lab Manual' | 'Project Guide';
  description: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  downloadsCount: number;
  bookmarksCount?: number;
  uploaderId: string;
  uploader: {
    id: string;
    fullName: string;
    department: string;
    collegeName: string;
    avatarUrl?: string;
  };
  createdAt: string;
}

export interface CreditTransaction {
  id: string;
  senderId?: string;
  sender?: { fullName: string; department: string };
  receiverId: string;
  receiver: { fullName: string; department: string };
  amount: number;
  displayAmount?: string;
  isPositive?: boolean;
  type: 'WELCOME_BONUS' | 'SKILL_EXCHANGE' | 'RESOURCE_REWARD' | 'ADMIN_ADJUSTMENT' | 'DISPUTE_REFUND';
  exchangeId?: string;
  description: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  exchangeId?: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender?: {
    id: string;
    fullName: string;
    avatarUrl?: string;
  };
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'EXCHANGE_REQUEST' | 'EXCHANGE_ACCEPTED' | 'SESSION_REMINDER' | 'CREDIT_RECEIVED' | 'SYSTEM_ALERT';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  iconName: string;
  badgeColor: string;
  points: number;
  unlocked?: boolean;
  unlockedAt?: string;
}

export interface Dispute {
  id: string;
  exchangeId: string;
  filerId: string;
  filer?: { fullName: string; email: string };
  againstId: string;
  against?: { fullName: string; email: string };
  reason: string;
  details: string;
  status: 'OPEN' | 'RESOLVED_REFUNDED' | 'RESOLVED_DISMISSED' | 'RESOLVED_ADJUSTED';
  resolutionNotes?: string;
  createdAt: string;
  exchange?: Exchange;
}

export interface ApprovedDomain {
  id: string;
  domain: string;
  collegeName: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
  createdAt: string;
}
