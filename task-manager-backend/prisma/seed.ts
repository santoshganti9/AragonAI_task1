import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create a demo board with default columns (single-user mode)
  const board = await prisma.board.upsert({
    where: { id: 'demo-board' },
    update: {},
    create: {
      id: 'demo-board',
      name: 'Demo Board',
      columns: {
        create: [
          { name: 'Todo', order: 0 },
          { name: 'Doing', order: 1 },
          { name: 'Done', order: 2 },
        ],
      },
    },
    include: { columns: true },
  });

  console.log('Seeded board', { board });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
