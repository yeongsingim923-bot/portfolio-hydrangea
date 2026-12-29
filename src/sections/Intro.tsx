import { lazy, Suspense, useCallback, useState } from "react";
import "../css/sections/Intro.css";
import HandwrittenName from "../components/HandwrittenName";
import { asset } from "../data/asset";

// three.js가 커서 따로 불러오기 (그동안은 원래 이미지가 보임)
const HydrangeaPoints = lazy(() => import("../components/HydrangeaPoints"));

const HYDRANGEA = asset("images/sections/Intro/hydrangea.png");

function Intro() {
    const [ready, setReady] = useState(false);   // 점묘 수국이 준비됐는지
    const [started, setStarted] = useState(false);   // 이름을 쓰기 시작했는지
    const handleStart = useCallback(() => setStarted(true), []);

    return(
        <section id="intro" className={`section intro ${started ? "is-started" : ""}`}>
            <div className="inner intro-inner">
                <p className="intro-label">PORTFOLIO</p>

                <div className="intro-title-box">
                    <h2 className="intro-title"><HandwrittenName onStart={handleStart} /></h2>
                    <p className="intro-sub">김영신의 포트폴리오</p>
                </div>

                {/* 수면 */}
                <div className="intro-water-area">
                    <div className="intro-water"></div>
                    <img
                        className="intro-floating"
                        src={asset("images/sections/Intro/hydrangea-floating.png")}
                        alt=""
                    />
                </div>

                <p className="intro-since">SINCE 2026</p>

                <a href="#about" className="intro-enter">ENTER ↓</a>
            </div>

            {/* 수국: 점묘가 준비되면 이미지는 숨기기 */}
            <img
                className={`intro-hydrangea ${ready ? "is-hidden" : ""}`}
                src={HYDRANGEA}
                alt=""
            />
            <Suspense fallback={null}>
                <HydrangeaPoints src={HYDRANGEA} onReady={() => setReady(true)} />
            </Suspense>
        </section>
    )
}

export default Intro