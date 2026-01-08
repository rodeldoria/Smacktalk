import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not configured. Using demo mode.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

// Types for database tables
export type Tables = {
  profiles: {
    id: string
    email: string | null
    display_name: string | null
    avatar_url: string | null
    created_at: string
    updated_at: string
  }
  leagues: {
    id: string
    owner_id: string
    name: string
    platform: 'espn' | 'yahoo' | 'sleeper' | 'nfl' | 'other'
    created_at: string
    updated_at: string
  }
  league_members: {
    id: string
    league_id: string
    name: string
    email: string | null
    photo_url: string | null
    championships_lost: number
    championships_won: number
    created_at: string
  }
  shame_books: {
    id: string
    owner_id: string
    league_id: string | null
    season_year: number
    championship_week: string | null
    loser_name: string
    loser_team_name: string | null
    loser_score: number | null
    loser_photo_url: string | null
    loser_member_id: string | null
    winner_name: string
    winner_team_name: string | null
    winner_score: number | null
    roast_intensity: 'mild' | 'medium' | 'savage' | 'biblical'
    cover_style: 'sports_illustrated' | 'vintage_trophy' | 'modern_minimal' | 'epic_fantasy' | 'custom'
    custom_roasts: string | null
    additional_context: string | null
    cover_image_url: string | null
    cover_prompt: string | null
    story_content: Record<string, unknown> | null
    story_raw: string | null
    pdf_url: string | null
    lulu_project_id: string | null
    lulu_print_url: string | null
    status: 'draft' | 'generating' | 'ready' | 'printed' | 'shipped'
    created_at: string
    updated_at: string
  }
  book_players: {
    id: string
    shame_book_id: string
    player_name: string
    position: 'QB' | 'RB' | 'WR' | 'TE' | 'K' | 'DEF' | 'FLEX'
    nfl_team: string | null
    points_scored: number | null
    points_projected: number | null
    point_differential: number | null
    team_side: 'loser' | 'winner'
    is_starter: boolean
    stat_line: string | null
    notable_events: string[] | null
    created_at: string
  }
  book_screenshots: {
    id: string
    shame_book_id: string
    image_url: string
    extracted_data: Record<string, unknown> | null
    extraction_confidence: number | null
    created_at: string
  }
  book_assets: {
    id: string
    shame_book_id: string
    asset_type: 'cover' | 'chapter_header' | 'illustration' | 'stat_graphic' | 'trophy'
    image_url: string
    prompt_used: string | null
    page_number: number | null
    created_at: string
  }
}
