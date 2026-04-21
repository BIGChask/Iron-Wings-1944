'use client';
import { GameEngine } from '@/components/GameEngine';
import { useGameStore } from '@/lib/store';
import { gameManager } from '@/lib/gameManager';
import { audioManager } from '@/lib/audioManager';
import { useEffect, useRef, useState } from 'react';

function HUDOverlay({ startGame }: { startGame: () => void }) {
    const { status, score, health, isBossActive, bossHp, maxBossHp, activePowerup, powerupTimeLeft } = useGameStore();

    return (
        <div className="absolute inset-0 z-40 flex flex-col pointer-events-none">
            {status === 'playing' && (
                <>
                    {/* HUD: Top Bar */}
                    <div className="absolute top-0 w-full p-8 flex justify-between items-start z-30">
                        <div className="flex flex-col gap-1">
                            <div className="text-4xl font-black text-white tracking-tighter">
                                {score.toString().padStart(6, '0')}
                            </div>
                            <div className="text-xs text-blue-400 font-bold">MISSION SCORE</div>
                        </div>
                    </div>

                    {/* HUD: Gauges Bottom Left */}
                    <div className="absolute bottom-8 left-8 flex flex-col gap-4 z-30 w-72">
                        <div className="flex items-center gap-4">
                            <span className={activePowerup === 'shield' ? "text-xs w-16 text-cyan-400" : "text-xs w-16"}>HEALTH</span>
                            <div className={`flex-1 h-4 bg-slate-800 border ${activePowerup === 'shield' ? 'border-cyan-400 shadow-[0_0_10px_#00ffff]' : 'border-slate-600'} p-0.5 pointer-events-auto`}>
                                <div 
                                    className={activePowerup === 'shield' ? "h-full bg-cyan-400 transition-all duration-200" : "h-full bg-emerald-500 shadow-[0_0_10px_#10b981] transition-all duration-200"}
                                    style={{ width: `${health}%` }}
                                />
                            </div>
                        </div>
                        
                        {activePowerup && (
                            <div className="flex items-center gap-4 mt-2">
                                <span className="text-xs w-16 text-yellow-400">POWER</span>
                                <div className="flex-1 flex flex-col gap-1">
                                    <div className="text-[10px] text-yellow-400 font-bold uppercase">{activePowerup} ACTIVE</div>
                                    <div className="w-full h-1 bg-slate-800 border border-yellow-700/50">
                                        <div 
                                            className="h-full bg-yellow-400 shadow-[0_0_5px_#facc15]" 
                                            style={{ width: `${(powerupTimeLeft / 10) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Boss HP Bar */}
                    {isBossActive && (
                        <div className="absolute top-16 left-1/2 -translate-x-1/2 w-96 z-40 flex flex-col items-center">
                            <span className="text-red-500 font-bold mb-1 tracking-widest text-lg animate-pulse">WARNING: HEAVY BOMBER</span>
                            <div className="w-full bg-slate-800/80 border-2 border-red-900/50 p-1 pointer-events-auto">
                                <div 
                                    className="h-4 bg-red-600 transition-all duration-200 ease-out shadow-[0_0_15px_#dc2626]" 
                                    style={{ width: `${Math.max(0, (bossHp / maxBossHp) * 100)}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Crosshair */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
                        <div className="relative">
                            <div className="w-16 h-16 border-2 border-blue-400 rounded-full opacity-50"></div>
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-blue-400"></div>
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-blue-400"></div>
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-0.5 bg-blue-400"></div>
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-0.5 bg-blue-400"></div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-blue-400 rounded-full"></div>
                        </div>
                    </div>
                </>
            )}

            {status === 'menu' && (
                <div className="flex-1 flex flex-col items-center justify-center bg-slate-900/80 pointer-events-auto backdrop-blur-sm">
                    <div className="border border-slate-700 bg-slate-900/90 p-12 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(30,58,138,0.3)]">
                        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-2 text-center uppercase">
                            Iron Wings
                        </h1>
                        <div className="text-xs text-blue-400 font-bold mb-12 tracking-[0.2em] uppercase">SYSTEM.ENGAGEMENT.INITIATED</div>
                        
                        <div className="flex flex-col gap-2 text-center text-slate-400 text-xs md:text-sm mb-12 uppercase tracking-widest border border-slate-700 p-4 bg-slate-800/50">
                            <p><span className="text-blue-300">WASD / ARROWS</span> TO MANEUVER</p>
                            <p><span className="text-blue-300">SPACE</span> TO ENGAGE TARGETS</p>
                        </div>

                        <button 
                            onClick={startGame}
                            className="px-10 py-4 bg-slate-800 border border-slate-500 hover:bg-blue-900/50 hover:border-blue-400 active:scale-95 transition-all text-blue-300 hover:text-white font-bold text-xl tracking-widest shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                        >
                            INITIALIZE
                        </button>
                    </div>
                </div>
            )}

            {status === 'gameover' && (
                <div className="flex-1 flex flex-col items-center justify-center bg-slate-900/90 pointer-events-auto backdrop-blur-md">
                    <h2 className="text-amber-500 font-black text-6xl md:text-8xl tracking-[0.2em] shadow-black drop-shadow-lg mb-6">
                        SIGNAL LOST
                    </h2>
                    <p className="text-slate-300 text-xl md:text-2xl mb-12 tracking-widest font-bold">
                        FINAL SCORE: <span className="text-white">{score.toString().padStart(6, '0')}</span>
                    </p>
                    
                    <button 
                        onClick={startGame}
                        className="px-10 py-4 bg-slate-800 border border-slate-500 hover:bg-slate-700 hover:border-slate-300 active:scale-95 transition-all text-slate-300 hover:text-white font-bold text-xl tracking-widest shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                    >
                        REBOOT SYSTEM
                    </button>
                </div>
            )}
        </div>
    );
}

export default function Home() {
    const status = useGameStore(state => state.status);
    const setStatus = useGameStore(state => state.setStatus);
    const setScore = useGameStore(state => state.setScore);
    const setHealth = useGameStore(state => state.setHealth);
    const setLevel = useGameStore(state => state.setLevel);
    const setIsBossActive = useGameStore(state => state.setIsBossActive);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (status !== 'playing') {
            audioManager.stopEngine();
            audioManager.stopMusic();
        }
    }, [status]);

    const startGame = () => {
        audioManager.init();
        audioManager.startEngine();
        audioManager.startMusic();
        gameManager.reset();
        useGameStore.getState().setActivePowerup(null, 0);
        setScore(0);
        setHealth(100);
        setLevel(1);
        setIsBossActive(false);
        setStatus('playing');
    };

    if (!mounted) return null;

    return (
        <main className="w-screen h-screen bg-slate-900 overflow-hidden relative font-mono uppercase text-slate-300 select-none border-8 border-slate-800">
            {/* 3D Canvas */}
            <div className="absolute inset-0 z-0">
                <GameEngine />
            </div>

            {/* Scanlines Overlay */}
            <div 
                className="absolute inset-0 pointer-events-none z-50 opacity-10" 
                style={{ 
                    background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', 
                    backgroundSize: '100% 4px, 3px 100%' 
                }}
            />

            {/* HUD / Menus */}
            <HUDOverlay startGame={startGame} />
        </main>
    );
}
