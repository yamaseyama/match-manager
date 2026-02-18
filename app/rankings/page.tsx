'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui-system'

type PlayerStats = {
    id: string
    name: string
    rank: string
    age: number
    goals: number
    points: number
    wins: number
    draws: number
    losses: number
    matches: number
    goalsPerMatch: string
}

export default function RankingsPage() {
    const [stats, setStats] = useState<PlayerStats[]>([])
    const [loading, setLoading] = useState(true)
    const [tab, setTab] = useState<'points' | 'goals'>('points')

    useEffect(() => {
        fetch('/api/stats')
            .then(res => res.json())
            .then(data => {
                setStats(data)
                setLoading(false)
            })
    }, [])

    // Sort based on tab
    const sortedStats = [...stats].sort((a, b) => {
        if (tab === 'points') {
            if (b.points !== a.points) return b.points - a.points
            return b.goals - a.goals // sub-sort by goals
        } else {
            if (b.goals !== a.goals) return b.goals - a.goals
            return b.points - a.points // sub-sort by points
        }
    })

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">個人ランキング</h1>
                <div className="bg-gray-100 p-1 rounded-lg inline-flex">
                    <button
                        onClick={() => setTab('points')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === 'points' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        勝ち点順
                    </button>
                    <button
                        onClick={() => setTab('goals')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === 'goals' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        得点順
                    </button>
                </div>
            </div>

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                        <thead className="bg-gray-50 text-gray-700 uppercase">
                            <tr>
                                <th className="px-6 py-3 w-10">#</th>
                                <th className="px-6 py-3">名前</th>
                                <th className={`px-6 py-3 text-right ${tab === 'points' ? 'bg-blue-50 text-blue-800' : ''}`}>勝ち点</th>
                                <th className={`px-6 py-3 text-right ${tab === 'goals' ? 'bg-blue-50 text-blue-800' : ''}`}>得点</th>
                                <th className="px-6 py-3 text-right">試合数</th>
                                <th className="px-6 py-3 text-right">勝/分/負</th>
                                <th className="px-6 py-3 text-right">得点率</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan={7} className="p-6 text-center">読み込み中...</td></tr>
                            ) : sortedStats.map((player, index) => (
                                <tr key={player.id} className="bg-white hover:bg-gray-50">
                                    <td className="px-6 py-4 font-bold text-gray-400">{index + 1}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{player.name}</td>
                                    <td className={`px-6 py-4 text-right font-bold text-lg ${tab === 'points' ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}>{player.points}</td>
                                    <td className={`px-6 py-4 text-right font-bold ${tab === 'goals' ? 'bg-blue-50 text-blue-600 text-lg' : 'text-gray-600'}`}>{player.goals}</td>
                                    <td className="px-6 py-4 text-right">{player.matches}</td>
                                    <td className="px-6 py-4 text-right text-gray-500">
                                        {player.wins}-{player.draws}-{player.losses}
                                    </td>
                                    <td className="px-6 py-4 text-right text-gray-400">{player.goalsPerMatch}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    )
}
