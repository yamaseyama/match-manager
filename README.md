# 紅白戦Manager (Azure Planetoid)

紅白戦のチーム分けと記録管理を行うWebアプリケーションです。
年齢やランクを考慮した公平なチーム分けを、自然言語の指示で自動生成できます。

## 主な機能
- 選手登録（名前、ランク、年齢）
- 試合作成・参加者選択
- **プロンプト駆動のチーム分け**
  - 「年齢で均等に」「ランク重視で」などの指示が可能
- スコア・ゴール記録
- 個人成績ランキング集計

## 技術スタック
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Style**: TailwindCSS
- **Database**: SQLite (via Prisma)

## セットアップ手順

### 1. 依存ライブラリのインストール
```bash
npm install
```

### 2. データベースのセットアップ
`.env` ファイルが設定されていることを確認し、以下を実行します。
```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 3. 開発サーバーの起動
```bash
npm run dev
```
ブラウザで http://localhost:3000 にアクセスしてください。

## チーム分けの仕組み
`lib/team-splitter.ts` にロジックがあります。
入力されたプロンプトからキーワード（年齢、ランク、均等、偏りなど）を抽出し、
目的関数（Objective Function）を設定して、貪欲法＋局所探索で最適解を求めます。
