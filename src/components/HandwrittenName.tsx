import { useEffect, useState } from "react";
import "../css/components/HandwrittenName.css";

const NAME = "Kim Yeong-shin";

/* ===== 여기 숫자만 바꾸면 속도가 달라짐 ===== */
const START_DELAY = 0.3;    // 쓰기 시작하기 전에 기다리는 시간(초)
const SPEED = 2.24;         // 쓰는 속도: 클수록 빠름 (2.24 = 기다리는 시간까지 2.7초)
const SHINE_TIME = 1.2;     // 다 쓴 뒤 빛이 지나가는 시간(초)

type Props = {
    onStart: () => void;    // 이름을 쓰기 시작할 때
};

type Stroke = {
    d: string;       // 펜이 지나가는 길
    time: number;    // 긋는 시간(초)
};

type Letter = {
    char: string;
    x: number;           // 글자가 시작되는 위치
    strokes: Stroke[];   // 획 순서
    shift?: number;      // 앞에 나온 같은 글자의 획을 옮겨 쓸 때 옮기는 거리
};

// 좌표 기준: 글자 크기 100, 글자 밑선이 y = 0 (Instrument Serif Italic에 맞춘 값)
const LETTERS: Letter[] = [
    { char: "K", x: 0, strokes: [
        { d: "M12 -71H34L24 -71L8 -1H-4H19", time: 0.32 },
        { d: "M61 -71H41L52 -71C44 -62 30 -44 17 -36L26 -43L38 -1H26H47", time: 0.38 },
    ] },
    { char: "i", x: 46.7, strokes: [
        { d: "M49 -32C53 -43 58 -50 64 -49C69 -47 65 -34 57 -8C56 3 66 2 73 -19", time: 0.2 },
        { d: "M66 -69L69 -64", time: 0.06 },
    ] },
    { char: "m", x: 75.5, strokes: [
        { d: "M78 -32C82 -43 87 -50 93 -49C98 -46 92 -30 83 0", time: 0.15 },
        { d: "M88 -20C96 -36 106 -50 115 -49C121 -46 114 -30 107 0", time: 0.16 },
        { d: "M112 -20C120 -36 130 -50 139 -49C145 -46 139 -32 132 -8C131 3 140 2 147 -19", time: 0.2 },
    ] },
    { char: "Y", x: 167, strokes: [
        { d: "M175 -71H196L183 -71L192 -36", time: 0.18 },
        { d: "M227 -71H209L219 -71C212 -60 204 -48 193 -36L184 -1H172H198", time: 0.32 },
    ] },
    { char: "e", x: 208.39, strokes: [
        { d: "M217 -20C232 -24 244 -36 241 -47C237 -56 218 -46 213 -20C209 -2 222 6 238 -18", time: 0.24 },
    ] },
    { char: "o", x: 243.19, strokes: [
        { d: "M263 -49C252 -46 246 -28 248 -12C252 8 272 -4 278 -26C284 -44 274 -53 263 -49Z", time: 0.24 },
    ] },
    { char: "n", x: 284.6, strokes: [
        { d: "M288 -32C292 -43 297 -50 303 -49C308 -46 302 -30 294 0", time: 0.15 },
        { d: "M297 -20C306 -36 316 -50 326 -49C332 -46 326 -32 319 -8C317 3 327 2 333 -19", time: 0.2 },
    ] },
    { char: "g", x: 335.3, strokes: [
        { d: "M366 -49C352 -54 341 -36 343 -25C346 -12 366 -20 370 -34C373 -46 368 -50 364 -50", time: 0.22 },
        { d: "M367 -49C369 -56 373 -60 380 -55", time: 0.07 },
        { d: "M347 -20C339 -14 338 -9 348 -5C362 -2 370 2 366 11C360 24 330 24 331 12C332 2 340 -2 350 -5", time: 0.26 },
    ] },
    { char: "-", x: 375.39, strokes: [
        { d: "M384 -28H411", time: 0.1 },
    ] },
    { char: "s", x: 417.99, strokes: [
        { d: "M445 -33C448 -46 444 -50 436 -50C424 -48 425 -36 433 -27C443 -14 440 0 429 -1C420 -1 418 -4 420 -18", time: 0.24 },
    ] },
    { char: "h", x: 448.19, strokes: [
        { d: "M459 -68L470 -71L452 -1", time: 0.18 },
        { d: "M456 -20C465 -36 476 -50 485 -49C492 -46 486 -32 479 -8C477 3 486 2 493 -19", time: 0.2 },
    ] },
    { char: "i", x: 495.8, shift: 449.1, strokes: [
        { d: "M49 -32C53 -43 58 -50 64 -49C69 -47 65 -34 57 -8C56 3 66 2 73 -19", time: 0.2 },
        { d: "M66 -69L69 -64", time: 0.06 },
    ] },
    { char: "n", x: 524.6, shift: 240, strokes: [
        { d: "M288 -32C292 -43 297 -50 303 -49C308 -46 302 -30 294 0", time: 0.15 },
        { d: "M297 -20C306 -36 316 -50 326 -49C332 -46 326 -32 319 -8C317 3 327 2 333 -19", time: 0.2 },
    ] },
];

// 획마다 시작 시각 계산: 앞 획이 끝나면 다음 획
const PEN_UP = 0.03;   // 펜을 떼고 옮기는 시간(초)
let clock = START_DELAY;
const TIMELINE = LETTERS.map((letter) => letter.strokes.map(({ time }) => {
    const step = { delay: clock, duration: time / SPEED };
    clock += (time + PEN_UP) / SPEED;
    return step;
}));
const TOTAL = clock;

/* 이름이 펜으로 쓰는 것처럼 나타나기 (끝나면 보통 글자로 바뀜) */
function HandwrittenName({ onStart }: Props) {
    const [step, setStep] = useState<"wait" | "write" | "shine" | "done">(
        () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "done" : "wait"
    );

    // 글꼴을 다 불러온 뒤에 쓰기 시작 (3초 안에 못 불러오면 그냥 보여 주기)
    useEffect(() => {
        if (step !== "wait") return;
        let alive = true;
        const show = (next: "write" | "done") => { if (alive) setStep(next); };

        const timer = window.setTimeout(() => show("done"), 3000);
        document.fonts.load('italic 100px "Instrument Serif"', NAME)
            .then((fonts) => show(fonts.length > 0 ? "write" : "done"))
            .catch(() => show("done"));

        return () => {
            alive = false;
            window.clearTimeout(timer);
        };
    }, [step]);

    // 쓰기 시작했다고 알리기 (나머지 글자가 맞춰서 나타남)
    useEffect(() => {
        if (step !== "wait") onStart();
    }, [step, onStart]);

    // 다 쓰면 보통 글자로 바꾸고 → 빛이 한 번 지나가면 끝
    useEffect(() => {
        if (step !== "write" && step !== "shine") return;
        const timer = step === "write"
            ? window.setTimeout(() => setStep("shine"), TOTAL * 1000 + 100)
            : window.setTimeout(() => setStep("done"), SHINE_TIME * 1000 + 100);
        return () => window.clearTimeout(timer);
    }, [step]);

    return(
        <span className="handwritten">
            {/* 자리를 잡아 주고 화면 낭독기가 읽는 진짜 글자 */}
            <span className={step === "wait" || step === "write" ? "handwritten-text" : ""}>{NAME}</span>

            {/* 글자 위를 지나가는 빛 */}
            {step === "shine" && (
                <span
                    className="handwritten-shine"
                    style={{ animationDuration: `${SHINE_TIME}s` }}
                    aria-hidden="true"
                >
                    {NAME}
                </span>
            )}

            {step === "write" && (
                <svg className="handwritten-svg" viewBox="0 -84.1 100 100" aria-hidden="true">
                    {LETTERS.map(({ char, x, shift = 0, strokes }, i) => (
                        <g key={x}>
                            <mask id={`name-pen-${i}`} maskUnits="userSpaceOnUse" x="-20" y="-100" width="640" height="140">
                                <g transform={`translate(${shift} 0)`}>
                                    {strokes.map(({ d }, j) => (
                                        <path
                                            key={d}
                                            className="handwritten-pen"
                                            d={d}
                                            pathLength={1}
                                            style={{
                                                animationDelay: `${TIMELINE[i][j].delay}s`,
                                                animationDuration: `${TIMELINE[i][j].duration}s`,
                                            }}
                                        />
                                    ))}
                                </g>
                            </mask>
                            <text x={x} y="0" mask={`url(#name-pen-${i})`}>{char}</text>
                        </g>
                    ))}
                </svg>
            )}
        </span>
    )
}

export default HandwrittenName
