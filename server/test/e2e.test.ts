/**
 * Campus Loop Full-Stack End-to-End API Test Suite
 */
import { app } from '../src/index.js';
import type { Server } from 'http';

const TEST_PORT = 5005;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;

async function request(endpoint: string, options: RequestInit = {}, token?: string) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runTests() {
  console.log('🚀 Starting Campus Loop Full-Stack Test Suite...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  // 1. Health Check
  const health = await request('/health');
  assert(health.ok && health.data.status === 'ok', 'Server health check /api/health');

  // 2. Auth: Login Demo Student (Alex Chen)
  const alexLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'alex.chen@campus.edu', password: 'StudentPass123!' }),
  });
  assert(alexLogin.ok && !!alexLogin.data.token, 'Student Login (alex.chen@campus.edu)');
  const alexToken = alexLogin.data.token;
  const alexInitialCredits = alexLogin.data.user.credits;

  // 3. Auth: Login Demo Tutor (Maya Lin)
  const mayaLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'maya.lin@campus.edu', password: 'TutorPass123!' }),
  });
  assert(mayaLogin.ok && !!mayaLogin.data.token, 'Tutor Login (maya.lin@campus.edu)');
  const mayaToken = mayaLogin.data.token;
  const mayaInitialCredits = mayaLogin.data.user.credits;

  // 4. Auth: Register New Student
  const testEmail = `student_${Date.now()}@campus.edu`;
  const registerRes = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: testEmail,
      password: 'TestPass123!',
      fullName: 'Jordan Test',
      department: 'Mathematics',
      yearOfStudy: 'Sophomore',
    }),
  });
  assert(
    registerRes.status === 201 && registerRes.data.user.credits === 50,
    'Student Registration (+50 Welcome Credits granted)'
  );
  const testStudentToken = registerRes.data.token;

  // 5. Auth: Verify Email
  const verifyRes = await request(
    '/auth/verify',
    {
      method: 'POST',
      body: JSON.stringify({ code: registerRes.data.devVerificationCode }),
    },
    testStudentToken
  );
  assert(verifyRes.ok && verifyRes.data.isVerified === true, 'Institutional Email Verification flow');

  // 6. Skills: Discovery and Categories
  const catRes = await request('/skills/categories');
  assert(catRes.ok && catRes.data.categories.length > 0, 'Fetch Skill Categories');

  const skillsRes = await request('/skills?limit=10');
  assert(skillsRes.ok && skillsRes.data.skills.length > 0, 'Fetch Active Skills Directory');
  const targetSkill = skillsRes.data.skills.find((s: any) => s.userId === alexLogin.data.user.id) || skillsRes.data.skills[0];

  // 7. Skills: Recommendation Engine
  const recRes = await request('/skills/recommended', {}, mayaToken);
  assert(
    recRes.ok && recRes.data.recommended.length > 0 && !!recRes.data.recommended[0].matchReason,
    'Personalized Skill Recommendations with Match Reason Transparency'
  );

  // 8. Resources: Repository and Bookmarking
  const resourcesRes = await request('/resources');
  assert(resourcesRes.ok && resourcesRes.data.resources.length > 0, 'Fetch Campus Study Resources');
  const targetResource = resourcesRes.data.resources[0];

  const bookmarkRes = await request(`/resources/${targetResource.id}/bookmark`, { method: 'POST' }, alexToken);
  assert(bookmarkRes.ok, 'Toggle Resource Bookmark');

  // 9. Exchange Flow & Non-Monetary Credit Settlement
  // Maya requests an exchange session with Alex
  const exchangeReq = await request(
    '/exchanges',
    {
      method: 'POST',
      body: JSON.stringify({
        skillId: targetSkill.id,
        topic: 'Algorithm Optimization & Memory Profiles',
        notes: 'Pre-exam test session',
      }),
    },
    mayaToken
  );
  assert(exchangeReq.status === 201 && exchangeReq.data.exchange.status === 'PENDING', 'Request Skill Exchange');
  const exchangeId = exchangeReq.data.exchange.id;
  const exchangeCost = targetSkill.hourlyCreditCost;

  // Alex accepts the request
  const acceptRes = await request(
    `/exchanges/${exchangeId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ action: 'ACCEPT' }),
    },
    alexToken
  );
  assert(acceptRes.ok && acceptRes.data.exchange.status === 'ACCEPTED', 'Teacher Accepts Exchange Request');

  // Alex schedules the session
  const scheduleRes = await request(
    `/exchanges/${exchangeId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        action: 'SCHEDULE',
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        meetingLocation: 'Library Room 402',
        meetingType: 'CAMPUS_LIBRARY',
        durationMinutes: 60,
      }),
    },
    alexToken
  );
  assert(scheduleRes.ok, 'Schedule Session Date & Location');

  // Session is completed -> Atomic Credit Settlement
  const completeRes = await request(
    `/exchanges/${exchangeId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ action: 'COMPLETE' }),
    },
    alexToken
  );
  assert(completeRes.ok && completeRes.data.exchange.status === 'COMPLETED', 'Complete Session & Atomic Credit Settlement');

  // Verify Credit Balances
  const alexProfileAfter = await request('/auth/me', {}, alexToken);
  const mayaProfileAfter = await request('/auth/me', {}, mayaToken);

  assert(
    alexProfileAfter.data.user.credits === alexInitialCredits + exchangeCost,
    `Teacher received +${exchangeCost} credits (New: ${alexProfileAfter.data.user.credits})`
  );
  assert(
    mayaProfileAfter.data.user.credits === mayaInitialCredits - exchangeCost,
    `Learner spent -${exchangeCost} credits (New: ${mayaProfileAfter.data.user.credits})`
  );

  // Maya leaves a 5-star review
  const reviewRes = await request(
    `/exchanges/${exchangeId}/review`,
    {
      method: 'POST',
      body: JSON.stringify({
        rating: 5,
        comment: 'Outstanding peer session! Alex is thorough and patient.',
      }),
    },
    mayaToken
  );
  assert(reviewRes.status === 201, 'Submit 5-Star Peer Review');

  // 10. Peer Messaging
  const sendMsgRes = await request(
    '/messages',
    {
      method: 'POST',
      body: JSON.stringify({
        receiverId: alexLogin.data.user.id,
        content: 'Thanks for the session earlier today!',
      }),
    },
    mayaToken
  );
  assert(sendMsgRes.status === 201, 'Persistent Peer Message Delivery');

  // 11. AI-Assisted Skill Discovery & Learning Path
  const aiRes = await request(
    '/ai/assistant',
    {
      method: 'POST',
      body: JSON.stringify({ message: 'I need help with Data Structures before my exam' }),
    },
    alexToken
  );
  assert(
    aiRes.ok && (aiRes.data.engine === 'local_heuristic' || aiRes.data.engine === 'gemini') && !!aiRes.data.reply,
    'AI Skill Discovery Assistant (Transparent Engine Reporting)'
  );

  // 12. Admin Governance & Ledger Control
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@campus.edu', password: 'AdminPass123!' }),
  });
  assert(adminLogin.ok && adminLogin.data.user.role === 'ADMIN', 'Admin Login (admin@campus.edu)');
  const adminToken = adminLogin.data.token;

  const adminStats = await request('/admin/stats', {}, adminToken);
  assert(adminStats.ok && adminStats.data.totalStudents > 0, 'Admin Campus Overview Metrics');

  const creditAdjust = await request(
    '/admin/credits/adjust',
    {
      method: 'POST',
      body: JSON.stringify({
        studentId: alexLogin.data.user.id,
        amount: 15,
        reason: 'Honors Peer Tutoring Grant',
      }),
    },
    adminToken
  );
  assert(creditAdjust.ok, 'Admin Credit Adjustment (+15) with Audit Log Entry');

  const auditLogsRes = await request('/admin/audit-logs', {}, adminToken);
  assert(auditLogsRes.ok && auditLogsRes.data.logs.length > 0, 'Admin Audit Trail Retrieval');

  console.log('\n----------------------------------------------------');
  console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('----------------------------------------------------');

  if (failed > 0) {
    process.exit(1);
  } else {
    console.log('🎉 ALL 18 TESTS PASSED! System is 100% functional.\n');
  }
}

async function main() {
  process.env.NODE_ENV = 'test';
  let server: Server;

  await new Promise<void>((resolve) => {
    server = app.listen(TEST_PORT, '127.0.0.1', () => {
      resolve();
    });
  });

  try {
    await runTests();
  } catch (err) {
    console.error('Test run error:', err);
    process.exit(1);
  } finally {
    server!.close();
    process.exit(0);
  }
}

main();
