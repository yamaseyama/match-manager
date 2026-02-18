import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const body = await request.json()
        const { assignments } = body // { playerId: string, side: 'A'|'B'|'BENCH' }[]

        // Transaction to replace assignments
        await prisma.$transaction(async (tx) => {
            // Clear existing
            await tx.matchTeamAssignment.deleteMany({
                where: { matchId: id },
            })

            // Insert new
            if (assignments && assignments.length > 0) {
                await tx.matchTeamAssignment.createMany({
                    data: assignments.map((a: any) => ({
                        matchId: id,
                        playerId: a.playerId,
                        side: a.side,
                    })),
                })
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to save assignments' }, { status: 500 })
    }
}
