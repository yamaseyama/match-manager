'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button, Input, Card } from '@/components/ui-system'
import { Player } from '@prisma/client'

const schema = z.object({
    name: z.string().min(1, '名前は必須です'),
    rank: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']),
    age: z.coerce.number().min(5).max(100),
})

type FormData = z.infer<typeof schema>

const rankOptions = [
    { value: 'BEGINNER', label: '初級', score: 1 },
    { value: 'INTERMEDIATE', label: '中級', score: 2 },
    { value: 'ADVANCED', label: '上級', score: 3 },
    { value: 'EXPERT', label: '超級', score: 4 },
]

export default function PlayersPage() {
    const [players, setPlayers] = useState<Player[]>([])
    const [loading, setLoading] = useState(true)

    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema) as any,
        defaultValues: {
            rank: 'BEGINNER',
            age: 25,
        }
    })

    // Fetch players
    useEffect(() => {
        fetch('/api/players')
            .then(res => res.json())
            .then(data => {
                setPlayers(data)
                setLoading(false)
            })
    }, [])

    const onSubmit = async (data: FormData) => {
        const rankScore = rankOptions.find(r => r.value === data.rank)?.score || 1

        try {
            const res = await fetch('/api/players', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...data, rankScore }),
            })

            if (res.ok) {
                const newPlayer = await res.json()
                setPlayers([newPlayer, ...players])
                reset()
            }
        } catch (error) {
            alert('登録に失敗しました')
        }
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">選手管理</h1>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Form */}
                <div className="md:col-span-1">
                    <Card className="p-6 sticky top-24">
                        <h2 className="text-lg font-bold mb-4">新規登録</h2>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">名前</label>
                                <Input {...register('name')} placeholder="田中 太郎" />
                                {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">ランク</label>
                                <select
                                    {...register('rank')}
                                    className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    {rankOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">年齢</label>
                                <Input type="number" {...register('age')} />
                                {errors.age && <p className="text-red-500 text-sm">{errors.age.message}</p>}
                            </div>

                            <Button type="submit" className="w-full">登録する</Button>
                        </form>
                    </Card>
                </div>

                {/* List */}
                <div className="md:col-span-2">
                    <Card className="overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-700 uppercase">
                                <tr>
                                    <th className="px-6 py-3">名前</th>
                                    <th className="px-6 py-3">ランク</th>
                                    <th className="px-6 py-3">年齢</th>
                                    <th className="px-6 py-3 text-right">登録日</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {loading ? (
                                    <tr><td colSpan={4} className="p-6 text-center">読み込み中...</td></tr>
                                ) : players.map(player => (
                                    <tr key={player.id} className="bg-white hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{player.name}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                        ${player.rank === 'BEGINNER' ? 'bg-green-100 text-green-800' :
                                                    player.rank === 'INTERMEDIATE' ? 'bg-blue-100 text-blue-800' :
                                                        player.rank === 'ADVANCED' ? 'bg-purple-100 text-purple-800' :
                                                            'bg-red-100 text-red-800'}`}>
                                                {rankOptions.find(r => r.value === player.rank)?.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">{player.age}歳</td>
                                        <td className="px-6 py-4 text-right text-gray-500">
                                            {new Date(player.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </Card>
                </div>
            </div>
        </div>
    )
}
