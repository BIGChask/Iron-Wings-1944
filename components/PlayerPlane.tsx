'use client';
import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh, BoxGeometry, MeshStandardMaterial, MeshBasicMaterial, IcosahedronGeometry, Vector3 } from 'three';
import { gameManager } from '@/lib/gameManager';
import { useGameStore } from '@/lib/store';
import { audioManager } from '@/lib/audioManager';

// -- Shared Geometries for Player --
const propGeo = new BoxGeometry(3, 0.1, 0.1);
const propMat = new MeshStandardMaterial({ color: 0x111111 });
const fuseGeo = new BoxGeometry(1, 1, 4);
const fuseMat = new MeshStandardMaterial({ color: 0x4b5320 });
const noseGeo = new BoxGeometry(0.8, 0.8, 1);
const noseMat = new MeshStandardMaterial({ color: 0xEEDB00 });
const wingGeo = new BoxGeometry(8, 0.2, 1.5);
const wingMat = new MeshStandardMaterial({ color: 0x3f4a1c });
const tailWingGeo = new BoxGeometry(3, 0.1, 0.8);
const tailFinGeo = new BoxGeometry(0.1, 1.2, 0.8);
const cockpitGeo = new BoxGeometry(0.8, 0.5, 1.2);
const cockpitMat = new MeshStandardMaterial({ color: 0x88ccff, transparent: true, opacity: 0.7 });
const shieldGeo = new IcosahedronGeometry(5, 2);
const shieldMat = new MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.3, wireframe: true });

function useInput() {
    const keys = useRef({ w: false, a: false, s: false, d: false, space: false, arrowup: false, arrowdown: false, arrowleft: false, arrowright: false });

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            let key = e.key.toLowerCase();
            if (key === ' ') key = 'space';
            if (keys.current.hasOwnProperty(key)) {
                keys.current[key as keyof typeof keys.current] = true;
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            let key = e.key.toLowerCase();
            if (key === ' ') key = 'space';
            if (keys.current.hasOwnProperty(key)) {
                keys.current[key as keyof typeof keys.current] = false;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    return keys;
}

export function PlayerPlane() {
    const group = useRef<Group>(null!);
    const keys = useInput();
    const propRef = useRef<Group>(null!);
    const shieldRef = useRef<Mesh>(null!);
    const lastShot = useRef(0);
    const status = useGameStore((state) => state.status);

    useFrame((state, delta) => {
        if (status !== 'playing') {
            // Keep propeller spinning slightly even in menu
            if (propRef.current) propRef.current.rotation.z += 5 * delta;
            return;
        }

        const k = keys.current;
        let dx = 0;
        let dy = 0;

        if (k.a || k.arrowleft) dx -= 1;
        if (k.d || k.arrowright) dx += 1;
        if (k.w || k.arrowup) dy += 1;
        if (k.s || k.arrowdown) dy -= 1;

        const speed = 40;
        gameManager.playerPos.x += dx * speed * delta;
        gameManager.playerPos.y += dy * speed * delta;

        // Clamping (Playable area)
        gameManager.playerPos.x = Math.max(-25, Math.min(25, gameManager.playerPos.x));
        gameManager.playerPos.y = Math.max(-5, Math.min(20, gameManager.playerPos.y));

        // Banking effect
        const targetBank = dx * -0.6; // roll
        const targetPitch = dy * 0.4; // pitch
        
        gameManager.playerBanking += (targetBank - gameManager.playerBanking) * 6 * delta;
        gameManager.playerPitching += (targetPitch - gameManager.playerPitching) * 6 * delta;

        group.current.position.copy(gameManager.playerPos);
        group.current.rotation.z = gameManager.playerBanking;
        group.current.rotation.x = gameManager.playerPitching;

        // Propeller spin
        if (propRef.current) propRef.current.rotation.z += 40 * delta;

        // Shield Logic
        const activePowerup = useGameStore.getState().activePowerup;
        if (shieldRef.current) {
            if (activePowerup === 'shield') {
                shieldRef.current.visible = true;
                shieldRef.current.rotation.x += delta;
                shieldRef.current.rotation.y += delta * 1.5;
                const mat = shieldRef.current.material as any;
                mat.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 10) * 0.2;
            } else {
                shieldRef.current.visible = false;
            }
        }

        // Shooting
        const fireCooldown = activePowerup === 'rapid' ? 0.05 : 0.15;
        
        if (k.space && state.clock.elapsedTime - lastShot.current > fireCooldown) {
            audioManager.playShoot();
            
            if (activePowerup === 'spread') {
                for (let i = -1; i <= 1; i++) {
                    gameManager.spawnBullet(
                        gameManager.playerPos.clone().add(new Vector3(0, 0, -2)),
                        new Vector3(i * 40, 0, -250),
                        true
                    );
                }
            } else {
                gameManager.spawnBullet(
                    gameManager.playerPos.clone().add(new Vector3(-1.5, 0, -2)),
                    new Vector3(0, 0, -250),
                    true
                );
                gameManager.spawnBullet(
                    gameManager.playerPos.clone().add(new Vector3(1.5, 0, -2)),
                    new Vector3(0, 0, -250),
                    true
                );
            }
            lastShot.current = state.clock.elapsedTime;
        }
    });

    return (
        <group ref={group}>
            {/* Fuselage */}
            <mesh position={[0, 0, 1]} geometry={fuseGeo} material={fuseMat} />
            {/* Nose */}
            <mesh position={[0, -0.1, -1.5]} geometry={noseGeo} material={noseMat} />
            {/* Wings */}
            <mesh position={[0, 0, 0.5]} geometry={wingGeo} material={wingMat} />
            {/* Tail Wing */}
            <mesh position={[0, 0, 2.5]} geometry={tailWingGeo} material={wingMat} />
            {/* Tail Fin */}
            <mesh position={[0, 0.6, 2.7]} geometry={tailFinGeo} material={noseMat} />
            {/* Cockpit */}
            <mesh position={[0, 0.6, 0.5]} geometry={cockpitGeo} material={cockpitMat} />

            {/* Propeller */}
            <group ref={propRef} position={[0, 0, -2.1]}>
                <mesh geometry={propGeo} material={propMat} />
                <mesh rotation={[0, 0, Math.PI / 2]} geometry={propGeo} material={propMat} />
            </group>

            {/* Shield */}
            <mesh ref={shieldRef} visible={false} geometry={shieldGeo} material={shieldMat} />
        </group>
    );
}
