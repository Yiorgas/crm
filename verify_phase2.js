require('dotenv').config();
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');
const uuidv4 = randomUUID;

const BASE_URL = 'http://localhost:5000';
const JWT_SECRET = process.env.JWT_SECRET || 'secret'; // Fallback to 'secret' if env not loaded, but auth.js throws if missing.

const generateToken = () => {
    return jwt.sign(
        { id: uuidv4(), role: 'Администратор', name: 'Test Admin' },
        JWT_SECRET,
        { expiresIn: '1h' }
    );
};

const runTests = async () => {
    const token = generateToken();
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    console.log('--- Phase 2 Verification ---');
    console.log('Token generated.');

    // --- 1. Test Instructions (Service Logic) ---
    console.log('\n[1] Testing Instructions Service...');
    let instructionId;

    // Create
    try {
        const createRes = await fetch(`${BASE_URL}/api/instructions`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                instruction_title: 'Test Instruction',
                instruction_content: 'Content',
                instruction_version: '1.0'
            })
        });
        const created = await createRes.json();
        if (createRes.ok) {
            instructionId = created.id;
            console.log('✅ Created Instruction:', created.id);
        } else {
            console.error('❌ Create Failed:', created);
        }
    } catch (e) {
        console.error('❌ Create Error:', e.message);
    }

    // Update
    if (instructionId) {
        try {
            const updateRes = await fetch(`${BASE_URL}/api/instructions/${instructionId}`, {
                method: 'PUT',
                headers,
                body: JSON.stringify({
                    instruction_title: 'Updated Title',
                    instruction_content: 'Updated Content'
                })
            });
            const updated = await updateRes.json();
            if (updateRes.ok && updated.instruction_title === 'Updated Title') {
                console.log('✅ Updated Instruction');
            } else {
                console.error('❌ Update Failed:', updated);
            }
        } catch (e) { console.error('❌ Update Error:', e.message); }

        // Delete
        try {
            const delRes = await fetch(`${BASE_URL}/api/instructions/${instructionId}`, {
                method: 'DELETE',
                headers
            });
            if (delRes.ok) {
                console.log('✅ Deleted Instruction');
            } else {
                console.error('❌ Delete Failed. Status:', delRes.status);
                console.error('Response:', await delRes.text());
            }
        } catch (e) { console.error('❌ Delete Error:', e.message); }
    }


    // --- 2. Test Network Map (Smart Sync) ---
    console.log('\n[2] Testing Network Service (Smart Sync)...');

    const nodeId1 = uuidv4();
    const nodeId2 = uuidv4();

    const payload1 = {
        nodes: [
            { id: nodeId1, type: 'pc', x: 10, y: 10, label: 'Node 1' },
            { id: nodeId2, type: 'pc', x: 100, y: 100, label: 'Node 2' }
        ],
        links: [],
        walls: []
    };

    try {
        // Initial Save
        const save1 = await fetch(`${BASE_URL}/api/network`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload1)
        });
        if (save1.ok) console.log('✅ Initial Save Success');
        else console.error('❌ Initial Save Failed', await save1.text());

        // Update: Modify Node 1, Remove Node 2, Add Node 3
        const nodeId3 = uuidv4();
        const payload2 = {
            nodes: [
                { id: nodeId1, type: 'pc', x: 20, y: 20, label: 'Node 1 Modified' }, // Update
                // Node 2 Removed
                { id: nodeId3, type: 'printer', x: 50, y: 50, label: 'Node 3' } // Add
            ],
            links: [],
            walls: []
        };

        const save2 = await fetch(`${BASE_URL}/api/network`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload2)
        });
        if (save2.ok) console.log('✅ Update Save Success');
        else console.error('❌ Update Save Failed', await save2.text());

        // Verify State
        const getRes = await fetch(`${BASE_URL}/api/network`, { headers });
        const map = await getRes.json();

        const hasNode1 = map.nodes.find(n => n.id === nodeId1 && n.label === 'Node 1 Modified');
        const hasNode2 = map.nodes.find(n => n.id === nodeId2);
        const hasNode3 = map.nodes.find(n => n.id === nodeId3);

        if (hasNode1 && !hasNode2 && hasNode3) {
            console.log('✅ Smart Sync Verified: Node 1 Updated, Node 2 Deleted, Node 3 Added.');
        } else {
            console.error('❌ Smart Sync Failed. Current Nodes:', map.nodes.map(n => ({ id: n.id, label: n.label })));
        }

    } catch (e) {
        console.error('❌ Network Test Error:', e.message);
    }

    console.log('\n--- Phase 2 Complete ---');
};

runTests();
