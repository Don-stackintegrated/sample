'use client';

import React, { useState, useEffect } from 'react';
import { Trophy, Play } from 'lucide-react';

interface NicknameScreenProps {
  initialNickname: string;
  onStartGame: (nickname: string) => void;
  onViewLeaderboard: () => void;
}

export default function NicknameScreen({
  initialNickname,
  onStartGame,
  onViewLeaderboard,
}: NicknameScreenProps) {
  const [nickname, setNickname] = useState(initialNickname);
  const [error, setError] = useState('');

  useEffect(() => {
    setNickname(initialNickname);
  }, [initialNickname]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();

    if (!trimmed) {
      setError('Please enter a nickname!');
      return;
    }

    if (trimmed.length > 15) {
      setError('Nickname must be 15 characters or less.');
      return;
    }

    setError('');
    onStartGame(trimmed);
  };

  return (
    <div className="screen" style={{ justifyContent: 'center', gap: '30px' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 
          className="text-gradient" 
          style={{ 
            fontSize: '3.5rem', 
            fontWeight: 800, 
            lineHeight: 1, 
            marginBottom: '8px',
            fontFamily: 'var(--font-display)',
            textShadow: '0 0 20px rgba(139, 92, 246, 0.4)'
          }}
        >
          TAP CLASH
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', letterSpacing: '0.05em' }}>
          COMPETE ANONYMOUSLY. TAP FAST. WIN.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="input-group">
          <label htmlFor="nickname" className="input-label">
            Enter Nickname
          </label>
          <input
            id="nickname"
            type="text"
            className="neon-input"
            placeholder="e.g. Speedster"
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value);
              if (error) setError('');
            }}
            maxLength={15}
            autoComplete="off"
            autoFocus
          />
          {error && (
            <span style={{ color: 'var(--color-danger)', fontSize: '0.8rem', fontWeight: 600 }}>
              {error}
            </span>
          )}
        </div>

        <button type="submit" className="btn btn-primary">
          <Play size={18} fill="currentColor" />
          START CLASH
        </button>
      </form>

      <button 
        onClick={onViewLeaderboard} 
        className="btn btn-secondary" 
        style={{ width: '100%' }}
      >
        <Trophy size={18} style={{ color: 'var(--color-warning)' }} />
        LEADERBOARD
      </button>

      <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '20px' }}>
        Designed for mobile. Tapping targets fast increases your combo multiplier. 
        Don't miss!
      </div>
    </div>
  );
}
