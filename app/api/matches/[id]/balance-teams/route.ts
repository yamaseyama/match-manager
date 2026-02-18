import { prisma } from '@/lib/prisma'
import { parsePrompt, splitTeams } from '@/lib/team-splitter'
import { NextResponse } from 'next/server'

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> } // Next.js 15+ dynamic params are async
) {
    try {
        const { id } = await params
        const body = await request.json()
        const { prompt } = body

        // 1. Get Match Participants
        const match = await prisma.match.findUnique({
            where: { id },
            include: {
                participants: {
                    include: { player: true },
                },
            },
        })

        if (!match) {
            return NextResponse.json({ error: 'Match not found' }, { status: 404 })
        }

        const participants = match.participants.map(p => p.player)

        if (participants.length === 0) {
            return NextResponse.json({ error: 'No participants in this match' }, { status: 400 })
        }

        // 2. Parse Prompt
        const plan = parsePrompt(prompt || '')

        // 3. Split Teams
        const result = splitTeams(participants, plan)

        return NextResponse.json({
            plan,
            result
        })

    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to balance teams' }, { status: 500 })
    }
}
