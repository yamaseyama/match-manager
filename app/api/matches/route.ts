import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
    const matches = await prisma.match.findMany({
        orderBy: { date: 'desc' },
        include: {
            _count: {
                select: { participants: true },
            },
            participants: true,
        }
    })
    return NextResponse.json(matches)
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { location, memo, participantIds, eventId } = body // participantIds: string[]

        // Transaction to create match and add participants
        const match = await prisma.$transaction(async (tx) => {
            const newMatch = await tx.match.create({
                data: {
                    location,
                    memo,
                    event: eventId ? { connect: { id: eventId } } : undefined,
                },
            })

            if (participantIds && participantIds.length > 0) {
                await tx.matchParticipant.createMany({
                    data: participantIds.map((pid: string) => ({
                        matchId: newMatch.id,
                        playerId: pid,
                    })),
                })
            }

            return newMatch
        })

        return NextResponse.json(match)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to create match' }, { status: 500 })
    }
}
