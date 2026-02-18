import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const players = await prisma.player.findMany({
            include: {
                goals: true, // 全ゴール取得（重いがMVPではOK）
                teamAssignments: {
                    include: {
                        match: true
                    }
                }
            }
        })

        const stats = players.map(p => {
            let goals = p.goals.length
            let points = 0
            let wins = 0
            let draws = 0
            let losses = 0
            let matches = 0

            p.teamAssignments.forEach(participation => {
                if (participation.side === 'BENCH') return

                matches++
                const match = participation.match
                const mySide = participation.side
                const myScore = mySide === 'A' ? match.teamAScore : match.teamBScore
                const enemyScore = mySide === 'A' ? match.teamBScore : match.teamAScore

                if (myScore > enemyScore) {
                    points += 3
                    wins++
                } else if (myScore === enemyScore) {
                    points += 1
                    draws++
                } else {
                    losses++
                }
            })

            return {
                id: p.id,
                name: p.name,
                rank: p.rank,
                age: p.age,
                goals,
                points,
                wins,
                draws,
                losses,
                matches,
                goalsPerMatch: matches > 0 ? (goals / matches).toFixed(2) : 0
            }
        })

        // Sort by points desc, then goals desc
        stats.sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points
            return b.goals - a.goals
        })

        return NextResponse.json(stats)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
    }
}
