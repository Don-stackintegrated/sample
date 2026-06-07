'use client';

import React, { useState, useEffect } from 'react';
import NicknameScreen from '../components/NicknameScreen';
import GameScreen from '../components/GameScreen';
import ResultsScreen from '../components/ResultsScreen';
import LeaderboardScreen from '../components/LeaderboardScreen';
import { supabase, hasSupabaseConfig } from '../lib/supabase';

type GameView = 'nickname' | 'game' | 'results' | 'leaderboard';

function generateFallbackUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export default function Home() {
  const [view, setView] = useState<GameView>('nickname');
  const [playerId, setPlayerId] = useState<string>('');
  const [nickname, setNickname] = useState<string>('');
  
  // Game session outcome stats
  const [lastScore, setLastScore] = useState<number>(0);
  const [lastAccuracy, setLastAccuracy] = useState<number>(0);
  const [lastMaxCombo, setLastMaxCombo] = useState<number>(0);
  const [rank, setRank] = useState<number | null>(null);

  // Initialize player ID and nickname on client mount
  useEffect(() => {
    let storedId = localStorage.getItem('tap_clash_player_id');
    if (!storedId) {
      storedId = typeof window !== 'undefined' && window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : generateFallbackUUID();
      localStorage.setItem('tap_clash_player_id', storedId);
    }
    setPlayerId(storedId);

    const storedName = localStorage.getItem('tap_clash_nickname') || '';
    setNickname(storedName);
  }, []);

  // Handler for entering nickname & registering player
  const handleStartGame = async (enteredNickname: string) => {
    setNickname(enteredNickname);
    localStorage.setItem('tap_clash_nickname', enteredNickname);

    if (hasSupabaseConfig() && playerId) {
      try {
        // Upsert nickname in Supabase public.players table
        const { error } = await supabase
          .from('players')
          .upsert(
            { id: playerId, nickname: enteredNickname, created_at: new Date().toISOString() },
            { onConflict: 'id' }
          );

        if (error) {
          console.error('Error upserting player:', error);
        }
      } catch (err) {
        console.error('Database register failed (offline):', err);
      }
    }

    setView('game');
  };

  // Handler when a game round is completed
  const handleGameFinished = async (stats: {
    score: number;
    accuracy: number;
    maxCombo: number;
    duration: number;
  }) => {
    setLastScore(stats.score);
    setLastAccuracy(stats.accuracy);
    setLastMaxCombo(stats.maxCombo);
    setRank(null);
    setView('results');

    // Submit stats to Supabase if config is valid
    if (hasSupabaseConfig() && playerId) {
      try {
        // 1. Submit session record
        const { error: insertError } = await supabase
          .from('game_sessions')
          .insert({
            player_id: playerId,
            score: stats.score,
            accuracy: stats.accuracy,
            max_combo: stats.maxCombo,
            duration: stats.duration,
          });

        if (insertError) {
          console.error('Error submitting score:', insertError);
          return;
        }

        // 2. Fetch current all-time rank
        const { count, error: rankError } = await supabase
          .from('game_sessions')
          .select('*', { count: 'exact', head: true })
          .gt('score', stats.score);

        if (!rankError && count !== null) {
          setRank(count + 1);
        }
      } catch (err) {
        console.error('Database submit failed (offline):', err);
      }
    }
  };

  return (
    <main className="app-container">
      {view === 'nickname' && (
        <NicknameScreen
          initialNickname={nickname}
          onStartGame={handleStartGame}
          onViewLeaderboard={() => setView('leaderboard')}
        />
      )}

      {view === 'game' && (
        <GameScreen onGameFinished={handleGameFinished} />
      )}

      {view === 'results' && (
        <ResultsScreen
          score={lastScore}
          accuracy={lastAccuracy}
          maxCombo={lastMaxCombo}
          nickname={nickname}
          rank={rank}
          onReplay={() => setView('game')}
          onViewLeaderboard={() => setView('leaderboard')}
        />
      )}

      {view === 'leaderboard' && (
        <LeaderboardScreen
          currentPlayerId={playerId}
          onBackToMenu={() => setView('nickname')}
        />
      )}
    </main>
  );
}
