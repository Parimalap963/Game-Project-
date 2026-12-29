process.env.NODE_ENV = 'test';
import http from 'http';
import app from './server.js';

let server;
const PORT = 5099;

function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const data = body ? JSON.stringify(body) : null;
    if (data) headers['Content-Length'] = Buffer.byteLength(data);

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: PORT,
        path,
        method,
        headers
      },
      (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(raw) });
          } catch (e) {
            resolve({ status: res.statusCode, text: raw });
          }
        });
      }
    );

    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting AgriAssist AI Backend Integration Tests...');
  server = app.listen(PORT, async () => {
    try {
      // 1. Health check
      console.log('🔹 Testing Health Check endpoint (/api/health)...');
      const health = await makeRequest('GET', '/api/health');
      console.log(`   Health status: ${health.status}, mode: ${health.data.database.mode}`);
      if (health.status !== 200) throw new Error('Health check failed');

      // 2. Demo User Login
      console.log('🔹 Testing User Authentication (/api/auth/login)...');
      const loginRes = await makeRequest('POST', '/api/auth/login', {
        email: 'farmer@agriassist.ai',
        password: 'Password123!'
      });
      console.log(`   Login status: ${loginRes.status}, user: ${loginRes.data.user?.fullName}`);
      if (loginRes.status !== 200 || !loginRes.data.token) throw new Error('Login failed');
      const token = loginRes.data.token;

      // 3. User Profile
      console.log('🔹 Testing User Profile (/api/user/profile)...');
      const profileRes = await makeRequest('GET', '/api/user/profile', null, token);
      console.log(`   Profile status: ${profileRes.status}, role: ${profileRes.data.user?.role}`);
      if (profileRes.status !== 200) throw new Error('Profile fetch failed');

      // 4. Farms list & create
      console.log('🔹 Testing Farms list (/api/farms)...');
      const farmsRes = await makeRequest('GET', '/api/farms', null, token);
      console.log(`   Farms found: ${farmsRes.data.farms?.length}`);

      console.log('🔹 Testing Create Farm (/api/farms)...');
      const createFarmRes = await makeRequest('POST', '/api/farms', {
        farmName: 'Test High Valley Acres',
        location: 'Punjab, India',
        totalAreaAcres: 25.5
      }, token);
      console.log(`   Created farm: ${createFarmRes.data.farm?.farmName}`);
      if (createFarmRes.status !== 201) throw new Error('Farm creation failed');

      // 5. Submit AI Crop Diagnosis
      console.log('🔹 Testing AI Multimodal Analysis (/api/advisory/analyze)...');
      const scanPayload = {
        cropName: 'Tomato',
        growthStage: 'Flowering',
        soilType: 'Red',
        soilPh: 6.2,
        irrigationMethod: 'Drip',
        observedSymptoms: 'Severe dark brown circular lesions on lower leaves with target-board rings.',
        imageBase64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
      };

      const scanRes = await makeRequest('POST', '/api/advisory/analyze', scanPayload, token);
      console.log(`   Scan status: ${scanRes.status}`);
      if (scanRes.status !== 201) {
        console.error('Scan error:', scanRes);
        throw new Error('AI Scan failed');
      }

      const adv = scanRes.data.advisory;
      console.log(`   Condition Identified: ${adv.aiDiagnosis?.identifiedCondition}`);
      console.log(`   Severity Level:       ${adv.aiDiagnosis?.severityLevel}`);
      console.log(`   Confidence Score:     ${adv.aiDiagnosis?.confidenceScore}`);
      console.log(`   Organic Remedies:     ${adv.aiDiagnosis?.treatmentPlan?.organicRemedies?.length} options`);
      console.log(`   Chemical Treatments:  ${adv.aiDiagnosis?.treatmentPlan?.chemicalTreatments?.length} options`);

      // 6. List Advisories
      console.log('🔹 Testing Advisories list (/api/advisories)...');
      const advListRes = await makeRequest('GET', '/api/advisories?page=1&limit=5', null, token);
      console.log(`   Advisories count: ${advListRes.data.data?.length}`);
      if (advListRes.status !== 200) throw new Error('List advisories failed');

      // 7. Get Advisory by ID
      console.log(`🔹 Testing Get Advisory by ID (/api/advisories/${adv.id})...`);
      const singleAdvRes = await makeRequest('GET', `/api/advisories/${adv.id}`, null, token);
      if (singleAdvRes.status !== 200) throw new Error('Get single advisory failed');
      console.log(`   Retrieved condition: ${singleAdvRes.data.advisory?.aiDiagnosis?.identifiedCondition}`);

      console.log('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! ✅');
      server.close();
      process.exit(0);
    } catch (e) {
      console.error('❌ Test failed:', e);
      if (server) server.close();
      process.exit(1);
    }
  });
}

runTests();
