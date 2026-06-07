-- Create the players table
CREATE TABLE IF NOT EXISTS public.players (
    id UUID PRIMARY KEY, -- client-generated UUID stored in localStorage
    nickname VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create the game_sessions table
CREATE TABLE IF NOT EXISTS public.game_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    accuracy NUMERIC(5, 2) NOT NULL,
    max_combo INTEGER NOT NULL,
    duration INTEGER NOT NULL, -- length of game in seconds (normally 30)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------
-- Policies for players
-- ----------------------------------------------------

-- Allow anyone to read players (so leaderboard/ranking displays names)
CREATE POLICY "Allow public read access to players" 
ON public.players 
FOR SELECT 
USING (true);

-- Allow anyone to insert players (to sign up/enter nickname)
CREATE POLICY "Allow public insert access to players" 
ON public.players 
FOR INSERT 
WITH CHECK (true);

-- ----------------------------------------------------
-- Policies for game_sessions
-- ----------------------------------------------------

-- Allow anyone to read game sessions (for leadership boards)
CREATE POLICY "Allow public read access to game_sessions" 
ON public.game_sessions 
FOR SELECT 
USING (true);

-- Allow anyone to insert game sessions (to submit scores)
CREATE POLICY "Allow public insert access to game_sessions" 
ON public.game_sessions 
FOR INSERT 
WITH CHECK (true);
