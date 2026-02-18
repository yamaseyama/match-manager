import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const players = [
    { name: 'Tanaka', rank: 'BEGINNER', age: 25, rankScore: 1 },
    { name: 'Suzuki', rank: 'INTERMEDIATE', age: 30, rankScore: 2 },
    { name: 'Sato', rank: 'ADVANCED', age: 28, rankScore: 3 },
    { name: 'Takahashi', rank: 'EXPERT', age: 35, rankScore: 4 },
    { name: 'Watanabe', rank: 'BEGINNER', age: 22, rankScore: 1 },
    { name: 'Ito', rank: 'INTERMEDIATE', age: 40, rankScore: 2 },
    { name: 'Yamamoto', rank: 'ADVANCED', age: 32, rankScore: 3 },
    { name: 'Nakamura', rank: 'EXPERT', age: 29, rankScore: 4 },
    { name: 'Kobayashi', rank: 'BEGINNER', age: 19, rankScore: 1 },
    { name: 'Kato', rank: 'INTERMEDIATE', age: 50, rankScore: 2 },
  ]

  for (const player of players) {
    await prisma.player.create({
      data: player,
    })
  }

  console.log('Seeding completed.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
