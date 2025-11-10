const PrismaClient = require("@prisma/client").PrismaClient;

const prisma = new PrismaClient();

async function main() {
  // Create default actors
  await prisma.actor.createMany({
    data: [{ nama: "user" }, { nama: "admin" }, { nama: "owner" }],
    skipDuplicates: true, // avoid duplicates if run multiple times
  });

  console.log("✅ Actor seeding done");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
