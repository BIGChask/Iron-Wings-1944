'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh, SphereGeometry, BoxGeometry, ConeGeometry, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { gameManager, MAX_BULLETS, MAX_ENEMIES, MAX_PARTICLES, MAX_TERRAIN, MAX_POWERUPS } from '@/lib/gameManager';

// --- Shared Geometries and Materials ---
const bulletGeo = new SphereGeometry(0.3, 4, 4);
const playerBulletMat = new MeshBasicMaterial({ color: 0xFFFF00 });
const enemyBulletMat = new MeshBasicMaterial({ color: 0xFF0000 });

const particleGeo = new BoxGeometry(1, 1, 1);
const particleMat = new MeshBasicMaterial({ color: 0xffffff }); // Clone or mutate per need

const terrainGeo = new ConeGeometry(10, 20, 4);
const terrainMat1 = new MeshStandardMaterial({ color: 0x2e3d24, flatShading: true });
const terrainMat2 = new MeshStandardMaterial({ color: 0x3f4a1c, flatShading: true });

const powerupBoxGeo = new BoxGeometry(2, 2, 2);
const powerupOutRapidMat = new MeshStandardMaterial({ transparent: true, opacity: 0.5, color: 0xffaa00 });
const powerupInnRapidMat = new MeshStandardMaterial({ color: 0xffff00 });
const powerupOutShieldMat = new MeshStandardMaterial({ transparent: true, opacity: 0.5, color: 0x0088ff });
const powerupInnShieldMat = new MeshStandardMaterial({ color: 0x00ffff });
const powerupOutSpreadMat = new MeshStandardMaterial({ transparent: true, opacity: 0.5, color: 0xff00aa });
const powerupInnSpreadMat = new MeshStandardMaterial({ color: 0xff00ff });

function Powerup({ index }: { index: number }) {
    const ref = useRef<Group>(null!);
    const outerRef = useRef<Mesh>(null!);
    const innerRef = useRef<Mesh>(null!);

    useFrame((_, delta) => {
        const p = gameManager.powerups[index];
        if (!p.active) {
            ref.current.visible = false;
            return;
        }
        ref.current.visible = true;
        ref.current.position.copy(p.pos);
        ref.current.rotation.y += delta * 2;
        ref.current.rotation.x += delta;
        
        if (outerRef.current && innerRef.current) {
            if (p.type === 'rapid') {
                outerRef.current.material = powerupOutRapidMat;
                innerRef.current.material = powerupInnRapidMat;
            } else if (p.type === 'shield') {
                outerRef.current.material = powerupOutShieldMat;
                innerRef.current.material = powerupInnShieldMat;
            } else if (p.type === 'spread') {
                outerRef.current.material = powerupOutSpreadMat;
                innerRef.current.material = powerupInnSpreadMat;
            }
        }
    });

    return (
        <group ref={ref} visible={false}>
            <mesh ref={outerRef} geometry={powerupBoxGeo} material={powerupOutRapidMat} />
            <mesh ref={innerRef} geometry={powerupBoxGeo} material={powerupInnRapidMat} scale={[0.6, 0.6, 0.6]} />
        </group>
    );
}

function Bullet({ index }: { index: number }) {
    const ref = useRef<Mesh>(null!);
    useFrame(() => {
        const b = gameManager.bullets[index];
        if (!b.active) {
            ref.current.visible = false;
            return;
        }
        ref.current.visible = true;
        ref.current.position.copy(b.pos);
        ref.current.material = b.isPlayer ? playerBulletMat : enemyBulletMat;
    });

    return (
        <mesh ref={ref} visible={false} geometry={bulletGeo} material={playerBulletMat} />
    );
}

function Particle({ index }: { index: number }) {
    const ref = useRef<Mesh>(null!);
    useFrame(() => {
        const p = gameManager.particles[index];
        if (!p.active) {
            ref.current.visible = false;
            return;
        }
        ref.current.visible = true;
        ref.current.position.copy(p.pos);
        const scale = p.size * (1 - p.age / p.maxLife);
        ref.current.scale.setScalar(scale > 0 ? scale : 0);
        const material = ref.current.material as any;
        material.color.set(p.color);
    });

    return (
        <mesh ref={ref} visible={false} geometry={particleGeo}>
            <meshBasicMaterial color="#fff" />
        </mesh>
    );
}

function TerrainObj({ index }: { index: number }) {
    const ref = useRef<Mesh>(null!);
    useFrame(() => {
        const t = gameManager.terrains[index];
        if (!t.active) {
            ref.current.visible = false;
            return;
        }
        ref.current.visible = true;
        ref.current.position.copy(t.pos);
        ref.current.scale.setScalar(t.scale);
        ref.current.material = t.color === '#2e3d24' ? terrainMat1 : terrainMat2;
    });

    return (
        <mesh ref={ref} visible={false} geometry={terrainGeo} material={terrainMat1} />
    );
}

const planeFuselageGeo = new BoxGeometry(1.2, 1.2, 4);
const planeFuselageMat = new MeshStandardMaterial({ color: 0x666666 });
const planeDecalGeo = new BoxGeometry(0.6, 0.1, 0.6);
const planeDecalMat = new MeshStandardMaterial({ color: 0x111111 });
const planeWingGeo = new BoxGeometry(7, 0.2, 1.2);
const planeTailGeo = new BoxGeometry(2.5, 0.1, 0.8);
const planeTailMat = new MeshStandardMaterial({ color: 0x555555 });
const planePropGeo = new BoxGeometry(2.5, 0.1, 0.1);
const planePropMat = new MeshStandardMaterial({ color: 0x990000 });

const bunkerCubeGeometry = new BoxGeometry(6, 4, 6);
const bunkerCubeMaterial = new MeshStandardMaterial({ color: 0x555555 });
const bunkerCylGeometry = new ConeGeometry(2, 1, 8); // Was a cylinder but cone/cylinder with varying args is possible. Actually it was: cylinderGeometry args={[2, 2, 1, 8]}
// We'll import CylinderGeometry to match exactly
import { CylinderGeometry } from 'three';

const bunkerCylSharedGeo = new CylinderGeometry(2, 2, 1, 8);
const bunkerCylMaterial = new MeshStandardMaterial({ color: 0x444444 });
const bunkerCannonGeo = new CylinderGeometry(0.2, 0.2, 4);
const bunkerCannonMat = new MeshStandardMaterial({ color: 0x222222 });

const bossBodyMat = new MeshStandardMaterial({ color: 0x2f3640 });
const bossCylGeo = new CylinderGeometry(1.5, 1, 8, 8);
const bossWingMainGeo = new BoxGeometry(16, 0.4, 2);
const bossWingTailGeo = new BoxGeometry(6, 0.4, 1.5);
const bossPropellerGeo = new BoxGeometry(4, 0.2, 0.2);
const bossPropellerMat = new MeshStandardMaterial({ color: 0xc0392b });

function Enemy({ index }: { index: number }) {
    const ref = useRef<Group>(null!);
    const planeParts = useRef<Group>(null!);
    const bunkerParts = useRef<Group>(null!);
    const bossParts = useRef<Group>(null!);
    const propRef = useRef<Group>(null!);
    const bossPropRefs = useRef<(Group | null)[]>([]);

    useFrame((_, delta) => {
        const e = gameManager.enemies[index];
        if (!e.active) {
            ref.current.visible = false;
            return;
        }
        ref.current.visible = true;
        ref.current.position.copy(e.pos);

        if (e.type === 'plane') {
            planeParts.current.visible = true;
            bunkerParts.current.visible = false;
            if (bossParts.current) bossParts.current.visible = false;
            ref.current.rotation.z = Math.sin((e.timer + index) * 2) * 0.2;
            if (propRef.current) propRef.current.rotation.z += 30 * delta;
        } else if (e.type === 'bunker') {
            planeParts.current.visible = false;
            bunkerParts.current.visible = true;
            if (bossParts.current) bossParts.current.visible = false;
            ref.current.rotation.set(0, 0, 0);
        } else if (e.type === 'boss') {
            planeParts.current.visible = false;
            bunkerParts.current.visible = false;
            if (bossParts.current) bossParts.current.visible = true;
            ref.current.rotation.set(0, 0, 0);
            if (bossPropRefs.current) {
                bossPropRefs.current.forEach(p => {
                    if (p) p.rotation.z += 30 * delta;
                });
            }
        }
    });

    return (
        <group ref={ref} visible={false}>
            <group ref={planeParts}>
                {/* Plane Body */}
                <mesh position={[0, 0, 0]} geometry={planeFuselageGeo} material={planeFuselageMat} />
                {/* German Cross abstraction (black box) */}
                <mesh position={[0, 0.65, 0]} geometry={planeDecalGeo} material={planeDecalMat} />
                <mesh position={[0, 0, 0]} geometry={planeWingGeo} material={planeFuselageMat} />
                <mesh position={[0, 0, 1.5]} geometry={planeTailGeo} material={planeTailMat} />
                <group ref={propRef} position={[0, 0, -2.1]}>
                    <mesh geometry={planePropGeo} material={planePropMat} />
                </group>
            </group>
            
            <group ref={bunkerParts}>
                {/* Bunker */}
                <mesh position={[0, 2, 0]} geometry={bunkerCubeGeometry} material={bunkerCubeMaterial} />
                <mesh position={[0, 4.5, 0]} geometry={bunkerCylSharedGeo} material={bunkerCylMaterial} />
                {/* Cannon */}
                <mesh position={[0, 4.5, -2]} rotation={[Math.PI / 2, 0, 0]} geometry={bunkerCannonGeo} material={bunkerCannonMat} />
            </group>

            <group ref={bossParts}>
                <group scale={[3, 3, 3]}>
                    <mesh castShadow receiveShadow geometry={bossCylGeo} material={bossBodyMat} />
                    <mesh position={[0, 0, 0]} geometry={bossWingMainGeo} material={bossBodyMat} />
                    <mesh position={[0, 0.5, -3]} geometry={bossWingTailGeo} material={bossBodyMat} />
                    <group ref={el => { bossPropRefs.current[0] = el; }} position={[-4, 0, 1.5]}>
                        <mesh geometry={bossPropellerGeo} material={bossPropellerMat} />
                    </group>
                    <group ref={el => { bossPropRefs.current[1] = el; }} position={[4, 0, 1.5]}>
                        <mesh geometry={bossPropellerGeo} material={bossPropellerMat} />
                    </group>
                </group>
            </group>
        </group>
    );
}

export function EntitiesRenderer() {
    return (
        <>
            {Array.from({ length: MAX_TERRAIN }).map((_, i) => <TerrainObj key={`t-${i}`} index={i} />)}
            {Array.from({ length: MAX_ENEMIES }).map((_, i) => <Enemy key={`e-${i}`} index={i} />)}
            {Array.from({ length: MAX_BULLETS }).map((_, i) => <Bullet key={`b-${i}`} index={i} />)}
            {Array.from({ length: MAX_PARTICLES }).map((_, i) => <Particle key={`p-${i}`} index={i} />)}
            {Array.from({ length: MAX_POWERUPS }).map((_, i) => <Powerup key={`pw-${i}`} index={i} />)}
        </>
    );
}
