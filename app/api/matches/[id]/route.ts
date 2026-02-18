import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const match = await prisma.match.findUnique({
            where: { id },
            include: {
                participants: {
                    include: { player: true },
                },
                teamAssignments: {
                    include: { player: true },
                },
                goals: {
                    include: { player: true },
                    orderBy: { createdAt: 'desc' }
                }
            },
        })

        if (!match) {
            return NextResponse.json({ error: 'Match not found' }, { status: 404 })
        }

        return NextResponse.json(match)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to fetch match' }, { status: 500 })
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        // Cascade delete is handled by database, but we can be explicit if needed
        await prisma.match.delete({
            where: { id },
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Delete match error:', error)
        return NextResponse.json({ error: 'Failed to delete match' }, { status: 500 })
    }
}

// Reuse balance-teams logic defined previously...
// Wait, I already created app/api/matches/[id]/balance-teams/route.ts
// But I need to create app/api/matches/[id]/route.ts for GET
