import Anthropic from '@anthropic-ai/sdk'

interface StoryInput {
  loser: {
    name: string
    teamName: string
    score: number
    photo?: string
  }
  winner: {
    name: string
    teamName: string
    score: number
  }
  players: Array<{
    name: string
    position: string
    points: number
    projected: number
    teamSide: 'loser' | 'winner'
    statLine?: string
  }>
  league: {
    name: string
    year: number
    week: string
  }
  roastIntensity: 'mild' | 'medium' | 'savage' | 'biblical'
  customRoasts?: string
  additionalContext?: string
}

export interface GeneratedStory {
  title: string
  subtitle: string
  dedication: string
  chapters: Array<{
    number: number
    title: string
    content: string
  }>
  epilogue: string
  backCoverBlurb: string
}

export async function generateStory(input: StoryInput): Promise<GeneratedStory> {
  const apiKey = process.env.ANTHROPIC_API_KEY

  if (!apiKey) {
    return getMockStory(input)
  }

  const client = new Anthropic({ apiKey })

  const toneGuide: Record<string, string> = {
    mild: 'Gentle teasing, good-natured ribbing, playful jabs. Keep it friendly and light.',
    medium:
      'Solid roasting with clever burns, embarrassing comparisons, and memorable one-liners. Nothing too harsh.',
    savage:
      'Absolutely brutal takedowns. No mercy. Creative insults, devastating comparisons, maximum shame. Still funny, not mean-spirited.',
    biblical:
      'Write in an epic, grandiose style mixing biblical/mythological language with fantasy football. "And lo, the fantasy gods did smite them..." Dramatic and theatrical.',
  }

  const worstPlayers = input.players
    .filter((p) => p.teamSide === 'loser')
    .sort((a, b) => a.points - a.projected - (b.points - b.projected))
    .slice(0, 5)

  const bestWinnerPlayers = input.players
    .filter((p) => p.teamSide === 'winner')
    .sort((a, b) => b.points - b.projected - (a.points - a.projected))
    .slice(0, 3)

  const scoreDiff = input.winner.score - input.loser.score

  const prompt = `You are a sports writer creating a commemorative "shame book" for a fantasy football championship loser. This is a fun tradition where friends roast the person who lost the championship game.

## TONE
${toneGuide[input.roastIntensity]}

## THE MATCHUP
- **LOSER:** ${input.loser.name} ("${input.loser.teamName}") - ${input.loser.score} points
- **WINNER:** ${input.winner.name} ("${input.winner.teamName}") - ${input.winner.score} points
- **MARGIN OF DEFEAT:** ${scoreDiff.toFixed(2)} points
- **LEAGUE:** ${input.league.name}
- **CHAMPIONSHIP:** ${input.league.week}, ${input.league.year} Season

## LOSER'S BIGGEST DISAPPOINTMENTS
${worstPlayers
  .map(
    (p, i) =>
      `${i + 1}. ${p.name} (${p.position}): Scored ${p.points} pts, was projected for ${p.projected} pts (${(p.points - p.projected).toFixed(2)} differential)${p.statLine ? ` - Stats: ${p.statLine}` : ''}`
  )
  .join('\n')}

## WINNER'S HEROES
${bestWinnerPlayers.map((p, i) => `${i + 1}. ${p.name} (${p.position}): Scored ${p.points} pts vs ${p.projected} projected`).join('\n')}

${input.customRoasts ? `## CUSTOM ROASTS TO INCLUDE\n${input.customRoasts}` : ''}

${input.additionalContext ? `## ADDITIONAL CONTEXT\n${input.additionalContext}` : ''}

## YOUR TASK
Generate a complete shame book with the following structure. Return as JSON:

{
  "title": "A clever, memorable book title",
  "subtitle": "A devastating subtitle",
  "dedication": "A sarcastic dedication (1-2 sentences)",
  "chapters": [
    {
      "number": 1,
      "title": "The Setup / Before the Fall",
      "content": "2-3 paragraphs setting up the championship matchup, the loser's hubris, the stakes"
    },
    {
      "number": 2,
      "title": "The Collapse",
      "content": "3-4 paragraphs detailing the actual game, focusing on player disappointments. Be specific about the stats and how badly players underperformed."
    },
    {
      "number": 3,
      "title": "The Heroes (Winner's Side)",
      "content": "2-3 paragraphs glorifying the winner and their players"
    },
    {
      "number": 4,
      "title": "The Aftermath / Eternal Shame",
      "content": "2-3 paragraphs on what this loss means for the loser's legacy, future ridicule, etc."
    }
  ],
  "epilogue": "A short, punchy closing statement",
  "backCoverBlurb": "What would go on the back of the book - a teaser/summary (2-3 sentences)"
}

Be creative, verbose, and entertaining. Use the player names and stats throughout. This should be FUNNY and memorable, something the league will reference for years.
Return ONLY the JSON object, no other text.`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 8192,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = response.content[0]
  if (content.type === 'text') {
    const jsonMatch = content.text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0])
      } catch {
        throw new Error('Failed to parse story response')
      }
    }
  }

  throw new Error('Failed to generate story')
}

function getMockStory(input: StoryInput): GeneratedStory {
  return {
    title: `The Ballad of ${input.loser.name}'s Demise`,
    subtitle: 'A Tale of Hubris, Heartbreak, and Historical Humiliation',
    dedication: `To ${input.loser.name}, who proved that even the worst fantasy managers can make it to the championship... but not past it.`,
    chapters: [
      {
        number: 1,
        title: 'The Setup: Pride Before the Fall',
        content: `It was the best of times for ${input.winner.name}, it was the worst of times for ${input.loser.name}. The ${input.league.year} fantasy football championship loomed large, a battle that would define legacies and destroy friendships.\n\n${input.loser.name}, the self-proclaimed "fantasy football genius" with the team "${input.loser.teamName}", had somehow stumbled their way to the championship game. Perhaps it was luck. Perhaps it was the kindness of the fantasy gods. Either way, they stood on the precipice of greatness... only to be pushed off by their own incompetence.`,
      },
      {
        number: 2,
        title: 'The Collapse: When Dreams Die',
        content: `The game started, and immediately things went wrong for ${input.loser.name}. Player after player underperformed, each disappointing performance more crushing than the last.\n\nThe final score? ${input.winner.name}: ${input.winner.score} points. ${input.loser.name}: ${input.loser.score} points. A defeat so complete, so thorough, that historians will study it for generations.\n\nThis wasn't just a loss. This was a masterclass in how NOT to win a fantasy football championship.`,
      },
      {
        number: 3,
        title: "The Victor's Glory",
        content: `While ${input.loser.name} was busy collecting disappointments like Pokemon cards, ${input.winner.name} was putting together one of the most dominant championship performances in league history.\n\nTheir team, "${input.winner.teamName}", fired on all cylinders. Every start was the right start. Every player showed up when it mattered most. This is what championship pedigree looks like.`,
      },
      {
        number: 4,
        title: 'The Eternal Shame',
        content: `And so, ${input.loser.name} enters the Hall of Shame. Their name will be spoken in whispered tones at draft parties. Their lineup decisions will be used as cautionary tales for future generations.\n\nThis book serves as a permanent reminder that fantasy football is not a game of skill for some people. For ${input.loser.name}, it's a game of spectacular, unforgettable failure.\n\nMay they never live this down.`,
      },
    ],
    epilogue: `In the immortal words of ${input.loser.name}'s fantasy season: "It's not about the journey. It's about losing spectacularly at the finish line."`,
    backCoverBlurb: `This commemorative edition captures the historic failure of ${input.loser.name} in the ${input.league.year} fantasy football championship. Featuring detailed analysis of every wrong decision, this book is a must-read for anyone who enjoys watching dreams die.`,
  }
}
