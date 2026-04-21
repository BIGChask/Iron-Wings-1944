'use client';

import React, { forwardRef, useMemo } from 'react';
import { Effect } from 'postprocessing';
import { Uniform } from 'three';

const fragmentShader = `
uniform float time;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 crtUv = uv * 2.0 - 1.0;
    // Apply barrel distortion
    float distortion = dot(crtUv, crtUv) * 0.15;
    crtUv = crtUv * (1.0 - distortion) / (1.0 - 0.15 * 2.0);
    crtUv = crtUv * 0.5 + 0.5;

    // Out of bounds black
    if (crtUv.x < 0.0 || crtUv.x > 1.0 || crtUv.y < 0.0 || crtUv.y > 1.0) {
        outputColor = vec4(0.0, 0.0, 0.0, 1.0);
    } else {
        // Read color from the distorted coordinates
        outputColor = texture2D(inputBuffer, crtUv);
    }
}
`;

class CRTEffectImpl extends Effect {
    constructor() {
        super('CRTEffect', fragmentShader, {
            uniforms: new Map([
                ['time', new Uniform(0.0)]
            ])
        });
    }

    update(renderer: any, inputBuffer: any, deltaTime: number) {
        const timeUniform = this.uniforms.get('time');
        if (timeUniform) {
            timeUniform.value += deltaTime;
        }
    }
}

export const CrtEffect = forwardRef((props, ref) => {
    const effect = useMemo(() => new CRTEffectImpl(), []);
    return <primitive ref={ref} object={effect} dispose={null} />;
});
