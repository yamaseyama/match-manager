import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const body = await request.json()
        const { playerId, side, minute } = body

        const goal = await prisma.$transaction(async (tx) => {
            // Create GoalEvent
            const newGoal = await tx.goalEvent.create({
                data: {
                    matchId: id,
                    playerId,
                    side,
                    minute: minute ? parseInt(minute) : undefined,
                },
            })

            // Update Match score
            if (side === 'A') {
                await tx.match.update({
                    where: { id },
                    data: { teamAScore: { increment: 1 } },
                })
            } else {
                await tx.match.update({
                    where: { id },
                    data: { teamBScore: { increment: 1 } },
                })
            }

            return newGoal
        })

        return NextResponse.json(goal)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to add goal' }, { status: 500 })
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    // Goal削除は少し複雑（スコア減算が必要）。
    // bodyにgoalIdを受け取る形で実装
    try {
        const { id: matchId } = await params
        const body = await request.json()
        const { goalId } = body

        await prisma.$transaction(async (tx) => {
            const goal = await tx.goalEvent.findUnique({
                where: { id: goalId }
            })
            if (!goal) throw new Error('Goal not found')

            await tx.goalEvent.delete({ where: { id: goalId } })

            if (goal.side === 'A') {
                await tx.match.update({
                    where: { id: matchId },
                    data: { teamAScore: { decrement: 1 } }
                })
            } else {
                await tx.match.update({
                    where: { id: matchId },
                    data: { teamBScore: { decrement: 1 } }
                })
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete goal' }, { status: 500 })
    }
}
