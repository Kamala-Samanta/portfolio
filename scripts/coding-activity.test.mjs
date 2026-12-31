import assert from 'node:assert/strict'
import test from 'node:test'
import { githubCounts, leetcodeCounts, makeSnapshot, parseLeetCodeYear, windowFor } from './update-coding-activity.mjs'

const response = data => new Response(JSON.stringify({ data }))
const lc = (calendar, username = 'samantak941') => ({
  matchedUser: { username, userCalendar: { submissionCalendar: JSON.stringify(calendar) } },
})
const stamp = day => Date.parse(`${day}T00:00:00Z`) / 1000

test('rolling window ends yesterday in UTC and clamps leap-day starts', () => {
  const dates = windowFor(new Date('2024-02-29T20:00:00Z'))
  assert.equal(dates[0], '2023-02-28')
  assert.equal(dates.at(-1), '2024-02-28')
  assert.equal(dates.length, 366)
  assert.equal(new Set(dates).size, dates.length)
  const boundary = windowFor(new Date('2025-01-01T00:02:00Z'))
  assert.equal(boundary[0], '2024-01-01')
  assert.equal(boundary.at(-1), '2024-12-31')
})

test('GitHub asks the official API for the requested profile and requires date coverage', async () => {
  const dates = ['2024-12-31', '2025-01-01']
  const fixture = (length, login = 'Kamala-Samanta') => response({
    user: { login, contributionsCollection: { contributionCalendar: {
      weeks: [{ contributionDays: dates.slice(0, length).map((date, contributionCount) => ({ date, contributionCount })) }],
    } } },
  })
  const counts = await githubCounts(dates, 'fixture-only', async (url, init) => {
    assert.equal(url, 'https://api.github.com/graphql')
    assert.equal(init.headers.Authorization, 'Bearer fixture-only')
    assert.deepEqual(JSON.parse(init.body).variables, {
      login: 'Kamala-Samanta', from: '2024-12-31T00:00:00Z', to: '2025-01-01T23:59:59Z',
    })
    return fixture(2)
  })
  assert.deepEqual([...counts.entries()], [['2024-12-31', 0], ['2025-01-01', 1]])
  await assert.rejects(() => githubCounts(dates, 'fixture-only', async () => fixture(1)), /missing requested days/)
  await assert.rejects(() => githubCounts(dates, 'fixture-only', async () => fixture(2, 'wrong-account')), /verified/)
  await assert.rejects(() => githubCounts(dates, ''), /not configured/)
})

test('LeetCode validates identity and UTC submission buckets', () => {
  assert.deepEqual([...parseLeetCodeYear(lc({ [stamp('2025-01-01')]: 7, [stamp('2024-12-31')]: 4 }), 2025)], [['2025-01-01', 7]])
  assert.throws(() => parseLeetCodeYear(lc({}, 'wrong-profile'), 2025), /verified/)
  assert.throws(() => parseLeetCodeYear(lc({ [stamp('2025-01-01')]: '7' }), 2025), /Invalid/)
  assert.throws(() => parseLeetCodeYear(lc({ [stamp('2025-01-01') + 10]: 7 }), 2025), /Invalid/)
})

test('a failed LeetCode year stays missing instead of becoming zero', async () => {
  const dates = ['2024-12-31', '2025-01-01', '2025-01-02']
  const counts = await leetcodeCounts(dates, async (url, init) => {
    assert.equal(url, 'https://leetcode.com/graphql/')
    const { query, variables } = JSON.parse(init.body)
    assert.match(query, /\bsubmissionCalendar\b/)
    assert.equal(variables.username, 'samantak941')
    return variables.year === 2024 ? new Response(null, { status: 503 }) : response(lc({ [stamp('2025-01-01')]: 3 }))
  })
  assert.deepEqual([...counts.entries()], [['2025-01-01', 3], ['2025-01-02', 0]])
})

test('snapshot joins per date, preserves unknown totals, and tracks the latest complete update', () => {
  const dates = ['2024-12-31', '2025-01-01', '2025-01-02']
  const github = new Map([[dates[2], 0], [dates[0], 2], [dates[1], 4]])
  const leetcode = new Map([[dates[1], 6], [dates[2], 0]])
  const now = new Date('2025-01-03T06:23:00Z')
  const earlier = '2025-01-02T06:23:00.000Z'
  const snapshot = makeSnapshot(dates, github, leetcode, now, { lastCompleteAt: earlier })
  assert.deepEqual(snapshot.sources, { github: 'complete', leetcode: 'partial' })
  assert.equal(snapshot.updatedAt, now.toISOString())
  assert.equal(snapshot.lastCompleteAt, earlier)
  assert.deepEqual(snapshot.days, [
    { date: dates[0], github: 2, leetcode: null, combined: null },
    { date: dates[1], github: 4, leetcode: 6, combined: 10 },
    { date: dates[2], github: 0, leetcode: 0, combined: 0 },
  ])
  assert.equal(makeSnapshot(dates, github, github, now)?.lastCompleteAt, now.toISOString())
  assert.equal(makeSnapshot(dates, undefined, undefined, now), null)
})
