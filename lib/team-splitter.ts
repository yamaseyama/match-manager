import { Player } from '@prisma/client'

export type SplitObjective = 'BALANCE' | 'BIAS'
export type SplitMetric = 'rankScore' | 'age'

export type SplitPlan = {
    objective: SplitObjective
    metrics: SplitMetric[]
    metricWeights: Record<SplitMetric, number>
    desc: string // 解析結果の説明（ユーザー表示用）
}

export type AssignedPlayer = Player & { side: 'A' | 'B' | 'BENCH' }

export type AssignmentResult = {
    assignments: AssignedPlayer[]
    metrics: {
        teamA: TeamMetrics
        teamB: TeamMetrics
    }
}

type TeamMetrics = {
    count: number
    rankSum: number
    ageAvg: number
    ageSum: number
}

// -----------------------------------------------------------------------------
// 1. Prompt Parser (Rule-based)
// -----------------------------------------------------------------------------
export function parsePrompt(prompt: string): SplitPlan {
    const p = prompt.toLowerCase()
    const metrics: SplitMetric[] = []
    let objective: SplitObjective = 'BALANCE'
    let descParts: string[] = []

    // Check metrics
    if (p.includes('年齢') || p.includes('age') || p.includes('若') || p.includes('高')) {
        metrics.push('age')
        descParts.push('年齢')
    }
    if (p.includes('ランク') || p.includes('rank') || p.includes('強') || p.includes('弱') || p.includes('実力') || p.includes('レベル')) {
        metrics.push('rankScore')
        descParts.push('ランク')
    }

    // Default metric if none found
    if (metrics.length === 0) {
        metrics.push('rankScore') // Default
        descParts.push('ランク(デフォルト)')
    }

    // Check objective
    if (p.includes('偏') || p.includes('bias') || p.includes('寄')) {
        objective = 'BIAS'
        descParts.push('偏らせる')
    } else {
        objective = 'BALANCE'
        descParts.push('均等')
    }

    // Weights (Simple heuristic)
    const metricWeights: Record<SplitMetric, number> = {
        rankScore: 0,
        age: 0,
    }

    // Assign main weight to the first found metric
    const mainMetric = metrics[0]
    metricWeights[mainMetric] = 1.0

    // If multiple metrics, give secondary weight
    if (metrics.length > 1) {
        metricWeights[metrics[1]] = 0.5
    }

    return {
        objective,
        metrics,
        metricWeights,
        desc: `${descParts.join('・')}の方針でチーム分けします`,
    }
}

// -----------------------------------------------------------------------------
// 2. Team Splitter Algorithm (Greedy + Local Search)
// -----------------------------------------------------------------------------
export function splitTeams(players: Player[], plan: SplitPlan): AssignmentResult {
    // Deep copy to avoid mutation issues if any
    let pool = [...players]
    const totalPlayers = pool.length

    // Shuffle for randomness (important for same requests)
    pool = shuffle(pool)

    // Sort by primary metric for Greedy approach initial distribution
    const primaryMetric = plan.metrics[0]
    pool.sort((a, b) => (b as any)[primaryMetric] - (a as any)[primaryMetric])

    // Initial Assignment: ZigZag (A, B, B, A, ...) or simple Alternate
    // To handle odd numbers, we might determine BENCH first or handle it in loop
    // Here we fill A and B until full, remainder goes to BENCH if necessary (later constraint)

    let teamA: Player[] = []
    let teamB: Player[] = []
    const bench: Player[] = []

    // Simple greedy distribution to keep balance
    pool.forEach((player, i) => {
        // Current metric sums/avgs
        const scoreA = calculateScore(teamA, plan)
        const scoreB = calculateScore(teamB, plan)

        // Attempt to add to the side that minimizes the difference
        // Or just strictly alternating for simplicity then optimize later?
        // Let's do simple alternating for initial state to ensure size balance
        if (i % 2 === 0) {
            teamA.push(player)
        } else {
            teamB.push(player)
        }
    })

    // Improve with Swaps (Local Search)
    // iterate X times
    const MAX_ITERATIONS = 1000
    let currentDiff = getTotalDiff(teamA, teamB, plan)

    for (let i = 0; i < MAX_ITERATIONS; i++) {
        // Pick random player from A and B
        if (teamA.length === 0 || teamB.length === 0) break

        const idxA = Math.floor(Math.random() * teamA.length)
        const idxB = Math.floor(Math.random() * teamB.length)

        const playerA = teamA[idxA]
        const playerB = teamB[idxB]

        // Swap tentatively
        const newTeamA = [...teamA]
        newTeamA[idxA] = playerB
        const newTeamB = [...teamB]
        newTeamB[idxB] = playerA

        const newDiff = getTotalDiff(newTeamA, newTeamB, plan)

        if (newDiff < currentDiff) {
            // Accept swap
            teamA = newTeamA
            teamB = newTeamB
            currentDiff = newDiff
        }
    }

    // Handle odd number (Bench)
    // If |A - B| > 1, move to bench? Or strict requirement: team size diff <= 1
    // With simple alternating, diff is at most 1.

    // Calculate final metrics
    const assignments: AssignedPlayer[] = [
        ...teamA.map(p => ({ ...p, side: 'A' as const })),
        ...teamB.map(p => ({ ...p, side: 'B' as const })),
        ...bench.map(p => ({ ...p, side: 'BENCH' as const })),
    ]

    return {
        assignments,
        metrics: {
            teamA: getTeamMetrics(teamA),
            teamB: getTeamMetrics(teamB),
        },
    }
}

function calculateScore(team: Player[], plan: SplitPlan): number {
    // A scalar value representing the team's "strength" based on plan
    let score = 0
    if (plan.metrics.includes('rankScore')) {
        score += getSum(team, 'rankScore') * plan.metricWeights.rankScore
    }
    if (plan.metrics.includes('age')) {
        // For age, usually we want Average balance, but here let's use Sum for simplicity in Greedy
        // Or scale it. 
        score += getSum(team, 'age') * plan.metricWeights.age * 0.1 // Age scale adjustment
    }
    return score
}

function getTotalDiff(teamA: Player[], teamB: Player[], plan: SplitPlan): number {
    let diff = 0

    if (plan.metrics.includes('rankScore')) {
        const sumA = getSum(teamA, 'rankScore')
        const sumB = getSum(teamB, 'rankScore')
        diff += Math.abs(sumA - sumB) * 10 // Weight rank diff heavily
    }

    if (plan.metrics.includes('age')) {
        const avgA = getAvg(teamA, 'age')
        const avgB = getAvg(teamB, 'age')
        diff += Math.abs(avgA - avgB) * 1 // Age avg diff
    }

    return diff
}

function getSum(players: Player[], key: keyof Player): number {
    return players.reduce((sum, p) => sum + (Number(p[key]) || 0), 0)
}

function getAvg(players: Player[], key: keyof Player): number {
    if (players.length === 0) return 0
    return getSum(players, key) / players.length
}

function getTeamMetrics(players: Player[]): TeamMetrics {
    return {
        count: players.length,
        rankSum: getSum(players, 'rankScore'),
        ageSum: getSum(players, 'age'),
        ageAvg: parseFloat(getAvg(players, 'age').toFixed(1)),
    }
}

function shuffle<T>(array: T[]): T[] {
    let currentIndex = array.length, randomIndex;

    // While there remain elements to shuffle.
    while (currentIndex != 0) {

        // Pick a remaining element.
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        // And swap it with the current element.
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }

    return array;
}
