'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button, Input, Card } from '@/components/ui-system'
import Link from 'next/link'
import { Player, Match, MatchParticipant, MatchTeamAssignment, GoalEvent } from '@prisma/client'

type MatchDetail = Match & {
    participants: (MatchParticipant & { player: Player })[]
    teamAssignments: (MatchTeamAssignment & { player: Player })[]
    goals: (GoalEvent & { player: Player })[]
}

type AssignmentResult = {
    assignments: (Player & { side: 'A' | 'B' | 'BENCH' })[]
    metrics: {
        teamA: any
        teamB: any
    }
}

export default function MatchDetailPage() {
    const { id } = useParams()
    const router = useRouter()
    const [match, setMatch] = useState<MatchDetail | null>(null)
    const [loading, setLoading] = useState(true)

    // Team Split State
    const [prompt, setPrompt] = useState('')
    const [draftResult, setDraftResult] = useState<AssignmentResult | null>(null)
    const [planDesc, setPlanDesc] = useState('')
    const [splitLoading, setSplitLoading] = useState(false)

    // Fetch Logic
    const loadMatch = async () => {
        try {
            const res = await fetch(`/api/matches/${id}`)
            if (res.ok) {
                const data = await res.json()
                setMatch(data)
            }
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }

    useEffect(() => {
        loadMatch()
    }, [id])

    // Actions
    const handleToggleFinish = async () => {
        if (!match) return
        const newStatus = !match.isFinished
        if (newStatus && !confirm('試合を終了しますか？（終了後はチーム変更ができなくなります）')) return

        try {
            const res = await fetch(`/api/matches/${id}/finish`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isFinished: newStatus })
            })
            if (res.ok) loadMatch()
        } catch (e) { alert('ステータス更新失敗') }
    }

    const handleSplitTeams = async () => {
        if (!match || match.isFinished) return
        setSplitLoading(true)
        try {
            const res = await fetch(`/api/matches/${id}/balance-teams`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            })
            if (res.ok) {
                const data = await res.json()
                setDraftResult(data.result)
                setPlanDesc(data.plan.desc)
            }
        } catch (e) { alert('チーム分けに失敗しました') }
        finally { setSplitLoading(false) }
    }

    const handleSaveTeams = async () => {
        if (!draftResult) return
        try {
            const res = await fetch(`/api/matches/${id}/team-assignments`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    assignments: draftResult.assignments.map(p => ({
                        playerId: p.id,
                        side: p.side
                    }))
                })
            })
            if (res.ok) {
                setDraftResult(null)
                setPlanDesc('')
                loadMatch() // Reload to show confirmed teams
            }
        } catch (e) { alert('保存に失敗しました') }
    }

    const handleAddGoal = async (playerId: string, side: 'A' | 'B') => {
        if (match?.isFinished) return
        try {
            const res = await fetch(`/api/matches/${id}/goals`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ playerId, side })
            })
            if (res.ok) loadMatch()
        } catch (e) { alert('ゴール追加失敗') }
    }

    const handleDeleteGoal = async (goalId: string) => {
        if (match?.isFinished) return
        if (!confirm('本当に削除しますか？')) return
        try {
            const res = await fetch(`/api/matches/${id}/goals`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ goalId })
            })
            if (res.ok) loadMatch()
        } catch (e) { alert('削除失敗') }
    }

    const handleNextMatch = async () => {
        if (!match?.eventId) return

        if (!confirm('次の試合を作成して移動しますか？')) return

        try {
            const res = await fetch('/api/matches', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    date: new Date().toISOString(),
                    location: match.location,
                    memo: 'Event Match',
                    eventId: match.eventId,
                    participantIds: match.participants.map(p => p.player.id)
                })
            })

            if (res.ok) {
                const newMatch = await res.json()
                router.push(`/matches/${newMatch.id}`)
            } else {
                alert('次の試合の作成に失敗しました')
            }
        } catch (e) {
            alert('次の試合の作成に失敗しました')
        }
    }

    const handleDeleteMatch = async () => {
        if (!confirm('本当にこの試合を削除しますか？\n削除すると、勝ち点・得点記録も取り消されます。')) return

        try {
            const res = await fetch(`/api/matches/${id}`, {
                method: 'DELETE',
            })
            if (res.ok) {
                if (match?.eventId) {
                    router.push(`/events/${match.eventId}`)
                } else {
                    router.push('/')
                }
            } else {
                alert('削除に失敗しました')
            }
        } catch (e) {
            alert('削除に失敗しました')
        }
    }

    if (loading) return <div className="p-8 text-center">読み込み中...</div>
    if (!match) return <div className="p-8 text-center text-red-500">試合が見つかりません</div>

    // Display Vars
    const teamA = match.teamAssignments.filter(a => a.side === 'A').map(a => a.player)
    const teamB = match.teamAssignments.filter(a => a.side === 'B').map(a => a.player)
    const bench = match.teamAssignments.filter(a => a.side === 'BENCH').map(a => a.player)
    const isTeamsSet = match.teamAssignments.length > 0

    return (
        <div className="space-y-8 pb-32">
            <header className="flex flex-col md:flex-row justify-between items-start gap-4">
                <div>
                    {match.eventId && (
                        <Link href={`/events/${match.eventId}`} className="text-sm text-blue-600 hover:underline mb-1 block">
                            ← イベントに戻る
                        </Link>
                    )}
                    <h1 className="text-2xl font-bold mb-1 flex items-center gap-3 flex-wrap">
                        {match.location || '場所未定'}
                        {match.isFinished && <span className="bg-gray-800 text-white text-xs px-2 py-1 rounded">試合終了</span>}
                        <span className="text-gray-500 text-base font-normal ml-2">{new Date(match.date).toLocaleDateString()}</span>
                    </h1>
                    {match.memo && <p className="text-gray-600">{match.memo}</p>}
                </div>

                <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1">
                    {!isTeamsSet && (
                        <div className="bg-yellow-50 text-yellow-800 px-4 py-2 rounded-md border border-yellow-200 text-sm whitespace-nowrap">
                            チーム未決定
                        </div>
                    )}
                    {match.isFinished ? (
                        <>
                            {match.eventId ? (
                                <Button onClick={handleNextMatch} className="bg-green-600 hover:bg-green-700 text-white whitespace-nowrap">
                                    次の試合へ →
                                </Button>
                            ) : (
                                <Button variant="outline" onClick={handleToggleFinish} className="whitespace-nowrap">再開する</Button>
                            )}
                            <Button
                                variant="primary"
                                onClick={handleDeleteMatch}
                                className="bg-gray-200 hover:bg-red-100 text-gray-600 hover:text-red-600 border-gray-300"
                                title="試合を削除"
                            >
                                🗑️
                            </Button>
                        </>
                    ) : (
                        <Button
                            variant="primary"
                            onClick={handleToggleFinish}
                            className="bg-red-600 hover:bg-red-700 text-white whitespace-nowrap"
                        >
                            試合終了
                        </Button>
                    )}
                </div>
            </header>

            {/* 1. Score Board (Only if teams set) */}
            {isTeamsSet && (
                <Card className="p-4 md:p-6 text-center bg-gray-900 text-white">
                    <div className="flex justify-center items-center gap-4 md:gap-16">
                        <div className="flex-1 text-right">
                            <h2 className="text-lg md:text-2xl font-bold text-red-400">Team A</h2>
                            <div className="text-sm md:text-base text-gray-400 mt-1">{teamA.length}名</div>
                        </div>
                        <div className="text-4xl md:text-6xl font-black font-mono tracking-widest bg-gray-800 px-4 py-2 rounded">
                            {match.teamAScore} - {match.teamBScore}
                        </div>
                        <div className="flex-1 text-left">
                            <h2 className="text-lg md:text-2xl font-bold text-blue-400">Team B</h2>
                            <div className="text-sm md:text-base text-gray-400 mt-1">{teamB.length}名</div>
                        </div>
                    </div>
                </Card>
            )}

            {/* 2. Team Splitter (Draft or Re-split) */}
            {!match.isFinished && <Card className="p-6">
                <h2 className="text-lg font-bold mb-4">{isTeamsSet ? 'チーム再編成' : 'チーム分け'}</h2>
                <div className="flex gap-2 mb-4">
                    <Input
                        value={prompt}
                        onChange={e => setPrompt(e.target.value)}
                        placeholder="例: 年齢で均等に、ランクバランス重視、など"
                    />
                    <Button onClick={handleSplitTeams} disabled={splitLoading}>
                        {splitLoading ? '計算中...' : '作成'}
                    </Button>
                </div>

                {planDesc && <p className="text-sm text-gray-600 mb-6 bg-gray-100 p-2 rounded">💡 {planDesc}</p>}

                {/* Draft Result Preview */}
                {draftResult && (
                    <div className="space-y-4 border-t pt-4">
                        <h3 className="font-bold text-center">プレビュー</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-red-50 p-4 rounded-md border border-red-100">
                                <h4 className="font-bold text-red-800 border-b border-red-200 pb-2 mb-2 flex justify-between">
                                    Team A
                                    <span className="text-xs font-normal">平均年齢: {draftResult.metrics.teamA.ageAvg}</span>
                                </h4>
                                <ul className="space-y-1 text-sm">
                                    {draftResult.assignments.filter(p => p.side === 'A').map(p => (
                                        <li key={p.id}>{p.name} <span className="text-xs text-gray-500">({p.rank}/{p.age})</span></li>
                                    ))}
                                </ul>
                            </div>
                            <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
                                <h4 className="font-bold text-blue-800 border-b border-blue-200 pb-2 mb-2 flex justify-between">
                                    Team B
                                    <span className="text-xs font-normal">平均年齢: {draftResult.metrics.teamB.ageAvg}</span>
                                </h4>
                                <ul className="space-y-1 text-sm">
                                    {draftResult.assignments.filter(p => p.side === 'B').map(p => (
                                        <li key={p.id}>{p.name} <span className="text-xs text-gray-500">({p.rank}/{p.age})</span></li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Bench in preview */}
                        {draftResult.assignments.some(p => p.side === 'BENCH') && (
                            <div className="bg-gray-100 p-3 rounded-md text-sm">
                                <span className="font-bold mr-2">Bench:</span>
                                {draftResult.assignments.filter(p => p.side === 'BENCH').map(p => p.name).join(', ')}
                            </div>
                        )}

                        <div className="flex justify-center gap-4 mt-4">
                            <Button variant="secondary" onClick={() => setDraftResult(null)}>キャンセル</Button>
                            <Button onClick={handleSaveTeams}>この編成で確定する</Button>
                        </div>
                    </div>
                )}
            </Card>}

            {/* 3. Confirmed Teams & Actions (Only if set and not drafting) */}
            {isTeamsSet && !draftResult && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Team A */}
                    <div className="space-y-4">
                        <div className="bg-red-50 p-4 rounded-lg border-2 border-red-100">
                            <h3 className="font-bold text-red-800 text-lg mb-4 text-center">Team A</h3>
                            <div className="space-y-2">
                                {teamA.map(player => (
                                    <div key={player.id} className="flex justify-between items-center bg-white p-2 rounded shadow-sm">
                                        <span>{player.name}</span>
                                        {!match.isFinished && <Button size="sm" variant="outline" className="text-xs h-7 py-0" onClick={() => handleAddGoal(player.id, 'A')}>
                                            ⚽️ Goal
                                        </Button>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Team B */}
                    <div className="space-y-4">
                        <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-100">
                            <h3 className="font-bold text-blue-800 text-lg mb-4 text-center">Team B</h3>
                            <div className="space-y-2">
                                {teamB.map(player => (
                                    <div key={player.id} className="flex justify-between items-center bg-white p-2 rounded shadow-sm">
                                        <span>{player.name}</span>
                                        {!match.isFinished && <Button size="sm" variant="outline" className="text-xs h-7 py-0" onClick={() => handleAddGoal(player.id, 'B')}>
                                            ⚽️ Goal
                                        </Button>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 4. Goal History */}
            {match.goals.length > 0 && (
                <Card className="p-6">
                    <h3 className="font-bold mb-4">得点経過</h3>
                    <div className="space-y-2">
                        {match.goals.map((goal, i) => (
                            <div key={goal.id} className="flex items-center gap-4 text-sm border-b pb-2 last:border-0">
                                <span className="text-gray-400 w-8">{match.goals.length - i}.</span>
                                <span className={`font-bold w-16 ${goal.side === 'A' ? 'text-red-600' : 'text-blue-600'}`}>
                                    Team {goal.side}
                                </span>
                                <span className="flex-1">{goal.player.name}</span>
                                {!match.isFinished && <button onClick={() => handleDeleteGoal(goal.id)} className="text-xs text-red-400 hover:text-red-600">削除</button>}
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    )
}
