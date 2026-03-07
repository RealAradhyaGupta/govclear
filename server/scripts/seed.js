/**
 * Seed script for GovClear
 * Run from the server/ directory: node scripts/seed.js
 *
 * What it does:
 *  1. Connects to MongoDB (uses db.js config / .env MONGODB_URI)
 *  2. Creates default admin if not already present
 *  3. Creates 2 sample officers (role: 'officer') if not already present
 *  4. Creates 3 sample claims in Pending / Under Review / Resolved states
 *  5. Logs progress and disconnects cleanly
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const connectDB = require('../config/db');
const Official = require('../models/Official');
const Claim = require('../models/Claim');
const Citizen = require('../models/Citizen');

// ─── Seed Data ───────────────────────────────────────────────────────────────

const ADMIN = {
    name: 'Admin',
    email: 'admin@govclear.gov',
    password: 'Admin@1234',
    role: 'admin',
    department: 'IT',
    designation: 'System Administrator',
};

const OFFICERS = [
    {
        name: 'Rajesh Kumar',
        email: 'rajesh.kumar@govclear.gov',
        password: 'Officer@1234',
        role: 'officer',
        department: 'Roads & Infrastructure',
        designation: 'Field Inspector',
    },
    {
        name: 'Priya Sharma',
        email: 'priya.sharma@govclear.gov',
        password: 'Officer@1234',
        role: 'officer',
        department: 'Water Supply',
        designation: 'Junior Engineer',
    },
];

const SALT_ROUNDS = 10;

// ─── Helpers ─────────────────────────────────────────────────────────────────

const hashPassword = (plain) => bcrypt.hash(plain, SALT_ROUNDS);

/**
 * Upsert an official: skip if email already exists, create otherwise.
 * @returns {{ created: boolean, doc: object }}
 */
async function upsertOfficial({ name, email, password, role, department, designation }) {
    const existing = await Official.findOne({ email });
    if (existing) {
        console.log(`  ✓ [${role}] ${email} — already exists, skipping`);
        return { created: false, doc: existing };
    }
    const passwordHash = await hashPassword(password);
    const doc = await Official.create({ name, email, passwordHash, role, department, designation });
    console.log(`  + [${role}] ${email} — created`);
    return { created: true, doc };
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function seed() {
    console.log('\n🌱  GovClear Seed Script');
    console.log('═'.repeat(46));

    // 1. Connect
    await connectDB();

    // 2. Admin
    console.log('\n── Officials ──────────────────────────────────');
    const { doc: admin } = await upsertOfficial(ADMIN);

    // 3. Officers
    const officerDocs = [];
    for (const officer of OFFICERS) {
        const { doc } = await upsertOfficial(officer);
        officerDocs.push(doc);
    }

    // 4. Sample Claims
    console.log('\n── Claims ─────────────────────────────────────');

    const sampleClaims = [
        {
            citizenName: 'Amit Verma',
            citizenEmail: 'amit.verma@example.com',
            citizenPhone: '9876543210',
            incidentType: 'Road Damage',
            date: new Date('2025-01-10'),
            location: {
                address: '12, MG Road',
                city: 'Bengaluru',
                state: 'Karnataka',
                pincode: '560001',
            },
            description:
                'Large potholes have formed on MG Road near the bus stop, causing accidents and traffic congestion during peak hours. The road surface is heavily damaged after recent rains.',
            status: 'Pending',
            priority: 'High',
            assignedTo: null,
        },
        {
            citizenName: 'Sunita Patel',
            citizenEmail: 'sunita.patel@example.com',
            citizenPhone: '8765432109',
            incidentType: 'Water Supply',
            date: new Date('2025-01-15'),
            location: {
                address: 'Sector 4, Block B',
                city: 'Noida',
                state: 'Uttar Pradesh',
                pincode: '201301',
            },
            description:
                'Residents of Sector 4 Block B have not received piped water supply for the past five days. Multiple complaints have been lodged with the local municipal office but no action has been taken yet.',
            status: 'Under Review',
            priority: 'Critical',
            assignedTo: officerDocs[1]?._id ?? null,
            adminNotes: [
                {
                    note: 'Water tanker dispatched as interim measure. Pipeline inspection scheduled for 18 Jan.',
                    addedBy: admin._id,
                    addedAt: new Date('2025-01-16'),
                },
            ],
        },
        {
            citizenName: 'Mohan Das',
            citizenEmail: 'mohan.das@example.com',
            citizenPhone: '7654321098',
            incidentType: 'Sanitation',
            date: new Date('2024-12-20'),
            location: {
                address: 'Ward 7, Near Market',
                city: 'Jaipur',
                state: 'Rajasthan',
                pincode: '302001',
            },
            description:
                'Garbage has been accumulating near the Ward 7 market for over a week. Overflow from bins is creating unhygienic conditions and attracting stray animals. Immediate clearance is required.',
            status: 'Resolved',
            priority: 'Medium',
            assignedTo: officerDocs[0]?._id ?? null,
            resolvedAt: new Date('2025-01-05'),
            adminNotes: [
                {
                    note: 'Sanitation team deployed. Bins cleared and an additional bin placed at site.',
                    addedBy: admin._id,
                    addedAt: new Date('2025-01-05'),
                },
            ],
        },
    ];

    let created = 0;
    let skipped = 0;

    for (const claimData of sampleClaims) {
        // Deduplicate by citizenEmail + incidentType + date to allow re-running safely
        const existing = await Claim.findOne({
            citizenEmail: claimData.citizenEmail,
            incidentType: claimData.incidentType,
            date: claimData.date,
        });

        if (existing) {
            console.log(
                `  ✓ [${claimData.status}] ${claimData.incidentType} for ${claimData.citizenEmail} — already exists, skipping`
            );
            skipped++;
            continue;
        }

        const claim = await Claim.create(claimData);

        // Keep Citizen collection in sync (upsert)
        await Citizen.findOneAndUpdate(
            { email: claimData.citizenEmail },
            { $inc: { claimsCount: 1 } },
            { upsert: true, new: true }
        );

        console.log(
            `  + [${claim.status}] ${claimData.incidentType} — ${claim.claimId} — ${claimData.citizenEmail}`
        );
        created++;
    }

    // 5. Summary & disconnect
    console.log('\n── Summary ────────────────────────────────────');
    console.log(`  Officials : ${OFFICERS.length + 1} total (admin + ${OFFICERS.length} officers)`);
    console.log(`  Claims created : ${created}`);
    console.log(`  Claims skipped : ${skipped}`);
    console.log('\n✅  Seed complete.');
    console.log('   Verify in MongoDB Compass → govclear database.\n');

    await mongoose.disconnect();
    process.exit(0);
}

seed().catch((err) => {
    console.error('\n❌  Seed failed:', err.message);
    mongoose.disconnect().finally(() => process.exit(1));
});