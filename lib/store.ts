import { create } from 'zustand';

interface GameStore {
  status: 'menu' | 'playing' | 'gameover';
  score: number;
  health: number;
  level: number;
  isBossActive: boolean;
  bossHp: number;
  maxBossHp: number;
  activePowerup: 'rapid' | 'shield' | 'spread' | null;
  powerupTimeLeft: number;
  setStatus: (status: 'menu' | 'playing' | 'gameover') => void;
  setScore: (score: number) => void;
  setHealth: (health: number) => void;
  setLevel: (level: number) => void;
  setIsBossActive: (val: boolean) => void;
  setBossHp: (hp: number) => void;
  setMaxBossHp: (hp: number) => void;
  setActivePowerup: (powerup: 'rapid' | 'shield' | 'spread' | null, time: number) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  status: 'menu',
  score: 0,
  health: 100,
  level: 1,
  isBossActive: false,
  bossHp: 0,
  maxBossHp: 100,
  activePowerup: null,
  powerupTimeLeft: 0,
  setStatus: (status) => set({ status }),
  setScore: (score) => set({ score }),
  setHealth: (health) => set({ health }),
  setLevel: (level) => set({ level }),
  setIsBossActive: (isBossActive) => set({ isBossActive }),
  setBossHp: (bossHp) => set({ bossHp }),
  setMaxBossHp: (maxBossHp) => set({ maxBossHp }),
  setActivePowerup: (activePowerup, powerupTimeLeft) => set({ activePowerup, powerupTimeLeft }),
}));
