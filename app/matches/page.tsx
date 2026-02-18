'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button, Card } from '@/components/ui-system'
import { Match, MatchParticipant } from '@prisma/client'

type MatchWithCount = Match & { _count: { participants: number } }

export default function MatchesPage() {
    const [matches, setMatches] = useState<MatchWithCount[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch('/api/matches')
            .then(res => res.json())
            .then(data => {
                setMatches(data)
                setLoading(false)
            })
    }, [])

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">試合一覧</h1>
                <Link href="/matches/new">
                    <Button>+ 試合を作成</Button>
                </Link>
            </div>

            <div className="grid gap-4">
                {loading ? (
                    <p className="text-gray-500 text-center py-8">読み込み中...</p>
                ) : matches.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <p className="text-gray-500 mb-4">まだ試合がありません</p>
                        <Link href="/matches/new"><Button>最初の試合を作る</Button></Link>
                    </div>
                ) : (
                    matches.map(match => (
                        <Link key={match.id} href={`/matches/${match.id}`}>
                            <Card className="p-6 hover:shadow-md transition-shadow cursor-pointer">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <div className="text-sm text-gray-500 mb-1">
                                            {new Date(match.date).toLocaleDateString()} @ {match.location || '場所未定'}
                                        </div>
                                        <div className="text-xl font-bold flex items-center gap-4">
                                            <span className="text-red-600">Team A</span>
                                            <span className="text-3xl">{match.teamAScore} - {match.teamBScore}</span>
                                            <span className="text-white bg-gray-800 px-2 py-0.5 rounded text-lg">Team B</span>
                                        </div>
                                        {match.memo && <p className="text-gray-600 mt-2 text-sm">{match.memo}</p>}
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm text-gray-500">参加者</div>
                                        <div className="text-2xl font-bold">{match._count.participants}名</div>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    ))
                )}
            </div>
        </div>
    )
}
