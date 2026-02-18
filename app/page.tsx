import Link from 'next/link'
import { Button, Card } from '@/components/ui-system'

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="text-center py-12">
        <h1 className="text-4xl font-bold mb-4">紅白戦Manager ⚽️</h1>
        <p className="text-xl text-gray-600 mb-8">
          年齢・ランクを考慮したチーム分けと、試合結果の記録を簡単に。
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/events">
            <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white">
              📅 イベント(開催日)管理
            </Button>
          </Link>
          <Link href="/matches/new">
            <Button variant="outline" size="lg">単発マッチ作成</Button>
          </Link>
          <Link href="/players">
            <Button variant="secondary" size="lg">選手を登録する</Button>
          </Link>
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-2">チーム分け機能</h2>
          <p className="text-gray-600">
            「20代を多めに」「ランク均等で」など、自然な日本語で指示するだけで
            最適なチーム分けを提案します。
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-2">成績管理</h2>
          <p className="text-gray-600">
            試合ごとのゴール・アシスト（将来機能）や勝敗を記録し、
            個人ランキングを自動集計します。
          </p>
        </Card>
      </div>
    </div>
  )
}
