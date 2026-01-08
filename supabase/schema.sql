-- =============================================
-- THE SHAME BOOK - DATABASE SCHEMA
-- Fantasy Football Championship Loser Book Generator
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- USERS & LEAGUES
-- =============================================

-- Profiles (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fantasy Leagues
CREATE TABLE leagues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  platform TEXT CHECK (platform IN ('espn', 'yahoo', 'sleeper', 'nfl', 'other')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- League Members (for tracking recurring losers)
CREATE TABLE league_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  league_id UUID REFERENCES leagues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  photo_url TEXT,
  championships_lost INTEGER DEFAULT 0,
  championships_won INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SHAME BOOKS
-- =============================================

-- Main Shame Book record
CREATE TABLE shame_books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  league_id UUID REFERENCES leagues(id) ON DELETE SET NULL,

  -- Season info
  season_year INTEGER NOT NULL,
  championship_week TEXT,

  -- Loser info
  loser_name TEXT NOT NULL,
  loser_team_name TEXT,
  loser_score DECIMAL(10,2),
  loser_photo_url TEXT,
  loser_member_id UUID REFERENCES league_members(id),

  -- Winner info
  winner_name TEXT NOT NULL,
  winner_team_name TEXT,
  winner_score DECIMAL(10,2),

  -- Generation settings
  roast_intensity TEXT CHECK (roast_intensity IN ('mild', 'medium', 'savage', 'biblical')) DEFAULT 'medium',
  cover_style TEXT CHECK (cover_style IN ('sports_illustrated', 'vintage_trophy', 'modern_minimal', 'epic_fantasy', 'custom')) DEFAULT 'modern_minimal',
  custom_roasts TEXT,
  additional_context TEXT,

  -- Generated content
  cover_image_url TEXT,
  cover_prompt TEXT,
  story_content JSONB, -- Structured chapters
  story_raw TEXT, -- Full text version

  -- Export info
  pdf_url TEXT,
  lulu_project_id TEXT,
  lulu_print_url TEXT,

  -- Status
  status TEXT CHECK (status IN ('draft', 'generating', 'ready', 'printed', 'shipped')) DEFAULT 'draft',

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Player performances in a shame book
CREATE TABLE book_players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shame_book_id UUID REFERENCES shame_books(id) ON DELETE CASCADE,

  -- Player info
  player_name TEXT NOT NULL,
  position TEXT CHECK (position IN ('QB', 'RB', 'WR', 'TE', 'K', 'DEF', 'FLEX')),
  nfl_team TEXT,

  -- Stats
  points_scored DECIMAL(10,2),
  points_projected DECIMAL(10,2),
  point_differential DECIMAL(10,2) GENERATED ALWAYS AS (points_scored - points_projected) STORED,

  -- Which team
  team_side TEXT CHECK (team_side IN ('loser', 'winner')) NOT NULL,
  is_starter BOOLEAN DEFAULT TRUE,

  -- Extra stats for storytelling
  stat_line TEXT, -- e.g., "22/38 CMP, 269 YD, 2 TD, 3 INT"
  notable_events TEXT[], -- e.g., ['fumble_lost', 'garbage_time_td']

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Uploaded screenshots
CREATE TABLE book_screenshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shame_book_id UUID REFERENCES shame_books(id) ON DELETE CASCADE,

  image_url TEXT NOT NULL,
  extracted_data JSONB, -- OCR results
  extraction_confidence DECIMAL(3,2),

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generated assets (additional illustrations)
CREATE TABLE book_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shame_book_id UUID REFERENCES shame_books(id) ON DELETE CASCADE,

  asset_type TEXT CHECK (asset_type IN ('cover', 'chapter_header', 'illustration', 'stat_graphic', 'trophy')),
  image_url TEXT NOT NULL,
  prompt_used TEXT,
  page_number INTEGER,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;
ALTER TABLE league_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE shame_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_screenshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_assets ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only see/edit their own
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Leagues: owners can CRUD
CREATE POLICY "Owners can manage leagues" ON leagues FOR ALL USING (auth.uid() = owner_id);

-- League members: via league ownership
CREATE POLICY "Access via league ownership" ON league_members FOR ALL
  USING (EXISTS (SELECT 1 FROM leagues WHERE leagues.id = league_members.league_id AND leagues.owner_id = auth.uid()));

-- Shame books: owners only
CREATE POLICY "Owners can manage shame books" ON shame_books FOR ALL USING (auth.uid() = owner_id);

-- Book players: via shame book ownership
CREATE POLICY "Access via book ownership" ON book_players FOR ALL
  USING (EXISTS (SELECT 1 FROM shame_books WHERE shame_books.id = book_players.shame_book_id AND shame_books.owner_id = auth.uid()));

-- Screenshots: via shame book ownership
CREATE POLICY "Access screenshots via book ownership" ON book_screenshots FOR ALL
  USING (EXISTS (SELECT 1 FROM shame_books WHERE shame_books.id = book_screenshots.shame_book_id AND shame_books.owner_id = auth.uid()));

-- Assets: via shame book ownership
CREATE POLICY "Access assets via book ownership" ON book_assets FOR ALL
  USING (EXISTS (SELECT 1 FROM shame_books WHERE shame_books.id = book_assets.shame_book_id AND shame_books.owner_id = auth.uid()));

-- =============================================
-- INDEXES
-- =============================================

CREATE INDEX idx_shame_books_owner ON shame_books(owner_id);
CREATE INDEX idx_shame_books_league ON shame_books(league_id);
CREATE INDEX idx_shame_books_year ON shame_books(season_year);
CREATE INDEX idx_shame_books_status ON shame_books(status);
CREATE INDEX idx_book_players_book ON book_players(shame_book_id);
CREATE INDEX idx_book_players_differential ON book_players(point_differential);
CREATE INDEX idx_book_players_team ON book_players(team_side);
CREATE INDEX idx_leagues_owner ON leagues(owner_id);
CREATE INDEX idx_league_members_league ON league_members(league_id);

-- =============================================
-- FUNCTIONS & TRIGGERS
-- =============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leagues_updated_at
    BEFORE UPDATE ON leagues
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shame_books_updated_at
    BEFORE UPDATE ON shame_books
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email)
    VALUES (NEW.id, NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Increment championships lost when book is printed
CREATE OR REPLACE FUNCTION increment_championships_lost()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'printed' AND OLD.status != 'printed' AND NEW.loser_member_id IS NOT NULL THEN
        UPDATE league_members
        SET championships_lost = championships_lost + 1
        WHERE id = NEW.loser_member_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_book_printed
    AFTER UPDATE ON shame_books
    FOR EACH ROW
    EXECUTE FUNCTION increment_championships_lost();

-- =============================================
-- STORAGE BUCKETS (create in Supabase dashboard)
-- =============================================
--
-- bucket: loser-photos (public read, authenticated write)
-- bucket: book-covers (public read, authenticated write)
-- bucket: book-assets (public read, authenticated write)
-- bucket: screenshots (private, authenticated only)
-- bucket: generated-pdfs (private, authenticated only)
--
-- Storage policies should be configured in the Supabase dashboard
