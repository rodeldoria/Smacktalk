import Anthropic from '@anthropic-ai/sdk'

export interface ExtractedMatchup {
  platform: 'espn' | 'yahoo' | 'sleeper' | 'nfl' | 'unknown'
  week: string
  isChampionship: boolean

  leftTeam: {
    name: string
    ownerHandle?: string
    score: number
    projectedScore?: number
    record?: string
    winProbability?: number
  }

  rightTeam: {
    name: string
    ownerHandle?: string
    score: number
    projectedScore?: number
    record?: string
    winProbability?: number
  }

  players: Array<{
    name: string
    position: string
    team: string
    points: number
    projected: number
    isStarter: boolean
    teamSide: 'left' | 'right'
    statLine?: string
  }>
}

export async function extractFromScreenshot(
  imageBase64: string
): Promise<ExtractedMatchup> {
  const apiKey = process.env.ANTHROPIC_API_KEY

  if (!apiKey) {
    // Return mock data for demo mode
    return getMockExtractedData()
  }

  const client = new Anthropic({ apiKey })

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/png',
              data: imageBase64,
            },
          },
          {
            type: 'text',
            text: `Analyze this fantasy football matchup screenshot and extract ALL data.

Return a JSON object with this exact structure:
{
  "platform": "espn" | "yahoo" | "sleeper" | "nfl" | "unknown",
  "week": "Week 17" or similar,
  "isChampionship": true/false (look for championship banner/indicator),

  "leftTeam": {
    "name": "Team name",
    "ownerHandle": "@username if visible",
    "score": 133.02,
    "projectedScore": 134.68,
    "record": "11-3",
    "winProbability": 100
  },

  "rightTeam": { same structure },

  "players": [
    {
      "name": "B. Purdy",
      "position": "QB",
      "team": "SF",
      "points": 37.92,
      "projected": 20.39,
      "isStarter": true,
      "teamSide": "left",
      "statLine": "24/33 CMP, 303 YD, 3 TD, 1 INT, 6 CAR, 28 YD, 2 TD"
    }
  ]
}

Extract EVERY player visible including bench players. For bench players, set isStarter: false.
Parse the stat lines if visible (carries, yards, TDs, receptions, etc).
Be precise with decimal scores.
Return ONLY the JSON object, no other text.`,
          },
        ],
      },
    ],
  })

  const content = response.content[0]
  if (content.type === 'text') {
    const jsonMatch = content.text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0])
      } catch {
        throw new Error('Failed to parse extraction response')
      }
    }
  }

  throw new Error('Failed to extract matchup data')
}

function getMockExtractedData(): ExtractedMatchup {
  return {
    platform: 'sleeper',
    week: 'Week 17',
    isChampionship: true,
    leftTeam: {
      name: 'Purdy Good',
      ownerHandle: '@savi1',
      score: 133.02,
      projectedScore: 134.68,
      record: '11-3',
      winProbability: 100,
    },
    rightTeam: {
      name: 'We Be Chubbin',
      ownerHandle: '@Kkang7103',
      score: 110.06,
      projectedScore: 119.25,
      record: '10-4',
      winProbability: 0,
    },
    players: [
      {
        name: 'B. Purdy',
        position: 'QB',
        team: 'SF',
        points: 37.92,
        projected: 20.39,
        isStarter: true,
        teamSide: 'left',
        statLine: '24/33 CMP, 303 YD, 3 TD, 1 INT, 6 CAR, 28 YD, 2 TD',
      },
      {
        name: 'J. Taylor',
        position: 'RB',
        team: 'IND',
        points: 15.9,
        projected: 19.71,
        isStarter: true,
        teamSide: 'left',
      },
      {
        name: 'M. Stafford',
        position: 'QB',
        team: 'LAR',
        points: 15.76,
        projected: 19.56,
        isStarter: true,
        teamSide: 'right',
        statLine: '22/38 CMP, 269 YD, 2 TD, 3 INT',
      },
      {
        name: 'J. Gibbs',
        position: 'RB',
        team: 'DET',
        points: 5.4,
        projected: 19.9,
        isStarter: true,
        teamSide: 'right',
        statLine: '17 CAR, 41 YD, 2/3 REC, 23 YD, 1 FUM LOST',
      },
      {
        name: 'D. London',
        position: 'WR',
        team: 'ATL',
        points: 0.9,
        projected: 13.27,
        isStarter: true,
        teamSide: 'right',
        statLine: '1/2 REC, 4 YD',
      },
    ],
  }
}
