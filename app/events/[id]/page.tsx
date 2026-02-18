'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button, Input, Card } from '@/components/ui-system'
import Link from 'next/link'

type Player = {
    id: string
    name: string
    rank: string
    age: number
}

type EventDetail = {
    id: string
    date: string
    location: string | null
    memo: string | null
    participants: { player: Player }[]
    matches: {
        id: string
        teamAScore: number
        teamBScore: number
        isFinished: boolean
        createdAt: string
        _count: { goals: number }
    }[]
}

export default function EventDetailPage() {
    const { id } = useParams()
    const router = useRouter()
    const [event, setEvent] = useState<EventDetail | null>(null)
    const [allPlayers, setAllPlayers] = useState<Player[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]) // For adding participants

    const loadEvent = async () => {
        try {
            const [eventRes, playersRes] = await Promise.all([
                fetch(`/api/events/${id}`),
                fetch('/api/players')
            ])

            if (eventRes.ok && playersRes.ok) {
                setEvent(await eventRes.json())
                setAllPlayers(await playersRes.json())
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadEvent()
    }, [id])

    const handleAddParticipants = async () => {
        try {
            const res = await fetch(`/api/events/${id}/participants`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ playerIds: selectedPlayers })
            })
            if (res.ok) {
                loadEvent()
                setSelectedPlayers([])
            }
        } catch (e) { alert('追加失敗') }
    }

    const handleCreateMatch = async () => {
        // Create match linked to this event with ALL event participants
        if (!event) return
        try {
            const res = await fetch('/api/matches', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    date: new Date().toISOString(), // Match happens now
                    location: event.location,
                    memo: 'Event Match',
                    eventId: event.id,
                    participantIds: event.participants.map(p => p.player.id)
                })
            })
            if (res.ok) {
                const match = await res.json()
                router.push(`/matches/${match.id}`)
            }
        } catch (e) { alert('試合作成失敗') }
    }

    if (loading) return <div>Loading...</div>
    if (!event) return <div>Not Found</div>

    // Filter players not yet in event
    const participantIds = new Set(event.participants.map(p => p.player.id))
    const availablePlayers = allPlayers.filter(p => !participantIds.has(p.id))

    return (
        <div className="space-y-8 pb-20">
            <header>
                <Link href="/events" className="text-blue-600 hover:underline mb-2 block">← イベント一覧に戻る</Link>
                <h1 className="text-2xl font-bold">
                    {new Date(event.date).toLocaleDateString()}
                    {event.location && <span className="ml-2 font-normal text-gray-600">@ {event.location}</span>}
                </h1>
                {event.memo && <p className="text-gray-600">{event.memo}</p>}
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left Column: Participants */}
                <div className="md:col-span-1 space-y-6">
                    <Card className="p-4">
                        <h2 className="font-bold mb-4">参加メンバー ({event.participants.length}名)</h2>
                        <ul className="space-y-2 mb-4 max-h-60 overflow-y-auto">
                            {event.participants.map(p => (
                                <li key={p.player.id} className="text-sm bg-gray-50 p-2 rounded flex justify-between">
                                    <span>{p.player.name}</span>
                                    <span className="text-gray-400 text-xs">({p.player.rank})</span>
                                </li>
                            ))}
                        </ul>

                        <div className="border-t pt-4">
                            <h3 className="font-bold text-sm mb-2">メンバー追加</h3>
                            <div className="space-y-2 max-h-40 overflow-y-auto border p-2 rounded mb-2">
                                {availablePlayers.map(player => (
                                    <label key={player.id} className="flex items-center space-x-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={selectedPlayers.includes(player.id)}
                                            onChange={e => {
                                                if (e.target.checked) setSelectedPlayers([...selectedPlayers, player.id])
                                                else setSelectedPlayers(selectedPlayers.filter(id => id !== player.id))
                                            }}
                                        />
                                        <span>{player.name}</span>
                                    </label>
                                ))}
                            </div>
                            <Button
                                onClick={handleAddParticipants}
                                disabled={selectedPlayers.length === 0}
                                className="w-full text-sm"
                            >
                                追加する
                            </Button>
                        </div>
                    </Card>
                </div>

                {/* Right Column: Matches */}
                <div className="md:col-span-2 space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold">試合一覧</h2>
                        <Button onClick={handleCreateMatch} disabled={event.participants.length < 2}>
                            新しい試合を始める
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {event.matches.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">まだ試合が行われていません</p>
                        ) : (
                            event.matches.map((match, i) => (
                                <Link href={`/matches/${match.id}`} key={match.id} className="block">
                                    <Card className={`p-4 hover:shadow-md transition-shadow ${match.isFinished ? 'bg-gray-50' : 'bg-white border-blue-200 border-2'}`}>
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                                            <div className="flex justify-between w-full md:w-auto">
                                                <div>
                                                    <span className="font-bold text-lg mr-4">第{event.matches.length - i}試合</span>
                                                    <span className="text-gray-500 text-sm">{new Date(match.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                                <div className="md:hidden">
                                                    {match.isFinished ? (
                                                        <span className="font-bold text-xl text-gray-700">
                                                            {match.teamAScore} - {match.teamBScore}
                                                        </span>
                                                    ) : (
                                                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-bold">
                                                            進行中
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="hidden md:block text-center px-4">
                                                {match.isFinished ? (
                                                    <span className="font-bold text-xl text-gray-700">
                                                        {match.teamAScore} - {match.teamBScore}
                                                    </span>
                                                ) : (
                                                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-bold">
                                                        進行中
                                                    </span>
                                                )}
                                            </div>

                                            <div className="text-sm text-gray-500 w-full md:w-auto text-right">
                                                ゴール: {match._count.goals}
                                            </div>
                                        </div>
                                    </Card>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
