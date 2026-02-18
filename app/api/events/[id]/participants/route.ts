import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const body = await request.json()
        const { playerIds } = body // Array of player IDs

        // Create multiple participants
        // SQLite doesn't support createMany in Prisma completely in older versions, 
        // but Prisma 5+ supports it for SQLite. If not, use transaction.
        // For safety with potential duplicates (though @@unique handles it), we can use transaction or just loop.
        // createMany skipDuplicates is supported in recent Prisma versions for SQLite.

        // Using transaction for better compatibility if createMany has issues
        const transactions = playerIds.map((playerId: string) =>
            prisma.eventParticipant.create({
                data: {
                    eventId: id,
                    playerId: playerId
                }
            }).catch(() => null) // Ignore duplicates
        )

        await Promise.all(transactions)

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to add participants' }, { status: 500 })
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params // eventId
        const body = await request.json()
        const { playerId } = body

        await prisma.eventParticipant.deleteMany({
            where: {
                eventId: id,
                playerId: playerId
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to remove participant' }, { status: 500 })
    }
}
