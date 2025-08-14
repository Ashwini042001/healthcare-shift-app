import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create sample organizations
  const hospital = await prisma.organization.upsert({
    where: { id: 'hospital-1' },
    update: {},
    create: {
      id: 'hospital-1',
      name: 'City General Hospital',
      address: '123 Healthcare Ave, Medical City, MC 12345',
      description: 'Leading healthcare facility providing comprehensive medical services',
    },
  });

  const clinic = await prisma.organization.upsert({
    where: { id: 'clinic-1' },
    update: {},
    create: {
      id: 'clinic-1',
      name: 'Community Care Clinic',
      address: '456 Wellness St, Health Town, HT 67890',
      description: 'Community-focused clinic providing primary care services',
    },
  });

  // Create sample users
  const manager = await prisma.user.upsert({
    where: { email: 'manager@hospital.com' },
    update: {},
    create: {
      auth0Id: 'auth0|manager123',
      email: 'manager@hospital.com',
      name: 'Sarah Johnson',
      role: 'MANAGER',
      organizationId: hospital.id,
    },
  });

  const careWorker1 = await prisma.user.upsert({
    where: { email: 'nurse1@hospital.com' },
    update: {},
    create: {
      auth0Id: 'auth0|nurse123',
      email: 'nurse1@hospital.com',
      name: 'Emily Chen',
      role: 'CARE_WORKER',
      organizationId: hospital.id,
    },
  });

  const careWorker2 = await prisma.user.upsert({
    where: { email: 'nurse2@hospital.com' },
    update: {},
    create: {
      auth0Id: 'auth0|nurse456',
      email: 'nurse2@hospital.com',
      name: 'Michael Rodriguez',
      role: 'CARE_WORKER',
      organizationId: hospital.id,
    },
  });

  // Connect manager to organization
  await prisma.organization.update({
    where: { id: hospital.id },
    data: {
      managers: {
        connect: { id: manager.id },
      },
    },
  });

  // Create sample locations
  const mainBuilding = await prisma.location.upsert({
    where: { id: 'location-main' },
    update: {},
    create: {
      id: 'location-main',
      name: 'Main Hospital Building',
      latitude: 40.7128,
      longitude: -74.0060,
      radiusMeters: 1000,
      organizationId: hospital.id,
    },
  });

  const emergencyWing = await prisma.location.upsert({
    where: { id: 'location-emergency' },
    update: {},
    create: {
      id: 'location-emergency',
      name: 'Emergency Wing',
      latitude: 40.7130,
      longitude: -74.0058,
      radiusMeters: 500,
      organizationId: hospital.id,
    },
  });

  const outpatientClinic = await prisma.location.upsert({
    where: { id: 'location-outpatient' },
    update: {},
    create: {
      id: 'location-outpatient',
      name: 'Outpatient Clinic',
      latitude: 40.7589,
      longitude: -73.9851,
      radiusMeters: 800,
      organizationId: clinic.id,
    },
  });

  // Create sample shifts
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(8, 0, 0, 0);

  const yesterdayEnd = new Date(yesterday);
  yesterdayEnd.setHours(16, 0, 0, 0);

  await prisma.shift.upsert({
    where: { id: 'shift-1' },
    update: {},
    create: {
      id: 'shift-1',
      userId: careWorker1.id,
      organizationId: hospital.id,
      locationId: mainBuilding.id,
      status: 'CLOCKED_OUT',
      clockInTime: yesterday,
      clockInLat: 40.7128,
      clockInLng: -74.0060,
      clockInAddress: '123 Healthcare Ave, Medical City',
      clockOutTime: yesterdayEnd,
      clockOutLat: 40.7128,
      clockOutLng: -74.0060,
      clockOutAddress: '123 Healthcare Ave, Medical City',
      totalHours: 8.0,
    },
  });

  // Create an active shift
  const todayStart = new Date();
  todayStart.setHours(9, 0, 0, 0);

  await prisma.shift.upsert({
    where: { id: 'shift-active' },
    update: {},
    create: {
      id: 'shift-active',
      userId: careWorker2.id,
      organizationId: hospital.id,
      locationId: emergencyWing.id,
      status: 'CLOCKED_IN',
      clockInTime: todayStart,
      clockInLat: 40.7130,
      clockInLng: -74.0058,
      clockInAddress: '123 Healthcare Ave, Emergency Wing',
    },
  });

  // Create sample notes
  await prisma.note.create({
    data: {
      content: 'Started morning shift, all systems operational',
      userId: careWorker1.id,
      shiftId: 'shift-1',
      type: 'CLOCK_IN',
    },
  });

  await prisma.note.create({
    data: {
      content: 'Completed patient rounds, shift ended successfully',
      userId: careWorker1.id,
      shiftId: 'shift-1',
      type: 'CLOCK_OUT',
    },
  });

  await prisma.note.create({
    data: {
      content: 'Emergency shift started, ready for patient care',
      userId: careWorker2.id,
      shiftId: 'shift-active',
      type: 'CLOCK_IN',
    },
  });

  console.log('✅ Database seeding completed successfully!');
  console.log(`📊 Created:`);
  console.log(`  - 2 Organizations`);
  console.log(`  - 3 Users (1 Manager, 2 Care Workers)`);
  console.log(`  - 3 Locations`);
  console.log(`  - 2 Shifts (1 completed, 1 active)`);
  console.log(`  - 3 Notes`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
