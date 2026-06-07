'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Timer, Zap, Target } from 'lucide-react';

interface GameScreenProps {
  onGameFinished: (stats: {
    score: number;
    accuracy: number;
    maxCombo: number;
    duration: number;
  }) => void;
}

interface TapTargetState {
  x: number; // percentage width
  y: number; // percentage height
  size: number; // in px
  id: number; // unique target count
  spawnTime: number; // performance timestamp
}

interface FloatingTextState {
  id: number;
  x: number;
  y: number;
  text: string;
  type: 'hit' | 'miss' | 'bonus';
}

const GAME_DURATION_SEC = 30;
const TARGET_LIFETIME_MS = 1500;

export default function GameScreen({ onGameFinished }: GameScreenProps) {
  // Game state controllers
  const [countdown, setCountdown] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(GAME_DURATION_SEC);

  // Gameplay stats
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);

  // Active target & feedbacks
  const [target, setTarget] = useState<TapTargetState | null>(null);
  const [floaters, setFloaters] = useState<FloatingTextState[]>([]);
  const [shake, setShake] = useState<boolean>(false);

  // Internal counters and references
  const targetIdRef = useRef<number>(0);
  const floaterIdRef = useRef<number>(0);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const expirationTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Pre-game countdown effect
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setIsPlaying(true);
      spawnNextTarget();
    }
  }, [countdown]);

  // 2. Game timer decrement effect (ticks every 100ms for smooth UI updates)
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const nextTime = Math.max(0, prev - 0.1);
        if (nextTime <= 0) {
          clearInterval(interval);
          finishGame();
        }
        return nextTime;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (expirationTimerRef.current) {
        clearTimeout(expirationTimerRef.current);
      }
    };
  }, []);

  // Determine current target size based on score difficulty
  const getTargetSize = (currentScore: number): number => {
    if (currentScore < 100) return 80;
    if (currentScore < 300) return 65;
    return 50;
  };

  // Helper to spawn a new target at a random location inside the game container
  const spawnNextTarget = () => {
    if (expirationTimerRef.current) {
      clearTimeout(expirationTimerRef.current);
    }

    // Determine target size based on current score
    const currentScore = score; // capture current score
    const size = getTargetSize(currentScore);

    // Spawning coordinates as percentages. Keeping them away from the absolute borders (10% - 90%)
    // to make sure they are always fully touchable on mobile screens.
    const x = 10 + Math.random() * 80;
    const y = 10 + Math.random() * 80;
    const nextId = targetIdRef.current + 1;
    targetIdRef.current = nextId;

    const newTarget: TapTargetState = {
      x,
      y,
      size,
      id: nextId,
      spawnTime: performance.now(),
    };

    setTarget(newTarget);

    // Set automatic target expiration timer
    expirationTimerRef.current = setTimeout(() => {
      handleTargetExpired(nextId);
    }, TARGET_LIFETIME_MS);
  };

  // Triggered when player doesn't tap the target in time
  const handleTargetExpired = (expiredTargetId: number) => {
    setTarget((currTarget) => {
      // Ensure we only expire the target if it is the current one
      if (currTarget && currTarget.id === expiredTargetId) {
        triggerMiss(currTarget.x, currTarget.y, 'Timeout!');
        spawnNextTarget();
      }
      return currTarget;
    });
  };

  // Common logic for screen shake, combo break, and miss registration
  const triggerMiss = (x: number, y: number, text: string = 'Miss!') => {
    setMisses((m) => m + 1);
    setCombo(0);
    setShake(true);
    setTimeout(() => setShake(false), 300);

    addFloater(x, y, text, 'miss');
  };

  const addFloater = (x: number, y: number, text: string, type: 'hit' | 'miss' | 'bonus') => {
    const id = floaterIdRef.current + 1;
    floaterIdRef.current = id;

    const newFloater: FloatingTextState = { id, x, y, text, type };
    setFloaters((prev) => [...prev, newFloater]);

    // Remove floater after animation finishes
    setTimeout(() => {
      setFloaters((prev) => prev.filter((f) => f.id !== id));
    }, 600);
  };

  // Handle successful hit
  const handleTargetTap = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation(); // Stop propagation so it doesn't trigger area miss
    if (!isPlaying || !target) return;

    const clickTime = performance.now();
    const duration = clickTime - target.spawnTime;

    // Calculate score
    const basePoints = 10;
    let speedBonus = 0;
    let speedLabel = '';

    if (duration < 400) {
      speedBonus = 5;
      speedLabel = 'Super Fast! +5';
    } else if (duration < 800) {
      speedBonus = 2;
      speedLabel = 'Fast! +2';
    }

    const nextCombo = combo + 1;
    setCombo(nextCombo);
    if (nextCombo > maxCombo) {
      setMaxCombo(nextCombo);
    }

    let comboBonus = 0;
    let isComboMilestone = false;
    if (nextCombo > 0 && nextCombo % 5 === 0) {
      comboBonus = 10;
      isComboMilestone = true;
    }

    const addedPoints = basePoints + speedBonus + comboBonus;
    setScore((prev) => prev + addedPoints);
    setHits((h) => h + 1);

    // Create floating feedback texts
    let hitText = `+${basePoints}`;
    if (speedBonus > 0) hitText += ` (+${speedBonus} Speed)`;
    
    addFloater(target.x, target.y, hitText, 'hit');
    
    if (isComboMilestone) {
      // Delay slightly or position slightly above to avoid overlap
      setTimeout(() => {
        addFloater(target.x, Math.max(10, target.y - 8), `COMBO x${nextCombo} +10!`, 'bonus');
      }, 150);
    }

    spawnNextTarget();
  };

  // Handle clicking empty game space (miss penalty)
  const handleAreaTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPlaying) return;

    // Determine coordinate relative to container bounds in percentages
    if (gameAreaRef.current) {
      const rect = gameAreaRef.current.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / rect.width) * 100;
      const clickY = ((e.clientY - rect.top) / rect.height) * 100;
      triggerMiss(clickX, clickY, 'Miss!');
    }
  };

  // Game completed
  const finishGame = () => {
    setIsPlaying(false);
    setTarget(null);
    if (expirationTimerRef.current) {
      clearTimeout(expirationTimerRef.current);
    }

    // Calculate final metrics
    const totalTaps = hits + misses;
    const finalAccuracy = totalTaps > 0 ? parseFloat(((hits / totalTaps) * 100).toFixed(1)) : 0;

    onGameFinished({
      score,
      accuracy: finalAccuracy,
      maxCombo,
      duration: GAME_DURATION_SEC,
    });
  };

  return (
    <div className={`screen ${shake ? 'shake' : ''}`} style={{ padding: '16px' }}>
      {/* 3-Second Countdown Overlay */}
      {countdown > 0 && (
        <div className="countdown-overlay">
          <div className="countdown-num">
            {countdown}
          </div>
        </div>
      )}

      {/* Game HUD */}
      <div className="hud-header" style={{ borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0' }}>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-value text-gradient" style={{ fontSize: '1.4rem' }}>{score}</span>
        </div>

        <div className="hud-item" style={{ alignItems: 'center' }}>
          <span className="hud-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Timer size={12} />
            Time Left
          </span>
          <span className={`hud-value ${timeLeft <= 5 ? 'warning' : ''}`} style={{ fontSize: '1.4rem' }}>
            {timeLeft.toFixed(1)}s
          </span>
        </div>

        <div className="hud-item" style={{ alignItems: 'flex-end' }}>
          <span className="hud-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Zap size={12} />
            Combo
          </span>
          <span 
            className="hud-value highlight"
            style={{
              fontSize: '1.4rem',
              color: combo >= 10 ? 'var(--color-warning)' : combo >= 5 ? 'var(--color-secondary)' : 'var(--text-primary)',
              transform: combo > 0 ? 'scale(1.1)' : 'scale(1)',
              transition: 'transform 0.1s ease-in-out',
            }}
          >
            {combo}
          </span>
        </div>
      </div>

      {/* Timer Bar */}
      <div className="timer-bar-container">
        <div 
          className={`timer-bar ${timeLeft <= 5 ? 'warning' : ''}`} 
          style={{ width: `${(timeLeft / GAME_DURATION_SEC) * 100}%` }}
        />
      </div>

      {/* Playing Board */}
      <div 
        ref={gameAreaRef} 
        className="game-area" 
        onClick={handleAreaTap}
        style={{ touchAction: 'none' }}
      >
        {/* Render Target */}
        {target && (
          <div
            key={target.id}
            className="tap-target"
            onClick={handleTargetTap}
            style={{
              left: `${target.x}%`,
              top: `${target.y}%`,
              width: `${target.size}px`,
              height: `${target.size}px`,
            }}
          >
            {/* Outer Shrinking Ring */}
            <div className="target-timer-ring" />
            <Target size={target.size * 0.5} style={{ opacity: 0.8, color: '#080c14' }} />
          </div>
        )}

        {/* Render Floater Texts */}
        {floaters.map((f) => (
          <span
            key={f.id}
            className="floating-text"
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              color: f.type === 'miss' ? 'var(--color-danger)' : f.type === 'bonus' ? 'var(--color-warning)' : 'var(--color-secondary)',
              textShadow: f.type === 'miss' 
                ? '0 0 8px rgba(244, 63, 94, 0.8)' 
                : f.type === 'bonus'
                ? '0 0 10px rgba(245, 158, 11, 0.8)'
                : '0 0 8px rgba(6, 182, 212, 0.8)',
            }}
          >
            {f.text}
          </span>
        ))}
      </div>
    </div>
  );
}
