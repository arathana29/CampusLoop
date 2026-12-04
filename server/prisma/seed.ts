import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Campus Loop database with realistic data...');

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.report.deleteMany();
  await prisma.dispute.deleteMany();
  await prisma.userAchievement.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.review.deleteMany();
  await prisma.resourceBookmark.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.creditTransaction.deleteMany();
  await prisma.sessionSchedule.deleteMany();
  await prisma.exchange.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.approvedDomain.deleteMany();
  await prisma.user.deleteMany();

  // 1. Approved Domains
  const domains = [
    { domain: 'campus.edu', collegeName: 'Central Campus University' },
    { domain: 'stanford.edu', collegeName: 'Stanford University' },
    { domain: 'mit.edu', collegeName: 'Massachusetts Institute of Technology' },
    { domain: 'berkeley.edu', collegeName: 'UC Berkeley' },
    { domain: 'cmu.edu', collegeName: 'Carnegie Mellon University' },
    { domain: 'student.ac.in', collegeName: 'Indian Institute of Technology' },
  ];

  for (const d of domains) {
    await prisma.approvedDomain.create({ data: d });
  }

  // 2. Achievements
  const achievements = [
    {
      code: 'CAMPUS_VERIFIED',
      title: 'Verified Scholar',
      description: 'Confirmed official college student email address.',
      iconName: 'BadgeCheck',
      badgeColor: '#183D32',
      points: 15,
    },
    {
      code: 'FIRST_SWAP',
      title: 'First Loop',
      description: 'Completed your very first peer skill exchange session.',
      iconName: 'Repeat',
      badgeColor: '#D96B43',
      points: 20,
    },
    {
      code: 'FIRST_SKILL_LISTED',
      title: 'Skill Sharer',
      description: 'Offered your first skill listing to teach fellow students.',
      iconName: 'Sparkles',
      badgeColor: '#8F9E8B',
      points: 10,
    },
    {
      code: 'RESOURCE_SHARER',
      title: 'Campus Contributor',
      description: 'Uploaded high-quality course notes or study guides to the campus repository.',
      iconName: 'BookOpen',
      badgeColor: '#3D755D',
      points: 25,
    },
    {
      code: 'PEER_TUTOR_5',
      title: 'Master Mentor',
      description: 'Taught 5 or more peer learning sessions with positive reviews.',
      iconName: 'Award',
      badgeColor: '#C3562F',
      points: 50,
    },
    {
      code: 'CREDIT_CENTURION',
      title: 'Credit Titan',
      description: 'Accumulated over 100 learning credits through genuine peer growth.',
      iconName: 'Coins',
      badgeColor: '#2C5E4A',
      points: 40,
    },
    {
      code: 'STREAK_MASTER',
      title: 'Consistency Star',
      description: 'Maintained a 5+ day active study engagement streak.',
      iconName: 'Flame',
      badgeColor: '#D96B43',
      points: 30,
    },
  ];

  const achMap: Record<string, string> = {};
  for (const a of achievements) {
    const created = await prisma.achievement.create({ data: a });
    achMap[a.code] = created.id;
  }

  // Password hashes
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('AdminPass123!', salt);
  const studentPassword = await bcrypt.hash('StudentPass123!', salt);
  const tutorPassword = await bcrypt.hash('TutorPass123!', salt);

  // 3. Users
  // Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@campus.edu',
      password: adminPassword,
      fullName: 'Dr. Sarah Sterling',
      collegeName: 'Central Campus University',
      collegeDomain: 'campus.edu',
      department: 'Academic Affairs & Peer Learning',
      yearOfStudy: 'Faculty / Administration',
      bio: 'Campus Loop Lead Administrator overseeing student verified swaps, academic resource integrity, and dispute resolution.',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      credits: 500,
      isVerified: true,
      role: 'ADMIN',
      streakDays: 14,
    },
  });

  // Alex Chen (Demo Student)
  const alex = await prisma.user.create({
    data: {
      email: 'alex.chen@campus.edu',
      password: studentPassword,
      fullName: 'Alex Chen',
      collegeName: 'Central Campus University',
      collegeDomain: 'campus.edu',
      department: 'Computer Science',
      yearOfStudy: 'Junior (3rd Year)',
      bio: 'Passionate full-stack developer, open-source enthusiast, and competitive programmer. Love helping peers conquer Data Structures and React web apps.',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      credits: 85,
      isVerified: true,
      role: 'STUDENT',
      streakDays: 6,
      skillsToLearn: 'Figma UI/UX, French, Calculus III',
      availabilitySchedule: 'Tuesdays & Thursdays 4:00 PM – 8:00 PM, Saturdays 10:00 AM – 2:00 PM',
    },
  });

  // Maya Lin (Demo Mentor / Tutor)
  const maya = await prisma.user.create({
    data: {
      email: 'maya.lin@campus.edu',
      password: tutorPassword,
      fullName: 'Maya Lin',
      collegeName: 'Central Campus University',
      collegeDomain: 'campus.edu',
      department: 'Design & Human-Computer Interaction',
      yearOfStudy: 'Senior (4th Year)',
      bio: 'Product designer focusing on accessible UI systems and intuitive micro-interactions. Taught 12+ students how to build their portfolio case studies.',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      credits: 135,
      isVerified: true,
      role: 'STUDENT',
      streakDays: 8,
      skillsToLearn: 'Python, SQL Databases, Public Speaking',
      availabilitySchedule: 'Mondays & Wednesdays 3:00 PM – 7:00 PM',
    },
  });

  // Jordan Taylor (Math & Data Science)
  const jordan = await prisma.user.create({
    data: {
      email: 'jordan.taylor@campus.edu',
      password: studentPassword,
      fullName: 'Jordan Taylor',
      collegeName: 'Central Campus University',
      collegeDomain: 'campus.edu',
      department: 'Applied Mathematics & Statistics',
      yearOfStudy: 'Sophomore (2nd Year)',
      bio: 'Math olympiad tutor, probability nerd, and aspiring quant researcher. I make linear algebra and calculus click with intuitive geometric visuals.',
      avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
      credits: 70,
      isVerified: true,
      role: 'STUDENT',
      streakDays: 3,
      skillsToLearn: 'React, Machine Learning, Data Structures',
      availabilitySchedule: 'Weekdays after 5:00 PM, Sundays all day',
    },
  });

  // Priya Sharma (Engineering & Physics)
  const priya = await prisma.user.create({
    data: {
      email: 'priya.sharma@campus.edu',
      password: studentPassword,
      fullName: 'Priya Sharma',
      collegeName: 'Central Campus University',
      collegeDomain: 'campus.edu',
      department: 'Electrical & Computer Engineering',
      yearOfStudy: 'Junior (3rd Year)',
      bio: 'Robotics club captain. Embedded systems, circuit analysis, and digital logic design. Always happy to debug breadboards or write clean C/C++.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      credits: 95,
      isVerified: true,
      role: 'STUDENT',
      streakDays: 4,
      skillsToLearn: 'UI/UX Design, French, Financial Modeling',
      availabilitySchedule: 'Wednesdays 2:00 PM – 6:00 PM, Fridays 3:00 PM – 7:00 PM',
    },
  });

  // Lucas Vance (Business & Finance)
  const lucas = await prisma.user.create({
    data: {
      email: 'lucas.vance@campus.edu',
      password: studentPassword,
      fullName: 'Lucas Vance',
      collegeName: 'Central Campus University',
      collegeDomain: 'campus.edu',
      department: 'Finance & Economics',
      yearOfStudy: 'Senior (4th Year)',
      bio: 'Investment club president. DCF modeling, Excel shortcut mastery, and corporate case study prep. Let’s turn raw data into actionable insights.',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      credits: 60,
      isVerified: true,
      role: 'STUDENT',
      streakDays: 2,
      skillsToLearn: 'Python, SQL, Web Scraping',
      availabilitySchedule: 'Mondays & Thursdays 5:00 PM – 9:00 PM',
    },
  });

  // Elena Rostova (Linguistics / Languages - Unverified for Testing)
  const elena = await prisma.user.create({
    data: {
      email: 'elena.rostova@campus.edu',
      password: studentPassword,
      fullName: 'Elena Rostova',
      collegeName: 'Central Campus University',
      collegeDomain: 'campus.edu',
      department: 'Modern Languages & Linguistics',
      yearOfStudy: 'Sophomore (2nd Year)',
      bio: 'Polyglot speaking French, Spanish, Russian, and English. Passionate about accent training and effortless conversational confidence.',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      credits: 50,
      isVerified: false, // Intentionally unverified for testing verification flow!
      verificationToken: '123456',
      role: 'STUDENT',
      streakDays: 1,
      skillsToLearn: 'Full-Stack Development, Data Structures',
      availabilitySchedule: 'Flexible evenings',
    },
  });

  // Award user achievements
  const studentUsers = [alex, maya, jordan, priya, lucas];
  for (const u of studentUsers) {
    await prisma.userAchievement.create({
      data: { userId: u.id, achievementId: achMap['CAMPUS_VERIFIED'] },
    });
  }
  await prisma.userAchievement.create({
    data: { userId: maya.id, achievementId: achMap['FIRST_SWAP'] },
  });
  await prisma.userAchievement.create({
    data: { userId: maya.id, achievementId: achMap['CREDIT_CENTURION'] },
  });
  await prisma.userAchievement.create({
    data: { userId: alex.id, achievementId: achMap['FIRST_SWAP'] },
  });
  await prisma.userAchievement.create({
    data: { userId: alex.id, achievementId: achMap['STREAK_MASTER'] },
  });

  // 4. Skills
  const skillData = [
    {
      userId: alex.id,
      title: 'Data Structures & Algorithms in Python & C++',
      category: 'Programming',
      proficiency: 'Advanced',
      hourlyCreditCost: 20,
      description: 'Master binary trees, dynamic programming, graph traversals, and algorithmic complexity for your coursework and technical internships.',
      learningOutcomes: 'Understand recursion, trees, DP tables, Big-O analysis, and solve medium-level LeetCode problems independently.',
      availability: 'Tuesdays & Thursdays 4-8 PM',
      tags: 'Algorithms, Python, C++, LeetCode, Data Structures, CS201',
    },
    {
      userId: alex.id,
      title: 'Full-Stack React & Node.js Web Development',
      category: 'Programming',
      proficiency: 'Expert',
      hourlyCreditCost: 25,
      description: 'Build real-world full stack applications from scratch using React, TypeScript, Tailwind CSS, and REST API backends.',
      learningOutcomes: 'State management, custom hooks, async API calls, database schemas, and modern responsive UI patterns.',
      availability: 'Saturdays 10 AM - 2 PM',
      tags: 'React, TypeScript, Node.js, Express, Tailwind, Web Dev',
    },
    {
      userId: maya.id,
      title: 'Figma UI/UX Design Systems & Micro-Interactions',
      category: 'Design',
      proficiency: 'Expert',
      hourlyCreditCost: 20,
      description: 'Learn industry-standard Figma auto-layout, design tokens, interactive prototyping, component variants, and polished UI micro-animations.',
      learningOutcomes: 'Build a production-ready component library, master Figma variants, and create high-fidelity clickable prototypes.',
      availability: 'Mondays & Wednesdays 3-7 PM',
      tags: 'Figma, UI Design, UX Research, Design Systems, Wireframing',
    },
    {
      userId: maya.id,
      title: 'Portfolio Review & Case Study Storytelling',
      category: 'Design',
      proficiency: 'Advanced',
      hourlyCreditCost: 15,
      description: 'Get constructive feedback on your design portfolio. Learn how to structure problem-solving narratives that impress design recruiters.',
      learningOutcomes: 'Structure 2 comprehensive case studies, refine typography and layout hierarchy, and prepare for design portfolio walkthroughs.',
      availability: 'Fridays 4-6 PM',
      tags: 'Portfolio, Career, UX Case Study, Presentation, Storytelling',
    },
    {
      userId: jordan.id,
      title: 'Multivariable Calculus & Linear Algebra Intuition',
      category: 'Mathematics',
      proficiency: 'Expert',
      hourlyCreditCost: 15,
      description: 'Demystify partial derivatives, gradients, eigenvalues, vector spaces, and transformations with visual, geometric reasoning.',
      learningOutcomes: 'Visualize matrices as transformations, master line integrals, Green’s Theorem, and eigen-decomposition without memorization.',
      availability: 'Weekdays 5-8 PM',
      tags: 'Calculus, Linear Algebra, Math210, Vectors, Matrices, Derivatives',
    },
    {
      userId: jordan.id,
      title: 'Python for Data Analysis & Statistical Modeling',
      category: 'Programming',
      proficiency: 'Intermediate',
      hourlyCreditCost: 18,
      description: 'Hands-on exploratory data analysis using Pandas, NumPy, Matplotlib, and hypothesis testing with SciPy.',
      learningOutcomes: 'Clean messy datasets, perform statistical regressions, visualize distributions, and draw reproducible insights.',
      availability: 'Sundays 1-5 PM',
      tags: 'Python, Pandas, Data Science, Statistics, NumPy, Jupyter',
    },
    {
      userId: priya.id,
      title: 'Circuit Analysis, Breadboarding & Arduino Robotics',
      category: 'Science',
      proficiency: 'Advanced',
      hourlyCreditCost: 20,
      description: 'Hands-on circuit prototyping, Ohm/Kirchhoff laws, operational amplifiers, microcontrollers, and sensor integration.',
      learningOutcomes: 'Read circuit schematics, solder safely, interface I2C/SPI sensors to Arduino, and build autonomous robotics circuits.',
      availability: 'Wednesdays 2-6 PM',
      tags: 'Circuits, Arduino, Hardware, Electrical, EE101, Robotics',
    },
    {
      userId: lucas.id,
      title: 'Financial Modeling & DCF Valuation in Excel',
      category: 'Business',
      proficiency: 'Advanced',
      hourlyCreditCost: 20,
      description: 'Step-by-step 3-statement financial models, discounted cash flow (DCF) valuations, sensitivity analysis, and keyboard shortcuts.',
      learningOutcomes: 'Forecast revenue and expenses, calculate WACC, build automated DCF models in Excel, and run sensitivity tables.',
      availability: 'Mondays 6-9 PM',
      tags: 'Finance, Excel, Financial Modeling, Valuation, Business, Accounting',
    },
    {
      userId: elena.id,
      title: 'Conversational French & Accent Polish',
      category: 'Languages',
      proficiency: 'Advanced',
      hourlyCreditCost: 15,
      description: 'Break free from textbook memorization. Practice natural conversational rhythm, idioms, and everyday campus/travel dialogue in French.',
      learningOutcomes: 'Gain spontaneous speaking confidence, correct tricky nasal vowels, and master 200+ colloquial Parisian expressions.',
      availability: 'Flexible evenings',
      tags: 'French, Language, Speaking, Accent, French 101, Conversation',
    },
    {
      userId: alex.id,
      title: 'Technical Interview Prep & Mock Coding Rounds',
      category: 'Exam Prep',
      proficiency: 'Advanced',
      hourlyCreditCost: 25,
      description: 'Real-time 45-minute mock technical interview with whiteboard coding, algorithmic breakdown, and targeted behavioral feedback.',
      learningOutcomes: 'Learn how to communicate your thought process out loud, identify edge cases, and negotiate optimal time/space complexity.',
      availability: 'Thursdays 6-8 PM',
      tags: 'Interviews, Mock Interview, Coding, Career, FAANG Prep',
    },
  ];

  const createdSkills: any[] = [];
  for (const s of skillData) {
    const created = await prisma.skill.create({ data: s });
    createdSkills.push(created);
  }

  // 5. Educational Resources
  const resourcesData = [
    {
      title: 'CS201 Data Structures & Algorithms Comprehensive Cheatsheet',
      courseCode: 'CS201',
      department: 'Computer Science',
      category: 'Cheatsheet',
      description: 'Handcrafted 12-page summary of all essential trees, heap implementations, graph algorithms, and time/space complexity matrices.',
      fileName: 'CS201_Data_Structures_Cheatsheet.pdf',
      fileUrl: '/uploads/sample_cs201_cheatsheet.pdf',
      fileSize: 2450000,
      mimeType: 'application/pdf',
      downloadsCount: 42,
      uploaderId: alex.id,
    },
    {
      title: 'MATH210 Multivariable Calculus Midterm & Final Past Papers (with Solutions)',
      courseCode: 'MATH210',
      department: 'Mathematics',
      category: 'Past Papers',
      description: '5 years of solved previous exams including step-by-step vector integration, Lagrange multipliers, and Stokes theorem proofs.',
      fileName: 'MATH210_Solved_Past_Exams.pdf',
      fileUrl: '/uploads/sample_math210_exams.pdf',
      fileSize: 4120000,
      mimeType: 'application/pdf',
      downloadsCount: 68,
      uploaderId: jordan.id,
    },
    {
      title: 'Figma Auto-Layout & Design System Starter Kit v2.0',
      courseCode: 'DES302',
      department: 'Design',
      category: 'Project Guide',
      description: 'Complete UI starter template with color variables, accessible typography scales, 48+ button variants, and modal components.',
      fileName: 'CampusLoop_Figma_Design_System.zip',
      fileUrl: '/uploads/sample_design_system.zip',
      fileSize: 8500000,
      mimeType: 'application/zip',
      downloadsCount: 55,
      uploaderId: maya.id,
    },
    {
      title: 'EE101 Analog Circuits & Op-Amps Laboratory Manual',
      courseCode: 'EE101',
      department: 'Electrical Engineering',
      category: 'Lab Manual',
      description: 'Comprehensive lab walkthrough with oscilloscope calibration tips, circuit diagrams, and LTSpice simulation templates.',
      fileName: 'EE101_OpAmp_Lab_Manual.pdf',
      fileUrl: '/uploads/sample_ee101_lab.pdf',
      fileSize: 3100000,
      mimeType: 'application/pdf',
      downloadsCount: 31,
      uploaderId: priya.id,
    },
    {
      title: 'FIN401 Corporate Valuation & Financial Modeling Framework',
      courseCode: 'FIN401',
      department: 'Finance',
      category: 'Notes',
      description: 'Core lecture notes covering enterprise valuation, discounted cash flow models, LBO fundamentals, and M&A multiples.',
      fileName: 'FIN401_Valuation_Framework.pdf',
      fileUrl: '/uploads/sample_fin401_notes.pdf',
      fileSize: 1800000,
      mimeType: 'application/pdf',
      downloadsCount: 27,
      uploaderId: lucas.id,
    },
  ];

  for (const r of resourcesData) {
    const res = await prisma.resource.create({ data: r });
    // Bookmark one resource for Alex
    if (r.uploaderId !== alex.id) {
      await prisma.resourceBookmark.create({
        data: { userId: alex.id, resourceId: res.id },
      });
    }
  }

  // 6. Exchanges & Peer Reviews
  // Completed Exchange: Alex learned Figma from Maya
  const figmaSkill = createdSkills.find((s) => s.title.includes('Figma'));
  const completedExchange = await prisma.exchange.create({
    data: {
      skillId: figmaSkill.id,
      learnerId: alex.id,
      teacherId: maya.id,
      status: 'COMPLETED',
      topic: 'Design Systems & Responsive Components in Figma',
      notes: 'Focused on creating a mobile navigation header with Auto-Layout variants.',
      creditAmount: 20,
    },
  });

  // Schedule for completed session
  await prisma.sessionSchedule.create({
    data: {
      exchangeId: completedExchange.id,
      scheduledAt: new Date(Date.now() - 48 * 3600 * 1000), // 2 days ago
      durationMinutes: 60,
      meetingType: 'CAMPUS_LIBRARY',
      meetingLocation: 'Central Library, Group Study Pod 3B',
      status: 'COMPLETED',
      notes: 'Great hands-on practice session.',
    },
  });

  // Credit transaction for completed session
  await prisma.creditTransaction.create({
    data: {
      senderId: alex.id,
      receiverId: maya.id,
      amount: 20,
      type: 'SKILL_EXCHANGE',
      exchangeId: completedExchange.id,
      description: 'Skill exchange session: Figma UI/UX Design Systems',
    },
  });

  // Review from Alex for Maya
  await prisma.review.create({
    data: {
      exchangeId: completedExchange.id,
      reviewerId: alex.id,
      teacherId: maya.id,
      rating: 5,
      comment: 'Maya is a phenomenal peer mentor! In just one hour she completely demystified Figma nested auto-layouts. My project UI looks 10x better already.',
    },
  });

  // Upcoming Scheduled Exchange: Jordan learning React from Alex
  const reactSkill = createdSkills.find((s) => s.title.includes('Full-Stack React'));
  const scheduledExchange = await prisma.exchange.create({
    data: {
      skillId: reactSkill.id,
      learnerId: jordan.id,
      teacherId: alex.id,
      status: 'SCHEDULED',
      topic: 'React State Management & Custom Hooks for Stats Dashboard',
      notes: 'Need help building interactive charts using Recharts and React hooks.',
      creditAmount: 25,
    },
  });

  await prisma.sessionSchedule.create({
    data: {
      exchangeId: scheduledExchange.id,
      scheduledAt: new Date(Date.now() + 24 * 3600 * 1000), // Tomorrow
      durationMinutes: 60,
      meetingType: 'ONLINE_MEET',
      meetingLocation: 'https://meet.google.com/cmp-loop-swap',
      status: 'CONFIRMED',
      notes: 'Bring current repository branch and questions.',
    },
  });

  // Pending Exchange Request: Priya requesting DS from Alex
  const dsSkill = createdSkills.find((s) => s.title.includes('Data Structures'));
  await prisma.exchange.create({
    data: {
      skillId: dsSkill.id,
      learnerId: priya.id,
      teacherId: alex.id,
      status: 'PENDING',
      topic: 'Graph Traversal Algorithms (BFS & DFS) before midterm',
      notes: 'Struggling with Dijkstra shortest path and topological sorting.',
      creditAmount: 20,
    },
  });

  // 7. Messages between Alex and Maya
  await prisma.message.create({
    data: {
      senderId: alex.id,
      receiverId: maya.id,
      exchangeId: completedExchange.id,
      content: 'Hey Maya! Thanks again for the Figma session earlier this week. The component library worked seamlessly during my group presentation!',
      isRead: true,
      createdAt: new Date(Date.now() - 36 * 3600 * 1000),
    },
  });

  await prisma.message.create({
    data: {
      senderId: maya.id,
      receiverId: alex.id,
      exchangeId: completedExchange.id,
      content: 'Anytime Alex! Super proud of how cleanly you organized your tokens. If you need feedback on your design portfolio next month, just ping me!',
      isRead: true,
      createdAt: new Date(Date.now() - 35 * 3600 * 1000),
    },
  });

  // 8. Notifications
  await prisma.notification.create({
    data: {
      userId: alex.id,
      title: 'New Exchange Request! 🤝',
      message: 'Priya Sharma requested a peer session on "Graph Traversal Algorithms". Check your exchange queue!',
      type: 'EXCHANGE_REQUEST',
      link: '/dashboard/exchanges',
      isRead: false,
    },
  });

  await prisma.notification.create({
    data: {
      userId: alex.id,
      title: 'Upcoming Session Reminder 📅',
      message: 'Your peer session with Jordan Taylor is scheduled for tomorrow at 4:00 PM.',
      type: 'SESSION_REMINDER',
      link: '/dashboard/exchanges',
      isRead: false,
    },
  });

  // 9. Initial Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: 'SYSTEM_INITIALIZATION',
      entityType: 'CAMPUS',
      details: 'Campus Loop platform initialized with standard academic domain whitelist and peer learning ledger.',
    },
  });

  console.log('✅ Campus Loop database successfully seeded!');
  console.log('----------------------------------------------------');
  console.log('🔑 Demo Credentials for Testing:');
  console.log('   Student: alex.chen@campus.edu     | StudentPass123!');
  console.log('   Tutor:   maya.lin@campus.edu      | TutorPass123!');
  console.log('   Admin:   admin@campus.edu         | AdminPass123!');
  console.log('   Unverified: elena.rostova@campus.edu | StudentPass123!');
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
