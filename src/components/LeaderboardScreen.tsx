'use client';

import React, { useState, useEffect } from 'react';
import { Trophy, ArrowLeft, RefreshCw, Zap, Percent, Clock } from 'lucide-react';
import { supabase, hasSupabaseConfig } from '../lib/supabase';
import { LeaderboardEntry } from '../types/game';

interface LeaderboardScreenProps {
  currentPlayerId: string;
  onBackToMenu: () => void;
}

// Mock rankings to show if Supabase is offline or not configured yet
const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'mock-1',
    score: 410,
    accuracy: 96.5,
    max_combo: 38,
    created_at: new Date(Date.now() - 1000 * 60 * 20).toISOString(), // 20m ago
    player: { nickname: 'TapMaster⚡' }
  },
  {
    id: 'mock-2',
    score: 360,
    accuracy: 94.2,
    max_combo: 32,
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(), // 1.5h ago
    player: { nickname: 'FingersOfFury' }
  },
  {
    id: 'mock-3',
    score: 310,
    accuracy: 90.0,
    max_combo: 28,
    created_at: new Date(Date.now() - 1000 * 60 * 300).toISOString(), // 5h ago
    player: { nickname: 'HyperTap' }
  },
  {
    id: 'mock-4',
    score: 250,
    accuracy: 88.5,
    max_combo: 21,
    created_at: new Date(Date.now() - 1000 * 60 * 600).toISOString(), // 10h ago
    player: { nickname: 'Slowpoke🐌' }
  },
  {
    id: 'mock-5',
    score: 180,
    accuracy: 82.0,
    max_combo: 15,
    created_at: new Date(Date.now() - 1000 * 60 * 1200).toISOString(), // 20h ago
    player: { nickname: 'ButtonMasher' }
  }
];

export default function LeaderboardScreen({
  currentPlayerId,
  onBackToMenu,
}: LeaderboardScreenProps) {
  const [activeTab, setActiveTab] = useState<'today' | 'allTime'>('today');
  const [scores, setScores] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(false);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setErrorMsg('');

    if (!hasSupabaseConfig()) {
      // Offline/demo mode
      setIsDemoMode(true);
      setScores(MOCK_LEADERBOARD);
      setLoading(false);
      return;
    }

    try {
      let query = supabase
        .from('game_sessions')
        .select(`
          id,
          score,
          accuracy,
          max_combo,
          created_at,
          player:players(id, nickname)
        `);

      if (activeTab === 'today') {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        query = query.gte('created_at', oneDayAgo);
      }

      // Order by score first, then accuracy, then max_combo
      const { data, error } = await query
        .order('score', { ascending: false })
        .order('accuracy', { ascending: false })
        .limit(50);

      if (error) {
        throw error;
      }

      // Format query response to match our LeaderboardEntry interface
      const formattedData: LeaderboardEntry[] = (data || []).map((item: any) => ({
        id: item.id,
        score: item.score,
        accuracy: Number(item.accuracy),
        max_combo: item.max_combo,
        created_at: item.created_at,
        player: {
          nickname: item.player?.nickname || 'Anonymous',
        },
        // Store player ID temporarily to allow highlighting in selection
        playerId: item.player?.id
      }));

      setScores(formattedData);
      setIsDemoMode(false);
    } catch (err: any) {
      console.error('Error fetching leaderboard:', err);
      setErrorMsg('Could not fetch scores. Using offline demo scores.');
      setIsDemoMode(true);
      setScores(MOCK_LEADERBOARD);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab]);

  // Format relative timestamps
  const formatTimeAgo = (dateString: string) => {
    const elapsed = Date.now() - new Date(dateString).getTime();
    
    const sec = Math.floor(elapsed / 1000);
    if (sec < 60) return 'Just now';
    
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `${hrs}h ago`;
    
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  return (
    <div className="screen" style={{ paddingBottom: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <button 
          onClick={onBackToMenu} 
          className="btn btn-secondary" 
          style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Trophy size={20} style={{ color: 'var(--color-warning)' }} />
          LEADERBOARD
        </h2>

        <button 
          onClick={fetchLeaderboard} 
          className="btn btn-secondary" 
          style={{ padding: '8px 12px' }}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? 'spin-anim' : ''} />
        </button>
      </div>

      {/* Tabs */}
      <div className="tab-container">
        <button 
          className={`tab-btn ${activeTab === 'today' ? 'active' : ''}`}
          onClick={() => setActiveTab('today')}
        >
          Today's Top
        </button>
        <button 
          className={`tab-btn ${activeTab === 'allTime' ? 'active' : ''}`}
          onClick={() => setActiveTab('allTime')}
        >
          All-Time Legends
        </button>
      </div>

      {/* Demo Mode Notice */}
      {isDemoMode && (
        <div 
          style={{ 
            background: 'rgba(245, 158, 11, 0.08)', 
            border: '1px dashed var(--color-warning)', 
            borderRadius: 'var(--radius-sm)', 
            padding: '10px 12px', 
            fontSize: '0.8rem', 
            textAlign: 'center', 
            color: 'var(--color-warning)',
            marginBottom: '16px' 
          }}
        >
          {errorMsg || 'Demo Mode: Database not connected. Displaying offline rankings.'}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          <RefreshCw className="spin-anim" size={24} style={{ marginRight: '8px' }} />
          Syncing records...
        </div>
      ) : scores.length === 0 ? (
        <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
          <Trophy size={36} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
          No scores yet today!
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Be the first to submit a score!
          </span>
        </div>
      ) : (
        <div className="leaderboard-list">
          {scores.map((entry, idx) => {
            const rank = idx + 1;
            const isSelf = (entry as any).playerId === currentPlayerId;

            return (
              <div 
                key={entry.id} 
                className={`leaderboard-item rank-${rank} ${isSelf ? 'highlight' : ''}`}
              >
                <div className="leaderboard-info">
                  <div className="leaderboard-rank">{rank}</div>
                  <div>
                    <div className="leaderboard-name">
                      {entry.player.nickname} {isSelf && <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}>(You)</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '2px' }}>
                      <span className="leaderboard-meta" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <Percent size={10} />
                        {entry.accuracy}%
                      </span>
                      <span className="leaderboard-meta" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <Zap size={10} />
                        {entry.max_combo}x
                      </span>
                    </div>
                  </div>
                </div>

                <div className="leaderboard-score-details">
                  <span className="leaderboard-score">{entry.score}</span>
                  <span className="leaderboard-meta" style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '0.65rem' }}>
                    <Clock size={8} />
                    {formatTimeAgo(entry.created_at)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CSS Spin Animation Style */}
      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1.5s linear infinite;
        }
      `}</style>
    </div>
  );
}
