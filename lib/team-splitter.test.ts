import { splitTeams, parsePrompt, Player } from './team-splitter'

const mockPlayers: Player[] = [
    { id: '1', name: 'P1', rank: 'BEGINNER', age: 20, rankScore: 1, createdAt: new Date(), updatedAt: new Date() },
    { id: '2', name: 'P2', rank: 'BEGINNER', age: 22, rankScore: 1, createdAt: new Date(), updatedAt: new Date() },
    { id: '3', name: 'P3', rank: 'INTERMEDIATE', age: 30, rankScore: 2, createdAt: new Date(), updatedAt: new Date() },
    { id: '4', name: 'P4', rank: 'INTERMEDIATE', age: 32, rankScore: 2, createdAt: new Date(), updatedAt: new Date() },
    { id: '5', name: 'P5', rank: 'ADVANCED', age: 40, rankScore: 3, createdAt: new Date(), updatedAt: new Date() },
    { id: '6', name: 'P6', rank: 'ADVANCED', age: 42, rankScore: 3, createdAt: new Date(), updatedAt: new Date() },
    { id: '7', name: 'P7', rank: 'EXPERT', age: 50, rankScore: 4, createdAt: new Date(), updatedAt: new Date() },
    { id: '8', name: 'P8', rank: 'EXPERT', age: 52, rankScore: 4, createdAt: new Date(), updatedAt: new Date() },
]

describe('parsePrompt', () => {
    it('detects age metric', () => {
        const plan = parsePrompt('年齢で分けて')
        expect(plan.metrics).toContain('age')
        expect(plan.objective).toBe('BALANCE')
    })

    it('detects rank metric', () => {
        const plan = parsePrompt('ランク均等')
        expect(plan.metrics).toContain('rankScore')
    })

    it('defaults to rank if unknown', () => {
        const plan = parsePrompt('適当に')
        expect(plan.metrics).toContain('rankScore')
    })
})

describe('splitTeams', () => {
    it('balances rank score', () => {
        const plan = parsePrompt('ランクで均等に')
        const result = splitTeams(mockPlayers, plan)

        const diff = Math.abs(result.metrics.teamA.rankSum - result.metrics.teamB.rankSum)
        expect(diff).toBeLessThanOrEqual(2) // Allow small diff
        expect(Math.abs(result.metrics.teamA.count - result.metrics.teamB.count)).toBeLessThanOrEqual(1)
    })

    it('balances age', () => {
        const plan = parsePrompt('年齢で均等に')
        const result = splitTeams(mockPlayers, plan)

        // Average age diff should be small
        const diff = Math.abs(result.metrics.teamA.ageAvg - result.metrics.teamB.ageAvg)
        expect(diff).toBeLessThan(5.0)
    })
})
