export interface Player {
  id: string;
  nickname: string;
  created_at?: string;
}

export interface GameSession {
  id?: string;
  player_id: string;
  score: number;
  accuracy: number;
  max_combo: number;
  duration: number;
  created_at?: string;
}

export interface LeaderboardEntry {
  id: string;
  score: number;
  accuracy: number;
  max_combo: number;
  created_at: string;
  player: {
    nickname: string;
  };
}
