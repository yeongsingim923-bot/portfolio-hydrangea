import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type Props = {
    src: string;            // 점으로 바꿀 이미지 (배경이 투명한 PNG)
    onReady: () => void;    // 점이 화면에 그려질 준비가 됐을 때
};

/* ===== 여기 숫자만 바꾸면 느낌이 달라짐 ===== */
const IMAGE_WIDTH = 911;    // 1440px 화면에서 수국 너비(px): Intro.css의 .intro-hydrangea와 같게
const BOX_WIDTH = 1120;     // 1440px 화면에서 캔버스 너비(px): Intro.css의 .intro-points와 같게
const OFFSET_TOP = 140;     // 위로 올린 거리(px): 아래쪽 잎이 잘리지 않게
const SATURATION = 1.45;    // 색 진하기: 1이면 원본 그대로
const BRIGHTNESS = 0.92;    // 밝기: 1이면 원본 그대로
const GAP = 4.6;            // 점 간격(px): 작을수록 촘촘
const DOT_SIZE = 4.5;       // 점 크기(px): GAP보다 작아야 점이 서로 안 붙음
const WAVE_HEIGHT = 68;     // 파도 깊이(px)
const WAVE_SPEED = 0.9;     // 파도 속도
const CAMERA_Z = 750;       // 카메라 거리: 가까울수록 입체감이 강함
const MOUSE_HEIGHT = 60;    // 마우스 물결 높이(px)
const MOUSE_RADIUS = 110;   // 마우스 물결이 퍼지는 범위(px)

// 점마다 실행: 파도 높이만큼 앞뒤(z)·위아래(y)로 움직이기
const vertexShader = /* glsl */ `
    uniform float uTime;
    uniform float uPixelRatio;
    uniform float uHeight;
    uniform vec2 uMouse;
    uniform float uMouseForce;

    attribute vec3 aColor;
    attribute float aSize;

    varying vec3 vColor;
    varying float vWave;

    void main() {
        vec3 p = position;

        // 방향과 길이가 다른 물결 3개를 겹치기
        float w1 = sin(p.x * 0.012 + p.y * 0.007 - uTime * 1.6);
        float w2 = sin(p.x * -0.006 + p.y * 0.016 - uTime * 1.1);
        float w3 = sin(p.x * 0.026 + p.y * 0.021 - uTime * 2.3);
        float wave = w1 * 0.55 + w2 * 0.3 + w3 * 0.15;

        // 가지가 시작되는 맨 위는 고정, 아래로 갈수록 크게 흔들기
        float fromTop = uHeight * 0.5 - position.y;
        wave *= smoothstep(0.0, 260.0, fromTop);

        // 마우스 주변에서 동그랗게 퍼지는 물결
        float dist = distance(position.xy, uMouse);
        float ripple = cos(dist * 0.045 - uTime * 6.0)
            * exp(-dist / ${MOUSE_RADIUS.toFixed(1)}) * uMouseForce;

        // 앞으로는 조금, 뒤로는 깊게 들어가기
        float sink = smoothstep(0.0, 260.0, fromTop) * 0.35;
        p.z += (wave - sink) * ${WAVE_HEIGHT.toFixed(1)} + ripple * ${MOUSE_HEIGHT.toFixed(1)};
        p.y += wave * ${(WAVE_HEIGHT * 0.2).toFixed(1)} + ripple * ${(MOUSE_HEIGHT * 0.2).toFixed(1)};

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        // 가까운 점은 크게, 먼 점은 작게
        float perspective = ${CAMERA_Z.toFixed(1)} / -mvPosition.z;
        gl_PointSize = aSize * perspective * (1.0 + wave * 0.18 + ripple * 0.3) * uPixelRatio;

        vColor = aColor;
        vWave = clamp(wave + ripple * 0.8, -1.0, 1.0);
    }
`;

// 점의 색: 동그랗게 자르고, 물마루는 밝게 · 골은 어둡게
const fragmentShader = /* glsl */ `
    varying vec3 vColor;
    varying float vWave;

    void main() {
        float d = length(gl_PointCoord - 0.5);
        float edge = fwidth(d);
        float alpha = 1.0 - smoothstep(0.5 - edge, 0.5, d);
        if (alpha < 0.01) discard;

        vec3 color = vColor * (1.0 + min(vWave, 0.0) * 0.34);
        color = mix(color, vec3(1.0), max(vWave, 0.0) * 0.05);

        gl_FragColor = vec4(color, alpha);
    }
`;

type PointData = {
    geometry: THREE.BufferGeometry;
    height: number;
};

// 이미지를 일정 간격으로 읽어서 점으로 바꾸기
function createPoints(image: HTMLImageElement): PointData | null {
    const { naturalWidth: w, naturalHeight: h } = image;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);

    const scale = IMAGE_WIDTH / w;
    const height = h * scale;
    const positions: number[] = [];
    const colors: number[] = [];
    const sizes: number[] = [];

    // 벌집 모양 격자: 홀수 줄은 반 칸 밀기
    const rowGap = GAP * Math.sqrt(3) / 2;
    const half = Math.max(1, Math.round(GAP / scale / 2));   // 점 하나가 맡는 영역의 절반

    for (let row = 0; row * rowGap < height; row++) {
        const y = (row + 0.5) * rowGap;

        for (let x = row % 2 ? GAP : GAP / 2; x < IMAGE_WIDTH; x += GAP) {
            const cx = Math.round(x / scale);
            const cy = Math.round(y / scale);

            // 영역의 평균색 구하기 (종이 질감 때문에 색이 얼룩지지 않게)
            let r = 0, g = 0, b = 0, count = 0, total = 0;
            for (let iy = Math.max(0, cy - half); iy <= Math.min(h - 1, cy + half); iy++) {
                for (let ix = Math.max(0, cx - half); ix <= Math.min(w - 1, cx + half); ix++) {
                    total++;
                    const i = (iy * w + ix) * 4;
                    // 투명한 곳과 가장자리에 남은 검은 픽셀은 빼기
                    if (data[i + 3] < 200) continue;
                    if (Math.max(data[i], data[i + 1], data[i + 2]) < 120) continue;
                    r += data[i];
                    g += data[i + 1];
                    b += data[i + 2];
                    count++;
                }
            }
            if (count === 0 || count < total * 0.45) continue;
            r /= count;
            g /= count;
            b /= count;

            // 크림색 선(꽃잎 경계)에 가까울수록 점을 작게 → 꽃잎 모양이 드러남
            const cream = THREE.MathUtils.smoothstep(Math.min(r, g, b), 125, 185);

            positions.push(x - IMAGE_WIDTH / 2, height / 2 - y, 0);
            // 점 사이로 배경이 비쳐 옅어 보이므로 원본보다 진하게
            const gray = r * 0.299 + g * 0.587 + b * 0.114;
            for (const c of [r, g, b]) {
                const deep = (gray + (c - gray) * SATURATION) * BRIGHTNESS;
                colors.push(THREE.MathUtils.clamp(deep / 255, 0, 1));
            }
            sizes.push(DOT_SIZE * (1 - cream * 0.55));
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));

    return { geometry, height };
}

function WavePoints({ geometry, height }: PointData) {
    const mouseRef = useRef({ x: 0, y: 0, force: 0 });   // 마우스 위치와 물결 세기
    const materialRef = useRef<THREE.ShaderMaterial>(null);
    const size = useThree((state) => state.size);
    const dpr = useThree((state) => state.viewport.dpr);
    const get = useThree((state) => state.get);

    const uniforms = useMemo(() => ({
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uHeight: { value: height },
        uMouse: { value: new THREE.Vector2() },
        uMouseForce: { value: 0 },
    }), [height]);

    // 좁은 화면에서 CSS가 캔버스를 줄인 비율 (점, 파도, 위치가 모두 같이 줄어듦)
    const scale = size.width / BOX_WIDTH;
    const viewWidth = size.width / scale;
    const viewHeight = size.height / scale;

    // z = 0 에서 1단위 = 1px × scale 이 되도록 카메라 맞추기
    useLayoutEffect(() => {
        const { camera, invalidate } = get();
        if (!(camera instanceof THREE.PerspectiveCamera)) return;
        camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(viewHeight / 2 / CAMERA_Z));
        camera.updateProjectionMatrix();
        invalidate();
    }, [get, viewHeight]);

    // 마우스 위치를 수국 좌표로 바꾸기 (캔버스는 클릭을 막지 않으므로 window에서 받기)
    useEffect(() => {
        const onMove = (e: PointerEvent) => {
            const rect = get().gl.domElement.getBoundingClientRect();
            const mouse = mouseRef.current;
            const ratio = BOX_WIDTH / rect.width;   // 화면 px → 수국 좌표
            mouse.x = (e.clientX - rect.right) * ratio + IMAGE_WIDTH / 2;
            mouse.y = (rect.top - e.clientY) * ratio + height / 2 - OFFSET_TOP;
            mouse.force = 1;
        };
        const onLeave = () => { mouseRef.current.force = 0; };

        window.addEventListener("pointermove", onMove);
        document.documentElement.addEventListener("pointerleave", onLeave);
        return () => {
            window.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener("pointerleave", onLeave);
        };
    }, [get, height]);

    useFrame((_, delta) => {
        const material = materialRef.current;
        if (!material) return;
        // 화면을 벗어났다 돌아와도 파도가 튀지 않게 delta 제한
        material.uniforms.uTime.value += Math.min(delta, 0.05) * WAVE_SPEED;
        material.uniforms.uPixelRatio.value = dpr * scale;

        // 마우스를 부드럽게 따라가고, 멈추면 물결이 천천히 가라앉기
        const dt = Math.min(delta, 0.05);
        const mouse = mouseRef.current;
        const { uMouse, uMouseForce } = material.uniforms;
        uMouse.value.x = THREE.MathUtils.damp(uMouse.value.x, mouse.x, 8, dt);
        uMouse.value.y = THREE.MathUtils.damp(uMouse.value.y, mouse.y, 8, dt);
        uMouseForce.value = THREE.MathUtils.damp(uMouseForce.value, mouse.force, 5, dt);
        mouse.force *= Math.exp(-dt * 0.9);
    });

    return(
        // 원래 이미지처럼 오른쪽 위에 붙이기
        <points
            geometry={geometry}
            position={[(viewWidth - IMAGE_WIDTH) / 2, (viewHeight - height) / 2 + OFFSET_TOP, 0]}
            frustumCulled={false}
        >
            <shaderMaterial
                ref={materialRef}
                uniforms={uniforms}
                vertexShader={vertexShader}
                fragmentShader={fragmentShader}
                transparent
                depthWrite={false}
            />
        </points>
    )
}

// WebGL을 못 쓰는 환경이면 원래 이미지를 그대로 보여 주기
const canUseWebGL = () => {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
};

/* 수국 이미지를 점묘로 그리고 파도처럼 움직이기 */
function HydrangeaPoints({ src, onReady }: Props) {
    const boxRef = useRef<HTMLDivElement>(null);
    const [points, setPoints] = useState<PointData | null>(null);
    const [visible, setVisible] = useState(true);
    const [reduceMotion] = useState(
        () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    // 이미지를 불러와서 점으로 바꾸기
    useEffect(() => {
        if (!canUseWebGL()) return;

        let made: PointData | null = null;
        const image = new Image();
        image.onload = () => {
            made = createPoints(image);
            setPoints(made);
        };
        image.src = src;

        return () => {
            image.onload = null;
            made?.geometry.dispose();
        };
    }, [src]);

    // 인트로가 화면에 없으면 그리기 멈추기
    useEffect(() => {
        const box = boxRef.current;
        if (!box) return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
        observer.observe(box);
        return () => observer.disconnect();
    }, []);

    const moving = visible && !reduceMotion;

    return(
        <div ref={boxRef} className="intro-points" aria-hidden="true">
            {points && (
                <Canvas
                    frameloop={moving ? "always" : "demand"}
                    dpr={[1, 2]}
                    camera={{ position: [0, 0, CAMERA_Z], near: 1, far: CAMERA_Z * 2 }}
                    onCreated={onReady}
                    style={{ pointerEvents: "none" }}
                >
                    <WavePoints {...points} />
                </Canvas>
            )}
        </div>
    )
}

export default HydrangeaPoints
