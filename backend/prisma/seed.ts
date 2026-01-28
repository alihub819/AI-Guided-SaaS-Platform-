import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminEmail = 'admin@silisuite.com';
  const adminPassword = 'admin123'; // Change this in production!

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: 'Admin User',
        role: 'ADMIN',
      },
    });
    console.log('✅ Created admin user:', admin.email);
    console.log('   Password: admin123 (please change this!)');
  } else {
    console.log('ℹ️  Admin user already exists');
  }

  // Create manager user
  const managerEmail = 'manager@silisuite.com';
  const managerPassword = 'manager123'; // Change this in production!

  const existingManager = await prisma.user.findUnique({
    where: { email: managerEmail },
  });

  if (!existingManager) {
    const hashedPassword = await bcrypt.hash(managerPassword, 10);
    const manager = await prisma.user.create({
      data: {
        email: managerEmail,
        password: hashedPassword,
        name: 'Manager User',
        role: 'MANAGER',
      },
    });
    console.log('✅ Created manager user:', manager.email);
    console.log('   Password: manager123 (please change this!)');
  } else {
    console.log('ℹ️  Manager user already exists');
  }

  console.log('✨ Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
