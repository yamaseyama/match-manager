import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const body = await request.json()
        const { isFinished } = body

        const match = await prisma.match.update({
            where: { id },
            data: { isFinished },
        })

        return NextResponse.json(match)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to update match status' }, { status: 500 })
    }
}
