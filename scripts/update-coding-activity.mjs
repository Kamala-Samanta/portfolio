import { readFile, rename, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const githubUser = 'Kamala-Samanta'
const leetcodeUser = 'samantak941'
const output = new URL('../public/coding-activity.json', import.meta.url)
const dayMs = 86_400_000
const isoDay = date => date.toISOString().slice(0, 10)
const count = value => Number.isSafeInteger(value) && value >= 0

// Exclude today's unfinished UTC day; every snapshot covers 12 calendar months.
export function windowFor(now) {
  const today = new Date(`${isoDay(now)}T00:00:00Z`)
  const first = new Date(today)
  const day = first.getUTCDate()
  first.setUTCDate(1)
  first.setUTCFullYear(first.getUTCFullYear() - 1)
  const lastOfMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  first.setUTCDate(Math.min(day, lastOfMonth))
  const dates = []
  for (let time = +first; time < +today; time += dayMs) dates.push(isoDay(new Date(time)))
  return dates
}

async function graphql(url, query, variables, headers = {}, fetcher = fetch) {
  const response = await fetcher(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const body = await response.json()
  if (!body?.data || body.errors?.length) throw new Error('GraphQL returned no usable data')
  return body.data
}

export async function githubCounts(dates, token, fetcher = fetch) {
  if (!token) throw new Error('ACTIVITY_GITHUB_TOKEN is not configured')
  const data = await graphql('https://api.github.com/graphql', `
    query Calendar($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        login
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar { weeks { contributionDays { date contributionCount } } }
        }
      }
    }`, { login: githubUser, from: `${dates[0]}T00:00:00Z`, to: `${dates.at(-1)}T23:59:59Z` },
    { Authorization: `Bearer ${token}` }, fetcher)
  const weeks = data.user?.contributionsCollection?.contributionCalendar?.weeks
  if (data.user?.login?.toLowerCase() !== githubUser.toLowerCase() || !Array.isArray(weeks)) {
    throw new Error('GitHub profile or calendar could not be verified')
  }
  const days = new Map()
  for (const { contributionDays } of weeks) {
    if (!Array.isArray(contributionDays)) throw new Error('Invalid GitHub week')
    for (const { date, contributionCount } of contributionDays) {
      if (typeof date !== 'string' || !count(contributionCount) || days.has(date)) throw new Error('Invalid GitHub day')
      days.set(date, contributionCount)
    }
  }
  if (dates.some(date => !days.has(date))) throw new Error('GitHub calendar is missing requested days')
  return days
}

export function parseLeetCodeYear(data, year) {
  const user = data.matchedUser
  const raw = user?.userCalendar?.submissionCalendar
  if (user?.username?.toLowerCase() !== leetcodeUser || typeof raw !== 'string') {
    throw new Error('LeetCode profile or submission calendar could not be verified')
  }
  const calendar = JSON.parse(raw)
  if (!calendar || typeof calendar !== 'object' || Array.isArray(calendar)) throw new Error('Invalid LeetCode calendar')
  const days = new Map()
  for (const [key, value] of Object.entries(calendar)) {
    const date = new Date(Number(key) * 1000)
    if (!/^\d{9,10}$/.test(key) || !Number.isFinite(+date) || +date % dayMs !== 0 || !count(value)) {
      throw new Error('Invalid LeetCode submission day')
    }
    if (date.getUTCFullYear() === year) days.set(isoDay(date), value)
  }
  return days
}

export async function leetcodeCounts(dates, fetcher = fetch) {
  const years = [...new Set(dates.map(date => Number(date.slice(0, 4))))]
  const results = await Promise.allSettled(years.map(async year => {
    const data = await graphql('https://leetcode.com/graphql/', `
      query Calendar($username: String!, $year: Int!) {
        matchedUser(username: $username) {
          username
          userCalendar(year: $year) { submissionCalendar }
        }
      }`, { username: leetcodeUser, year }, {}, fetcher)
    return parseLeetCodeYear(data, year)
  }))
  const calendars = new Map()
  for (const [index, result] of results.entries()) {
    if (result.status === 'fulfilled') calendars.set(years[index], result.value)
    else console.warn(`LeetCode calendar for ${years[index]} could not be retrieved or verified.`)
  }
  if (!calendars.size) throw new Error('No verified LeetCode calendar years')
  // LeetCode's calendar is sparse. Only a verified year may imply zero submissions.
  return new Map(dates.flatMap(date => {
    const calendar = calendars.get(Number(date.slice(0, 4)))
    return calendar ? [[date, calendar.get(date) ?? 0]] : []
  }))
}

export function makeSnapshot(dates, github, leetcode, now, previous) {
  const coverage = source => {
    const covered = dates.filter(date => source?.has(date)).length
    return covered === dates.length ? 'complete' : covered ? 'partial' : 'unavailable'
  }
  const sources = { github: coverage(github), leetcode: coverage(leetcode) }
  if (sources.github === 'unavailable' && sources.leetcode === 'unavailable') return null
  const updatedAt = now.toISOString()
  const lastCompleteAt = sources.github === 'complete' && sources.leetcode === 'complete'
    ? updatedAt : previous?.lastCompleteAt ?? null
  return {
    version: 1,
    from: dates[0],
    through: dates.at(-1),
    updatedAt,
    lastCompleteAt,
    sources,
    days: dates.map(date => {
      const githubCount = github?.get(date) ?? null
      const leetcodeCount = leetcode?.get(date) ?? null
      return {
        date,
        github: githubCount,
        leetcode: leetcodeCount,
        combined: githubCount !== null && leetcodeCount !== null ? githubCount + leetcodeCount : null,
      }
    }),
  }
}

async function main() {
  const now = new Date()
  const dates = windowFor(now)
  const results = await Promise.allSettled([githubCounts(dates, process.env.ACTIVITY_GITHUB_TOKEN), leetcodeCounts(dates)])
  // Never log arbitrary upstream errors or request details alongside a secret.
  for (const [index, result] of results.entries()) {
    if (result.status === 'rejected') console.warn(`${['GitHub', 'LeetCode'][index]} activity unavailable.`)
  }
  const previous = await readFile(output, 'utf8').then(JSON.parse).catch(() => null)
  const snapshot = makeSnapshot(dates, results[0].value, results[1].value, now, previous)
  if (!snapshot) throw new Error('Neither source is available. The existing snapshot was not replaced.')
  const temp = new URL(`${output.href}.tmp`)
  await writeFile(temp, `${JSON.stringify(snapshot)}\n`)
  await rename(temp, output)
  console.log(`Saved ${snapshot.days.length} days (${snapshot.sources.github} GitHub, ${snapshot.sources.leetcode} LeetCode).`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1 })
}
