'use client';
import { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Sky } from '@react-three/drei';
import { gameManager } from '@/lib/gameManager';
import { useGameStore } from '@/lib/store';
import { audioManager } from '@/lib/audioManager';
import { PlayerPlane } from './PlayerPlane';
import { EntitiesRenderer } from './EnemyEntities';
import { Vector3, Vector2 } from 'three';
import { EffectComposer, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { CrtEffect } from './Effects';

const GAME_SPEED = 80;

function GameLogic() {
    const status = useGameStore(state => state.status);
    const setStatus = useGameStore(state => state.setStatus);
    const setHealth = useGameStore(state => state.setHealth);
    const setScore = useGameStore(state => state.setScore);
    
    useFrame((state, delta) => {
        if (status !== 'playing') {
            // Keep background scrolling during menu
            gameManager.terrains.forEach(t => {
                if (t.active) {
                    t.pos.z += GAME_SPEED * delta;
                    if (t.pos.z > 40) t.active = false;
                }
            });
             // Spawn Terrain
            if (state.clock.elapsedTime - gameManager.lastTerrainSpawn > 0.1) {
                const t = gameManager.terrains.find(x => !x.active);
                if (t) {
                    t.active = true;
                    t.type = 'mountain';
                    t.scale = 2 + Math.random() * 4;
                    const side = Math.random() > 0.5 ? 1 : -1;
                    t.pos.set((30 + Math.random() * 70) * side, -22, -250);
                    t.color = Math.random() > 0.5 ? '#2e3d24' : '#3f4a1c';
                }
                gameManager.lastTerrainSpawn = state.clock.elapsedTime;
            }
            return;
        }

        let curHealth = useGameStore.getState().health;
        let curScore = useGameStore.getState().score;
        let didUIUpdate = false;
        const time = state.clock.elapsedTime;

        let currentLevel = useGameStore.getState().level;
        let isBossActive = useGameStore.getState().isBossActive;
        let activePowerup = useGameStore.getState().activePowerup;
        let powerupTimeLeft = useGameStore.getState().powerupTimeLeft;

        if (activePowerup) {
            powerupTimeLeft -= delta;
            useGameStore.getState().setActivePowerup(powerupTimeLeft > 0 ? activePowerup : null, Math.max(0, powerupTimeLeft));
            if (powerupTimeLeft <= 0) activePowerup = null;
        }

        // Spawn Powerups randomly
        if (time - gameManager.lastPowerupSpawn > 5) { // every 5 seconds wait
            gameManager.spawnPowerup(new Vector3((Math.random() - 0.5) * 40, Math.random() * 15, -200));
            gameManager.lastPowerupSpawn = time;
        }

        // Trigger Boss
        if (!isBossActive && curScore > currentLevel * 1000) {
            useGameStore.getState().setIsBossActive(true);
            isBossActive = true;
            const hp = gameManager.spawnBoss(currentLevel);
            useGameStore.getState().setBossHp(hp);
            useGameStore.getState().setMaxBossHp(hp);
            audioManager.playExplosion();
        }
        
        // Spawn Enemies
        if (!isBossActive && time - gameManager.lastEnemySpawn > (Math.max(0.5, 1.5 - curScore / 5000))) {
            const e = gameManager.enemies.find(x => !x.active);
            if (e) {
                e.active = true;
                e.type = Math.random() > 0.4 ? 'plane' : 'bunker';
                e.hp = e.type === 'plane' ? 2 : 5;
                e.timer = 0;
                e.lastShot = time + Math.random();
                
                if (e.type === 'plane') {
                   e.pos.set(gameManager.playerPos.x + (Math.random() - 0.5) * 40, Math.random() * 20 - 2, -250);
                } else {
                   e.pos.set((Math.random() - 0.5) * 100, -20, -250);
                }
            }
            gameManager.lastEnemySpawn = time;
        }

        // Spawn Terrain
        if (time - gameManager.lastTerrainSpawn > 0.1) {
            const t = gameManager.terrains.find(x => !x.active);
            if (t) {
                t.active = true;
                t.scale = 2 + Math.random() * 4;
                const side = Math.random() > 0.5 ? 1 : -1;
                t.pos.set((30 + Math.random() * 70) * side, -22, -250);
            }
            gameManager.lastTerrainSpawn = time;
        }

        // Update Powerups
        gameManager.powerups.forEach(p => {
            if (p.active) {
                p.pos.add(p.vel.clone().multiplyScalar(delta));
                p.pos.y += Math.sin(time * 5 + p.pos.x) * 0.05; // bobbing
                if (p.pos.z > 40) p.active = false;

                // Collect (Z is dynamic, need wider bounding)
                if (
                    Math.abs(gameManager.playerPos.x - p.pos.x) < 5 &&
                    Math.abs(gameManager.playerPos.y - p.pos.y) < 5 &&
                    Math.abs(gameManager.playerPos.z - p.pos.z) < 8
                ) {
                    p.active = false;
                    useGameStore.getState().setActivePowerup(p.type, 10);
                    if (p.type === 'shield') {
                        let h = useGameStore.getState().health + 50;
                        if (h > 100) h = 100;
                        curHealth = h;
                        didUIUpdate = true;
                    }
                    audioManager.playShoot(); // fallback sound
                }
            }
        });

        // Update Terrains
        gameManager.terrains.forEach(t => {
            if (t.active) {
                t.pos.z += GAME_SPEED * delta;
                if (t.pos.z > 40) t.active = false;
            }
        });

        // Update Enemies
        gameManager.enemies.forEach(e => {
            if (e.active) {
                e.timer += delta;
                if (e.type === 'plane') {
                    // Planes fly towards you
                    e.pos.z += (GAME_SPEED + 40) * delta; 
                    e.pos.x += Math.sin(time * 2 + e.timer) * 15 * delta;
                } else if (e.type === 'bunker') {
                    e.pos.z += GAME_SPEED * delta;
                } else if (e.type === 'boss') {
                    // Boss logic
                    if (e.pos.z < -80) {
                        e.pos.z += GAME_SPEED * 0.5 * delta;
                    } else {
                        e.pos.x = Math.sin(time * 0.8) * 30;
                        e.pos.y = 15 + Math.sin(time * 1.5) * 5;
                    }

                    const attackCycle = time % 4;
                    if (attackCycle < 2) {
                        // Spread attack
                        if (time - e.lastShot > 1.2) {
                            for (let i = -3; i <= 3; i += 1.5) {
                                const b = gameManager.bullets.find(x => !x.active);
                                if (b) {
                                    const dir = new Vector3(i * 0.1, -0.2, 1).normalize();
                                    b.active = true; b.isPlayer = false; b.pos.copy(e.pos); b.vel.copy(dir.multiplyScalar(90));
                                }
                            }
                            audioManager.playEnemyShoot();
                            e.lastShot = time;
                        }
                    } else {
                        // Rapid attack
                        if (time - e.lastShot > 0.15) {
                            const b1 = gameManager.bullets.find(x => !x.active);
                            if (b1) {
                                b1.active = true; b1.isPlayer = false; b1.pos.copy(e.pos).add(new Vector3(-4, 0, 0)); 
                                b1.vel.copy(new Vector3((Math.random()-0.5)*0.1, -0.2, 1).normalize().multiplyScalar(120));
                            }
                            const b2 = gameManager.bullets.find(x => !x.active);
                            if (b2) {
                                b2.active = true; b2.isPlayer = false; b2.pos.copy(e.pos).add(new Vector3(4, 0, 0)); 
                                b2.vel.copy(new Vector3((Math.random()-0.5)*0.1, -0.2, 1).normalize().multiplyScalar(120));
                            }
                            audioManager.playEnemyShoot();
                            e.lastShot = time;
                        }
                    }
                }

                // Normal Enemy Shooting
                if (e.type !== 'boss' && time - e.lastShot > 1.5 && e.pos.z > -150 && e.pos.z < -10) {
                    const dir = gameManager.playerPos.clone().sub(e.pos).normalize();
                    const b = gameManager.bullets.find(x => !x.active);
                    if (b) {
                        b.active = true;
                        b.isPlayer = false;
                        b.pos.copy(e.pos);
                        b.vel.copy(dir.multiplyScalar(80));
                        audioManager.playEnemyShoot();
                    }
                    e.lastShot = time;
                }

                if (e.pos.z > 40) e.active = false;
            }
        });

        // Update Bullets
        gameManager.bullets.forEach(b => {
             if (b.active) {
                 b.pos.add(b.vel.clone().multiplyScalar(delta));
                 if (b.pos.z > 40 || b.pos.z < -300) b.active = false;

                 // Collisions
                 if (b.isPlayer) {
                     gameManager.enemies.forEach(e => {
                         if (e.active && b.active) {
                             const dist = e.type === 'plane' ? 3 : 5;
                             if (e.pos.distanceTo(b.pos) < dist) {
                                 b.active = false;
                                 e.hp -= 1;
                                 gameManager.spawnExplosion(b.pos, '#FFA500', 3);
                                 audioManager.playExplosion();
                                 if (e.type === 'boss') useGameStore.getState().setBossHp(e.hp);
                                 if (e.hp <= 0) {
                                     e.active = false;
                                     gameManager.spawnExplosion(e.pos, '#FF4500', 15);
                                     if (e.type === 'boss') {
                                         useGameStore.getState().setIsBossActive(false);
                                         useGameStore.getState().setLevel(currentLevel + 1);
                                         curScore += 1000;
                                          gameManager.bullets.forEach(b => { if(!b.isPlayer) b.active = false; });
                                     } else {
                                         curScore += (e.type === 'plane' ? 100 : 200);
                                     }
                                     didUIUpdate = true;
                                 }
                             }
                         }
                     });
                 } else { // Enemy bullet
                     if (gameManager.playerPos.distanceTo(b.pos) < 2.5) { // player hit
                         b.active = false;
                         if (activePowerup !== 'shield') {
                             curHealth -= 10;
                             gameManager.spawnExplosion(gameManager.playerPos, '#FF0000', 10);
                             audioManager.playExplosion();
                         } else {
                             gameManager.spawnExplosion(gameManager.playerPos, '#00FFFF', 5);
                         }
                         didUIUpdate = true;
                     }
                 }
             }
        });

        // Update Particles
        gameManager.particles.forEach(p => {
             if (p.active) {
                 p.age += delta;
                 p.pos.add(p.vel.clone().multiplyScalar(delta));
                 if (p.age >= p.maxLife) p.active = false;
             }
        });

        // Crash into enemy
        gameManager.enemies.forEach(e => {
            if (e.active) {
                let crashDist = e.type === 'plane' ? 4 : 6;
                if (e.type === 'boss') crashDist = 12;
                if (gameManager.playerPos.distanceTo(e.pos) < crashDist) {
                    if (e.type !== 'boss') e.active = false;
                    else e.hp -= 10; // damaging boss slightly by ramming, but hurting player a lot
                    if (e.type === 'boss') useGameStore.getState().setBossHp(e.hp);
                    
                    if (activePowerup !== 'shield') {
                        curHealth -= 20;
                        gameManager.spawnExplosion(e.pos, '#FF0000', 20);
                        audioManager.playExplosion();
                    } else {
                        gameManager.spawnExplosion(e.pos, '#00FFFF', 10);
                    }
                    didUIUpdate = true;
                }
            }
        });

        if (didUIUpdate) {
             if (curHealth <= 0) {
                 curHealth = 0;
                 setStatus('gameover');
             }
             setHealth(curHealth);
             setScore(curScore);
        }
    });

    return null;
}

export function GameEngine() {
    return (
        <Canvas camera={{ position: [0, 8, 20], fov: 60 }} className="w-full h-full block">
            <Sky distance={450000} sunPosition={[0, 1, 0]} inclination={0} azimuth={0.25} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 20, 10]} intensity={1.5} />
            
            <PlayerPlane />
            <EntitiesRenderer />
            <GameLogic />

            {/* Flat Ground plane */}
            <mesh position={[0, -20, -100]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[400, 400]} />
                <meshStandardMaterial color="#415933" />
            </mesh>
            
            <fog attach="fog" args={['#87CEEB', 50, 250]} />

            <EffectComposer>
                <CrtEffect />
                <ChromaticAberration
                    blendFunction={BlendFunction.NORMAL}
                    offset={new Vector2(0.003, 0.003)}
                    radialModulation={true}
                    modulationOffset={0.5}
                />
                <Vignette eskil={false} offset={0.1} darkness={1.1} />
            </EffectComposer>
        </Canvas>
    );
}
