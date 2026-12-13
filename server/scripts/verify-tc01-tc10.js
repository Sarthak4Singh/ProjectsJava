/**
 * Automated End-to-End Quality Assurance Test Suite (TC-01 through TC-10)
 * Verifies every functional, AI, media, and OWASP tenant-isolation contract
 * documented in Chapter 5 (Table 5.5) of the Project Report.
 */

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:5173/api';

const assert = (condition, msg) => {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
};

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runSuite() {
  console.log(`\nRunning End-to-End QA Matrix (TC-01 to TC-10) against ${BASE_URL}\n`);
  const uniqueEmailA = `qa_user_a_${Date.now()}@glbitm.ac.in`;
  const uniqueEmailB = `qa_user_b_${Date.now()}@glbitm.ac.in`;

  // TC-01: Register new user with valid email/password
  const tc01 = await request('/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'QA Candidate A',
      email: uniqueEmailA,
      password: 'Password@123',
    }),
  });
  assert(tc01.status === 201 && tc01.data.token, 'TC-01 expected 201 Created + JWT');
  assert(!tc01.data.user.password, 'TC-01 user payload must omit password hash');
  const tokenA = tc01.data.token;
  console.log('✅ TC-01 PASS: Register new user -> 201 Created + JWT issued');

  // TC-02: Register with duplicate email address
  const tc02 = await request('/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Duplicate User',
      email: uniqueEmailA,
      password: 'Password@123',
    }),
  });
  assert(tc02.status === 400, 'TC-02 expected HTTP 400 on duplicate email');
  console.log('✅ TC-02 PASS: Duplicate email rejected cleanly with HTTP 400');

  // TC-03: Access /api/resumes/create without JWT
  const tc03 = await request('/resumes/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Unauthorized Attempt' }),
  });
  assert(tc03.status === 401, 'TC-03 expected HTTP 401 without Bearer token');
  console.log('✅ TC-03 PASS: Protected route blocked without JWT (HTTP 401)');

  // Create resume for User A & register User B to probe IDOR (TC-04)
  const createA = await request('/resumes/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({ title: 'User A Private Resume' }),
  });
  assert(createA.status === 201, 'Resume creation for User A failed');
  const resumeIdA = createA.data.resume._id;

  const regB = await request('/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'QA Candidate B',
      email: uniqueEmailB,
      password: 'Password@123',
    }),
  });
  const tokenB = regB.data.token;

  const tc04 = await request(`/resumes/get/${resumeIdA}`, {
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  assert(tc04.status === 404, 'TC-04 expected HTTP 404 on cross-tenant IDOR probe');
  console.log('✅ TC-04 PASS: Cross-tenant IDOR blocked with strict HTTP 404 isolation');

  // TC-05: Upload multi-section legacy PDF resume text
  const legacyText = `Rohit Verma
Full Stack Developer
rohit.verma@example.com | +91 98765 11223 | Greater Noida, UP
linkedin.com/in/rohitverma | github.com/rohitverma

SUMMARY
Software developer experienced in React.js, Node.js, MongoDB, and Docker.

EXPERIENCE
Software Engineer Intern | CloudWorks India | Jan 2026 - Jun 2026
• Built REST APIs with Express and MongoDB.

PROJECTS
Smart Campus Tracker | React, Node.js, MongoDB
Developed real-time attendance and event portal.

EDUCATION
GLBITM, Greater Noida
B.Tech in Information Technology | 2027
CGPA: 8.5 / 10

SKILLS
React.js, Node.js, Express.js, MongoDB, Docker, JavaScript, Git, AWS`;

  const tc05 = await request('/ai/upload-resume', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({ resumeText: legacyText, title: 'Imported Legacy CV' }),
  });
  assert(
    tc05.status === 200 &&
      tc05.data.resume?.personal_info?.email === 'rohit.verma@example.com' &&
      tc05.data.resume?.skills?.length >= 5,
    'TC-05 expected populated structured JSON fields'
  );
  const importedResumeId = tc05.data.resumeId;
  console.log('✅ TC-05 PASS: Multi-section PDF text extracted & mapped to schema');

  // TC-06: Trigger AI Enhance on Professional Summary
  const tc06 = await request('/ai/enhance-pro-sum', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      userContent:
        'I am a web developer who knows React and Node. Looking for a software engineer job to build websites.',
    }),
  });
  assert(
    tc06.status === 200 && tc06.data.enhancedContent?.length > 80,
    'TC-06 expected polished executive summary'
  );
  console.log('✅ TC-06 PASS: Executive summary AI enhancement verified');

  // TC-07: Trigger AI Enhance on Work Experience bullets
  const tc07 = await request('/ai/enhance-job-desc', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      userContent:
        'Worked on a machine learning model for customer churn using Python and pandas.',
    }),
  });
  assert(
    tc07.status === 200 && tc07.data.enhancedContent?.startsWith('• '),
    'TC-07 expected CAR action-verb bullet output'
  );
  console.log('✅ TC-07 PASS: Work experience CAR bullet transformation verified');

  // TC-08: Upload portrait photo with BG removal enabled
  const tinyPngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const pngBuffer = Buffer.from(tinyPngBase64, 'base64');
  const formData = new FormData();
  formData.append('resumeId', importedResumeId);
  formData.append(
    'resumeData',
    JSON.stringify({ title: 'Imported Legacy CV — Studio Updated' })
  );
  formData.append('removeBackground', 'true');
  formData.append(
    'image',
    new Blob([pngBuffer], { type: 'image/png' }),
    'portrait.png'
  );

  const tc08Res = await fetch(`${BASE_URL}/resumes/update`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${tokenA}` },
    body: formData,
  });
  const tc08Data = await tc08Res.json();
  assert(
    tc08Res.status === 200 && tc08Data.resume?.personal_info?.image,
    'TC-08 expected persisted portrait image URL'
  );
  console.log('✅ TC-08 PASS: Multipart portrait upload & studio pipeline verified');

  // TC-09: Switch Classic/Modern/Minimal & accent color without losing state
  const tc09 = await request('/resumes/update', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      resumeId: importedResumeId,
      resumeData: {
        ...tc08Data.resume,
        template: 'modern',
        accent_color: '#7C3AED',
      },
    }),
  });
  assert(
    tc09.status === 200 &&
      tc09.data.resume.template === 'modern' &&
      tc09.data.resume.accent_color === '#7C3AED' &&
      tc09.data.resume.personal_info.email === 'rohit.verma@example.com',
    'TC-09 expected non-destructive template & accent switch'
  );
  console.log('✅ TC-09 PASS: Non-destructive template & accent color switch verified');

  // TC-10: Toggle Public link & verify unauthenticated access
  const privateCheck = await request(`/resumes/public/${importedResumeId}`);
  assert(privateCheck.status === 404, 'TC-10 private resume must return 404 publicly');

  await request('/resumes/update', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      resumeId: importedResumeId,
      resumeData: { ...tc09.data.resume, public: true },
    }),
  });

  const publicCheck = await request(`/resumes/public/${importedResumeId}`);
  assert(
    publicCheck.status === 200 && publicCheck.data.resume._id === importedResumeId,
    'TC-10 public resume must be viewable logged-out'
  );
  console.log('✅ TC-10 PASS: Public recruiter URL toggle & tenant privacy verified');

  // Bonus: Verify ATS Compatibility Analyzer
  const atsCheck = await request('/ai/analyze-ats', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      resumeData: tc09.data.resume,
      jobDescription: 'Looking for Full Stack Engineer with React.js, Node.js, MongoDB, Kubernetes',
    }),
  });
  assert(
    atsCheck.status === 200 && typeof atsCheck.data.analysis?.overallScore === 'number',
    'ATS Analyzer expected numeric overallScore'
  );
  console.log(
    `✅ BONUS PASS: ATS Analyzer computed score = ${atsCheck.data.analysis.overallScore}% (Missing JD keyword detected: ${atsCheck.data.analysis.missingKeywords.join(', ')})`
  );

  // Cleanup QA test resumes
  await request(`/resumes/delete/${resumeIdA}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  await request(`/resumes/delete/${importedResumeId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${tokenA}` },
  });

  console.log('\n🎉 ALL 10/10 REPORT QA TEST CASES PASSED WITHOUT DEFECT!\n');
}

runSuite().catch((err) => {
  console.error('\n❌ QA SUITE FAILED:', err.message);
  process.exit(1);
});
