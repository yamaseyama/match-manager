import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const event = await prisma.event.findUnique({
            where: { id },
            include: {
                participants: {
                    include: { player: true },
                    orderBy: { player: { rankScore: 'desc' } }
                },
                matches: {
                    orderBy: { createdAt: 'desc' },
                    include: {
                        _count: { select: { goals: true } }
                    }
                }
            },
        })

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 })
        }

        return NextResponse.json(event)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch event' }, { status: 500 })
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const body = await request.json()
        const event = await prisma.event.update({
            where: { id },
            data: {
                location: body.location,
                memo: body.memo,
                date: body.date ? new Date(body.date) : undefined
            }
        })
        return NextResponse.json(event)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update event' }, { status: 500 })
    }
}
