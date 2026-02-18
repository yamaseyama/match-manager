import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
    const players = await prisma.player.findMany({
        orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(players)
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        // Simplified validation. Real app should use Zod here.
        const { name, rank, age, rankScore } = body

        const player = await prisma.player.create({
            data: {
                name,
                rank,
                age: Number(age),
                rankScore: Number(rankScore),
            },
        })
        return NextResponse.json(player)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create player' }, { status: 500 })
    }
}
