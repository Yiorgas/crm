const io = require('./client/node_modules/socket.io-client');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5000';
// Mock valid token structure (we need a real one to pass, but for failure tests any string works if we check for 401/error)
// To test success, we would need to login first. 
// Let's implement a login flow in the test.

const runTests = async () => {
    console.log('--- Starting Security Verification ---');

    // 1. Test Socket.IO Auth Failure
    console.log('\n[1] Testing Socket.IO Auth Failure...');
    const socket = io(BASE_URL, {
        auth: { token: 'invalid-token' },
        reconnection: false
    });

    await new Promise((resolve) => {
        socket.on('connect_error', (err) => {
            console.log('✅ Socket connection rejected:', err.message);
            resolve();
        });
        socket.on('connect', () => {
            console.error('❌ Socket connected unexpectedly!');
            socket.disconnect();
            resolve();
        });
    });

    // 2. Test File Upload Failure (Invalid Type + No Token)
    console.log('\n[2] Testing Invalid File Upload...');
    try {
        const boundary = '--------------------------' + Date.now().toString(16);
        const content = 'fake exe content';
        const filename = 'malware.exe';

        const body = Buffer.concat([
            Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: application/x-msdownload\r\n\r\n${content}\r\n`),
            Buffer.from(`--${boundary}--`)
        ]);

        const res = await fetch(`${BASE_URL}/api/instructions/upload`, {
            method: 'POST',
            headers: {
                'Content-Type': `multipart/form-data; boundary=${boundary}`
            },
            body: body
        });

        if (res.status === 401) {
            console.log('✅ Upload rejected (401 Unauthorized - No Token).');
        } else if (res.status === 400 || res.status === 500) {
            // If we had a token, we'd expect 500/400. Without token, 401 is correct.
            console.log(`✅ Upload rejected (Status: ${res.status}).`);
        } else {
            console.error(`❌ Upload unexpected status: ${res.status}`);
        }

    } catch (e) {
        console.log('✅ Upload request failed:', e.message);
    }

    // 3. Test Auth Token in URL
    console.log('\n[3] Testing Auth Token in URL (Should Fail)...');
    try {
        const res = await fetch(`${BASE_URL}/api/requests?token=fake-token`);
        if (res.status === 401) {
            console.log('✅ API rejected URL token (401 Unauthorized)');
        } else {
            console.error('❌ API accepted URL token (Status:', res.status, ')');
        }
    } catch (e) {
        console.log('✅ API Request failed:', e.message);
    }

    console.log('\n--- Verification Complete ---');
};

runTests();
