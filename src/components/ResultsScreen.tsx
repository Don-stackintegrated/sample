'use client';

import React, { useEffect } from 'react';
import { Trophy, RotateCcw, Share2, Award, Zap, Percent } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ResultsScreenProps {
  score: number;
  accuracy: number;
  maxCombo: number;
  nickname: string;
  rank: number | null;
  onReplay: () => void;
  onViewLeaderboard: () => void;
}

export default function ResultsScreen({
  score,
  accuracy,
  maxCombo,
  nickname,
  rank,
  onReplay,
  onViewLeaderboard,
}: ResultsScreenProps) {
  
  // Trigger confetti on mount if score is decent
  useEffect(() => {
    if (score >= 150) {
      // Fire confetti bursts
      const duration = 2.5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

      const randomInRange = (min: number, max: number) => {
        return Math.random() * (max - min) + min;
      };

      const interval: NodeJS.Timeout = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // since particles fall down, animate a bit higher than random
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [score]);

  // Share result using Web Share API or copying to Clipboard
  const handleShare = async () => {
    const shareText = `⚡ Just played Tap Clash! ⚡\n👤 Nickname: ${nickname}\n🏆 Score: ${score}\n🎯 Accuracy: ${accuracy}%\n🔥 Max Combo: ${maxCombo}\n${
      rank ? `🏅 Rank: #${rank}\n` : ''
    }\nCan you beat my speed? Play Tap Clash now!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Tap Clash Results',
          text: shareText,
          url: window.location.origin,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: Copy to Clipboard
      try {
        await navigator.clipboard.writeText(shareText + `\nPlay at: ${window.location.origin}`);
        alert('📋 Stats copied to clipboard! Share it with your friends!');
      } catch (err) {
        alert('Could not copy stats. Try highlighting them instead!');
      }
    }
  };

  return (
    <div className="screen" style={{ justifyContent: 'space-between', paddingBottom: '30px' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginTop: '10px' }}>
        <Award size={48} style={{ color: 'var(--color-primary)', marginBottom: '8px' }} />
        <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-display)' }}>CLASH FINISHED</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Great job, <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{nickname}</span>!
        </p>
      </div>

      {/* Main Stats Card */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', margin: '20px 0' }}>
        <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Final Score
          </span>
          <h1 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.1 }}>
            {score}
          </h1>
          {rank !== null && (
            <div 
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '6px', 
                background: 'rgba(6, 182, 212, 0.1)', 
                border: '1px solid var(--color-secondary)',
                padding: '4px 12px',
                borderRadius: '20px',
                marginTop: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--color-secondary)'
              }}
            >
              <Trophy size={14} />
              Ranked #{rank}
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '8px', borderRadius: '8px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Percent style={{ color: 'var(--color-secondary)' }} size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Accuracy</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{accuracy}%</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '8px', borderRadius: '8px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap style={{ color: 'var(--color-warning)' }} size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Max Combo</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{maxCombo}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <button onClick={onReplay} className="btn btn-primary" style={{ width: '100%' }}>
          <RotateCcw size={18} />
          PLAY AGAIN
        </button>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onViewLeaderboard} className="btn btn-secondary" style={{ flex: 1 }}>
            <Trophy size={18} style={{ color: 'var(--color-warning)' }} />
            LEADERBOARD
          </button>

          <button onClick={handleShare} className="btn btn-accent" style={{ flex: 1 }}>
            <Share2 size={18} />
            SHARE STATS
          </button>
        </div>
      </div>
    </div>
  );
}
