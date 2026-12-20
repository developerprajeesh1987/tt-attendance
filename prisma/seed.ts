import { PrismaClient, Role, CentreStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const mainCentre = await prisma.centre.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "Main Centre",
      location: "Trivandrum",
      address: "Main Sports Complex, Trivandrum",
      status: CentreStatus.ACTIVE,
    },
  });

  const cityHub = await prisma.centre.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: "City Sports Hub",
      location: "Trivandrum",
      address: "MG Road, Trivandrum",
      status: CentreStatus.ACTIVE,
    },
  });

  const eastCentre = await prisma.centre.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: "East Centre",
      location: "Trivandrum",
      address: "East Fort Arena, Trivandrum",
      status: CentreStatus.ACTIVE,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@ttcentre.com" },
    update: {},
    create: {
      fullName: "Admin User",
      email: "admin@ttcentre.com",
      mobile: "9000000000",
      passwordHash,
      role: Role.ADMIN,
      defaultCentreId: mainCentre.id,
    },
  });

  const members = [
    { fullName: "Arun R.", email: "arun@example.com", mobile: "9876543210", centreId: mainCentre.id, minsAgo: 138 },
    { fullName: "Priya S.", email: "priya@example.com", mobile: "9876543211", centreId: mainCentre.id, minsAgo: 115 },
    { fullName: "Vikram K.", email: "vikram@example.com", mobile: "9876543212", centreId: cityHub.id, minsAgo: 85 },
    { fullName: "Naveen D.", email: "naveen@example.com", mobile: "9876543213", centreId: mainCentre.id, minsAgo: 70 },
    { fullName: "Sohan B.", email: "sohan@example.com", mobile: "9876543214", centreId: eastCentre.id, minsAgo: 45 },
    { fullName: "Rahul M.", email: "rahul@example.com", mobile: "9876543215", centreId: mainCentre.id, minsAgo: 38 },
  ];

  await prisma.attendanceSession.deleteMany({});

  for (const m of members) {
    const user = await prisma.user.upsert({
      where: { email: m.email },
      update: {},
      create: {
        fullName: m.fullName,
        email: m.email,
        mobile: m.mobile,
        passwordHash,
        role: Role.MEMBER,
        defaultCentreId: m.centreId,
      },
    });

    await prisma.attendanceSession.create({
      data: {
        userId: user.id,
        centreId: m.centreId,
        checkedInAt: new Date(Date.now() - m.minsAgo * 60 * 1000),
      },
    });
  }

  for (const name of ["Full month", "8 days"]) {
    await prisma.membershipPlan.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
