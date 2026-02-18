import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const events = await prisma.event.findMany({
            orderBy: { date: 'desc' },
            include: {
                _count: {
                    select: { participants: true, matches: true }
                }
            }
        })
        return NextResponse.json(events)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const event = await prisma.event.create({
            data: {
                date: new Date(body.date),
                location: body.location,
                memo: body.memo,
            },
        })
        return NextResponse.json(event)
    } catch (error) {
        console.error('Event creation error:', error)
        return NextResponse.json({ error: 'Failed to create event' }, { status: 500 })
    }
}
