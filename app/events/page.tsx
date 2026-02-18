'use client'

import { useState, useEffect } from 'react'
import { Button, Input, Card } from '@/components/ui-system'
import Link from 'next/link'

type Event = {
    id: string
    date: string
    location: string | null
    memo: string | null
    _count: {
        participants: number
        matches: number
    }
}

export default function EventsPage() {
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)

    // Form State
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [location, setLocation] = useState('')
    const [memo, setMemo] = useState('')

    const fetchEvents = async () => {
        const res = await fetch('/api/events')
        if (res.ok) {
            setEvents(await res.json())
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchEvents()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const res = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date, location, memo })
            })
            if (res.ok) {
                // Reset form and reload
                setDate(new Date().toISOString().split('T')[0])
                setLocation('')
                setMemo('')
                fetchEvents()
            } else {
                alert('作成に失敗しました (Server Error)')
            }
        } catch (error) {
            alert('作成に失敗しました (Network Error)')
        }
    }

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold">イベント管理 (日程一覧)</h1>

            {/* Create Form */}
            <Card className="p-6">
                <h2 className="text-lg font-bold mb-4">新しい日程を作成</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">開催日</label>
                            <Input
                                type="date"
                                value={date}
                                onChange={e => setDate(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">場所</label>
                            <Input
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                                placeholder="フットサルコートなど"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">メモ</label>
                            <Input
                                value={memo}
                                onChange={e => setMemo(e.target.value)}
                                placeholder="備考"
                            />
                        </div>
                    </div>
                    <div className="text-right">
                        <Button type="submit">作成する</Button>
                    </div>
                </form>
            </Card>

            {/* List */}
            <div className="space-y-4">
                {loading ? <p>読み込み中...</p> : events.map(event => (
                    <Link href={`/events/${event.id}`} key={event.id} className="block">
                        <Card className="p-6 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-bold">
                                        {new Date(event.date).toLocaleDateString()}
                                        {event.location && <span className="ml-2 font-normal text-gray-600">@ {event.location}</span>}
                                    </h3>
                                    {event.memo && <p className="text-gray-500 text-sm mt-1">{event.memo}</p>}
                                </div>
                                <div className="text-right text-sm text-gray-600">
                                    <div className="bg-blue-50 text-blue-800 px-3 py-1 rounded inline-block mr-2">
                                        参加者: {event._count.participants}名
                                    </div>
                                    <div className="bg-green-50 text-green-800 px-3 py-1 rounded inline-block">
                                        試合数: {event._count.matches}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}
