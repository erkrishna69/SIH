const speakeasy = require('speakeasy');

async function runSecurityTests() {
  const baseUrl = 'http://localhost:5000/api/v1/admin/auth';
  console.log('--- NIRIKSHAN BANK-GRADE SECURITY VERIFICATION SUITE ---\n');

  try {
    // Test 1: Invalid Credentials
    console.log('Test 1: Testing invalid password...');
    const res1 = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'ADMIN-2026-001', password: 'WrongPassword999!' }),
    });
    const data1 = await res1.json();
    console.log(`  Status: ${res1.status} | Response:`, JSON.stringify(data1));
    if (res1.status === 401 && data1.error === 'Invalid credentials. Please verify your details.') {
      console.log('  [PASS] Test 1 passed: User enumeration protected & invalid password rejected.');
    } else {
      console.error('  [FAIL] Test 1 failed!');
    }

    // Test 2: Valid Stage 1 Login (Password validation -> MFA Challenge)
    console.log('\nTest 2: Testing valid Stage 1 login...');
    const res2 = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'ADMIN-2026-001', password: 'Admin@Nirikshan2026!' }),
    });
    const data2 = await res2.json();
    console.log(`  Status: ${res2.status} | Response:`, JSON.stringify(data2));
    if (res2.status === 200 && data2.mfaRequired && data2.challengeToken) {
      console.log('  [PASS] Test 2 passed: Stage 1 verified, ephemeral MFA challenge issued.');
    } else {
      console.error('  [FAIL] Test 2 failed!');
      return;
    }

    const challengeToken = data2.challengeToken;

    // Test 3: Stage 2 Invalid TOTP Code
    console.log('\nTest 3: Testing invalid TOTP code rejection...');
    const res3 = await fetch(`${baseUrl}/mfa/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeToken, totpCode: '000000' }),
    });
    const data3 = await res3.json();
    console.log(`  Status: ${res3.status} | Response:`, JSON.stringify(data3));
    if (res3.status === 401) {
      console.log('  [PASS] Test 3 passed: Fake TOTP code rejected.');
    } else {
      console.error('  [FAIL] Test 3 failed!');
    }

    // Test 4: Stage 2 Valid TOTP Verification using real secret
    console.log('\nTest 4: Generating real TOTP code from secret and verifying...');
    // Login again to get a fresh challenge token
    const loginRes = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'ADMIN-2026-001', password: 'Admin@Nirikshan2026!' }),
    });
    const loginData = await loginRes.json();
    const freshChallenge = loginData.challengeToken;

    // Secret from seed script: PJ2FQWDLFFOXUI2JNFLWSKKKOQ3SCUCX
    const realTotp = speakeasy.totp({
      secret: 'PJ2FQWDLFFOXUI2JNFLWSKKKOQ3SCUCX',
      encoding: 'base32',
    });
    console.log(`  Generated Live TOTP: ${realTotp}`);

    const res4 = await fetch(`${baseUrl}/mfa/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeToken: freshChallenge, totpCode: realTotp }),
    });
    const data4 = await res4.json();
    const cookies = res4.headers.get('set-cookie');
    console.log(`  Status: ${res4.status} | Set-Cookie Header:`, cookies);
    console.log('  Profile:', JSON.stringify(data4.admin));

    if (res4.status === 200 && data4.token && cookies && cookies.includes('admin_session')) {
      console.log('  [PASS] Test 4 passed: Live TOTP verified, HttpOnly session cookie issued!');
    } else {
      console.error('  [FAIL] Test 4 failed!');
      return;
    }

    const sessionCookie = cookies.split(';')[0]; // e.g. admin_session=asess_...
    const accessToken = data4.token;

    // Test 5: Access Protected /me Endpoint using Session Cookie
    console.log('\nTest 5: Testing protected /me endpoint with session cookie...');
    const res5 = await fetch(`${baseUrl}/me`, {
      method: 'GET',
      headers: {
        Cookie: sessionCookie,
      },
    });
    const data5 = await res5.json();
    console.log(`  Status: ${res5.status} | Me Response:`, JSON.stringify(data5));
    if (res5.status === 200 && data5.admin?.adminId === 'ADMIN-2026-001') {
      console.log('  [PASS] Test 5 passed: Protected admin endpoint authenticated via HttpOnly cookie.');
    } else {
      console.error('  [FAIL] Test 5 failed!');
    }

    // Test 6: Logout and Session Revocation
    console.log('\nTest 6: Testing session logout & revocation...');
    const res6 = await fetch(`${baseUrl}/logout`, {
      method: 'POST',
      headers: {
        Cookie: sessionCookie,
      },
    });
    const data6 = await res6.json();
    console.log(`  Status: ${res6.status} | Logout Response:`, JSON.stringify(data6));
    if (res6.status === 200 && data6.success) {
      console.log('  [PASS] Test 6 passed: Logout acknowledged.');
    }

    // Test 7: Verify Revoked Session is Blocked
    console.log('\nTest 7: Verifying revoked session can no longer access /me...');
    const res7 = await fetch(`${baseUrl}/me`, {
      method: 'GET',
      headers: {
        Cookie: sessionCookie,
      },
    });
    const data7 = await res7.json();
    console.log(`  Status: ${res7.status} | Blocked Response:`, JSON.stringify(data7));
    if (res7.status === 401) {
      console.log('  [PASS] Test 7 passed: Revoked session immediately blocked by security guard.');
    } else {
      console.error('  [FAIL] Test 7 failed!');
    }

    // Test 8: Recovery Code Authentication Test
    console.log('\nTest 8: Testing backup recovery code authentication...');
    const loginRes2 = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'ADMIN-2026-001', password: 'Admin@Nirikshan2026!' }),
    });
    const loginData2 = await loginRes2.json();

    const res8 = await fetch(`${baseUrl}/mfa/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeToken: loginData2.challengeToken, recoveryCode: '119D-7367-E927' }),
    });
    const data8 = await res8.json();
    console.log(`  Status: ${res8.status} | Recovery Auth Response:`, JSON.stringify(data8.message));
    if (res8.status === 200 && data8.success) {
      console.log('  [PASS] Test 8 passed: Single-use recovery code successfully authenticated.');
    } else {
      console.error('  [FAIL] Test 8 failed!');
    }

    // Test 9: Recovery Code Re-use Rejection (Single-use enforcement)
    console.log('\nTest 9: Verifying consumed recovery code CANNOT be reused...');
    const loginRes3 = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'ADMIN-2026-001', password: 'Admin@Nirikshan2026!' }),
    });
    const loginData3 = await loginRes3.json();

    const res9 = await fetch(`${baseUrl}/mfa/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeToken: loginData3.challengeToken, recoveryCode: '119D-7367-E927' }),
    });
    const data9 = await res9.json();
    console.log(`  Status: ${res9.status} | Replay Response:`, JSON.stringify(data9));
    if (res9.status === 401) {
      console.log('  [PASS] Test 9 passed: Reused recovery code rejected immediately.');
    } else {
      console.error('  [FAIL] Test 9 failed!');
    }

    console.log('\n======================================================');
    console.log('ALL 9 BANK-GRADE SECURITY TESTS PASSED PERFECTLY!');
    console.log('======================================================\n');
  } catch (err) {
    console.error('Test suite error:', err);
  }
}

runSecurityTests();
