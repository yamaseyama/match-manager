'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Button, Input, Card } from '@/components/ui-system'
import { Player } from '@prisma/client'

type FormData = {
    location: string
    memo: string
}

export default function NewMatchPage() {
    const router = useRouter()
    const [players, setPlayers] = useState<Player[]>([])
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
    const { register, handleSubmit } = useForm<FormData>()

    // Load players
    useEffect(() => {
        fetch('/api/players')
            .then(res => res.json())
            .then(setPlayers)
    }, [])

    const togglePlayer = (id: string) => {
        const newSet = new Set(selectedIds)
        if (newSet.has(id)) newSet.delete(id)
        else newSet.add(id)
        setSelectedIds(newSet)
    }

    const onSubmit = async (data: FormData) => {
        if (selectedIds.size < 2) {
            alert('少なくとも2人の参加者を選択してください')
            return
        }

        try {
            const res = await fetch('/api/matches', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...data,
                    participantIds: Array.from(selectedIds)
                }),
            })

            if (res.ok) {
                const match = await res.json()
                router.push(`/matches/${match.id}`)
            }
        } catch (error) {
            alert('試合作成に失敗しました')
        }
    }

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <h1 className="text-2xl font-bold">新しい試合を作成</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <Card className="p-6">
                    <h2 className="text-lg font-bold mb-4">基本情報</h2>
                    <div className="grid gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">場所</label>
                            <Input {...register('location')} placeholder="フットサルコートA" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">メモ</label>
                            <Input {...register('memo')} placeholder="練習試合" />
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold">参加者選択 ({selectedIds.size}名)</h2>
                        <div className="space-x-2">
                            <Button type="button" size="sm" variant="secondary" onClick={() => setSelectedIds(new Set(players.map(p => p.id)))}>全選択</Button>
                            <Button type="button" size="sm" variant="outline" onClick={() => setSelectedIds(new Set())}>解除</Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-96 overflow-y-auto p-2 border rounded-md">
                        {players.map(player => (
                            <div
                                key={player.id}
                                onClick={() => togglePlayer(player.id)}
                                className={`p-3 rounded-md cursor-pointer border transition-colors flex justify-between items-center
                  ${selectedIds.has(player.id) ? 'bg-blue-50 border-blue-500' : 'bg-white border-gray-200 hover:bg-gray-50'}
                `}
                            >
                                <div>
                                    <div className="font-bold text-sm">{player.name}</div>
                                    <div className="text-xs text-gray-500">{player.rank} / {player.age}歳</div>
                                </div>
                                {selectedIds.has(player.id) && <span className="text-blue-600">✓</span>}
                            </div>
                        ))}
                    </div>
                </Card>

                <div className="flex justify-end gap-4">
                    <Button type="button" variant="secondary" onClick={() => router.back()}>キャンセル</Button>
                    <Button type="submit">作成してチーム分けへ</Button>
                </div>
            </form>
        </div>
    )
}
