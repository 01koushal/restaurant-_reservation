/**
 * Seed script.
 * Usage: npm run seed
 *
 * Creates (or updates) one admin account and a fixed set of restaurant
 * tables. Safe to re-run: it clears existing tables and upserts the admin
 * so you don't end up with duplicates.
 */
require('dotenv').config({ override: true });
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Table = require('./models/Table');
const Reservation = require('./models/Reservation');

const TABLES = [
  { tableNumber: 1, capacity: 2 },
  { tableNumber: 2, capacity: 2 },
  { tableNumber: 3, capacity: 4 },
  { tableNumber: 4, capacity: 4 },
  { tableNumber: 5, capacity: 4 },
  { tableNumber: 6, capacity: 6 },
  { tableNumber: 7, capacity: 6 },
  { tableNumber: 8, capacity: 8 },
  { tableNumber: 9, capacity: 8 },
  { tableNumber: 10, capacity: 10 },
];

const seed = async () => {
  await connectDB();

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Password123';
  const adminName = process.env.SEED_ADMIN_NAME || 'Restaurant Admin';

  // --- Admin user ---
  let admin = await User.findOne({ email: adminEmail });
  if (admin) {
    console.log(`Admin ${adminEmail} already exists, skipping creation.`);
  } else {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`Admin created: ${admin.email} / password: ${adminPassword}`);
  }

  // --- Tables (reset to a known state) ---
  await Table.deleteMany({});
  const createdTables = await Table.insertMany(TABLES);
  console.log(`Seeded ${createdTables.length} tables.`);

  console.log('Seeding complete.');
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});


