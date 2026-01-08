// User & Auth Types
export interface User {
  id: string
  email: string
  displayName?: string
  avatarUrl?: string
  createdAt: Date
  updatedAt: Date
}

// League Types
export interface League {
  id: string
  ownerId: string
  name: string
  platform: 'espn' | 'yahoo' | 'sleeper' | 'nfl' | 'other'
  createdAt: Date
  updatedAt: Date
}

export interface LeagueMember {
  id: string
  leagueId: string
  name: string
  email?: string
  photoUrl?: string
  championshipsLost: number
  championshipsWon: number
  createdAt: Date
}

// Shame Book Types
export type RoastIntensity = 'mild' | 'medium' | 'savage' | 'biblical'
export type CoverStyle = 'sports_illustrated' | 'vintage_trophy' | 'modern_minimal' | 'epic_fantasy' | 'custom'
export type BookStatus = 'draft' | 'generating' | 'ready' | 'printed' | 'shipped'
export type Platform = 'espn' | 'yahoo' | 'sleeper' | 'nfl' | 'unknown'
export type Position = 'QB' | 'RB' | 'WR' | 'TE' | 'K' | 'DEF' | 'FLEX'
export type TeamSide = 'loser' | 'winner'

export interface ShameBook {
  id: string
  ownerId: string
  leagueId?: string
  seasonYear: number
  championshipWeek?: string
  loserName: string
  loserTeamName?: string
  loserScore?: number
  loserPhotoUrl?: string
  loserMemberId?: string
  winnerName: string
  winnerTeamName?: string
  winnerScore?: number
  roastIntensity: RoastIntensity
  coverStyle: CoverStyle
  customRoasts?: string
  additionalContext?: string
  coverImageUrl?: string
  coverPrompt?: string
  storyContent?: GeneratedStory
  storyRaw?: string
  pdfUrl?: string
  luluProjectId?: string
  luluPrintUrl?: string
  status: BookStatus
  createdAt: Date
  updatedAt: Date
}

export interface BookPlayer {
  id: string
  shameBookId: string
  playerName: string
  position: Position
  nflTeam?: string
  pointsScored: number
  pointsProjected: number
  pointDifferential: number
  teamSide: TeamSide
  isStarter: boolean
  statLine?: string
  notableEvents?: string[]
  createdAt: Date
}

export interface BookScreenshot {
  id: string
  shameBookId: string
  imageUrl: string
  extractedData?: ExtractedMatchup
  extractionConfidence?: number
  createdAt: Date
}

export interface BookAsset {
  id: string
  shameBookId: string
  assetType: 'cover' | 'chapter_header' | 'illustration' | 'stat_graphic' | 'trophy'
  imageUrl: string
  promptUsed?: string
  pageNumber?: number
  createdAt: Date
}

// AI Extraction Types
export interface ExtractedTeam {
  name: string
  ownerHandle?: string
  score: number
  projectedScore?: number
  record?: string
  winProbability?: number
}

export interface ExtractedPlayer {
  name: string
  position: string
  team: string
  points: number
  projected: number
  isStarter: boolean
  teamSide: 'left' | 'right'
  statLine?: string
}

export interface ExtractedMatchup {
  platform: Platform
  week: string
  isChampionship: boolean
  leftTeam: ExtractedTeam
  rightTeam: ExtractedTeam
  players: ExtractedPlayer[]
}

// Story Generation Types
export interface Chapter {
  number: number
  title: string
  content: string
  headerImageUrl?: string
}

export interface GeneratedStory {
  title: string
  subtitle: string
  dedication: string
  chapters: Chapter[]
  epilogue: string
  backCoverBlurb: string
}

// Book Creator State
export interface BookCreatorState {
  step: number
  screenshots: File[]
  extractedData?: ExtractedMatchup
  loserPhoto?: File
  loserPhotoUrl?: string
  roastIntensity: RoastIntensity
  coverStyle: CoverStyle
  customRoasts: string
  additionalContext: string
  generatedStory?: GeneratedStory
  generatedCoverUrl?: string
  isGeneratingStory: boolean
  isGeneratingCover: boolean
  isExtracting: boolean
}

// API Response Types
export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
