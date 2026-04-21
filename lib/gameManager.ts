import { Vector3 } from 'three';

export const MAX_ENEMIES = 40;
export const MAX_BULLETS = 100;
export const MAX_PARTICLES = 100;
export const MAX_TERRAIN = 80;
export const MAX_POWERUPS = 10;

class GameManager {
    bullets = Array.from({ length: MAX_BULLETS }, () => ({
        active: false,
        isPlayer: false,
        pos: new Vector3(),
        vel: new Vector3(),
    }));

    enemies = Array.from({ length: MAX_ENEMIES }, () => ({
        active: false,
        type: 'plane' as 'plane' | 'bunker' | 'boss',
        hp: 0,
        pos: new Vector3(),
        lastShot: 0,
        timer: 0
    }));

    particles = Array.from({ length: MAX_PARTICLES }, () => ({
        active: false,
        pos: new Vector3(),
        vel: new Vector3(),
        age: 0,
        maxLife: 1,
        color: '#ff0000',
        size: 1
    }));

    terrains = Array.from({ length: MAX_TERRAIN }, () => ({
        active: false,
        type: 'mountain' as 'mountain' | 'tree',
        pos: new Vector3(),
        scale: 1,
        color: '#2e3d24'
    }));

    powerups = Array.from({ length: MAX_POWERUPS }, () => ({
        active: false,
        type: 'rapid' as 'rapid' | 'shield' | 'spread',
        pos: new Vector3(),
        vel: new Vector3(),
        timer: 0
    }));

    playerPos = new Vector3(0, 0, 0);
    playerBanking = 0;
    playerPitching = 0;
    
    lastEnemySpawn = 0;
    lastTerrainSpawn = 0;
    lastPowerupSpawn = 0;

    reset() {
        this.bullets.forEach(b => b.active = false);
        this.enemies.forEach(e => e.active = false);
        this.particles.forEach(p => p.active = false);
        this.terrains.forEach(t => t.active = false);
        this.powerups.forEach(p => p.active = false);
        this.playerPos.set(0, 0, 0);
        this.playerBanking = 0;
        this.playerPitching = 0;
        this.lastEnemySpawn = 0;
        this.lastTerrainSpawn = 0;
        this.lastPowerupSpawn = 0;
    }

    spawnBullet(pos: Vector3, vel: Vector3, isPlayer: boolean) {
        const b = this.bullets.find(x => !x.active);
        if (b) {
            b.active = true;
            b.pos.copy(pos);
            b.vel.copy(vel);
            b.isPlayer = isPlayer;
        }
    }

    spawnExplosion(pos: Vector3, color: string, count: number) {
        let spawned = 0;
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            if (!p.active) {
                p.active = true;
                p.pos.copy(pos);
                p.vel.set((Math.random()-0.5)*30, (Math.random()-0.5)*30, (Math.random()-0.5)*30);
                p.age = 0;
                p.maxLife = 0.5 + Math.random() * 0.5;
                p.color = color;
                p.size = 1 + Math.random() * 3;
                spawned++;
                if (spawned >= count) break;
            }
        }
    }

    spawnBoss(level: number) {
        const obj = this.enemies.find(x => !x.active);
        if (obj) {
            obj.active = true;
            obj.type = 'boss';
            obj.hp = 150 + (level * 50);
            obj.pos.set(0, 15, -150);
            obj.lastShot = 0;
            return obj.hp;
        }
        return 0;
    }

    spawnPowerup(pos: Vector3) {
        const p = this.powerups.find(x => !x.active);
        if (p) {
            const types: ('rapid' | 'shield' | 'spread')[] = ['rapid', 'shield', 'spread'];
            p.active = true;
            p.type = types[Math.floor(Math.random() * types.length)];
            p.pos.copy(pos);
            p.vel.set((Math.random() - 0.5) * 5, 0, 80 + Math.random() * 20);
            p.timer = 0;
        }
    }
}

export const gameManager = new GameManager();
