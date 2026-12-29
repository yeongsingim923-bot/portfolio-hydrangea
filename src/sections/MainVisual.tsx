import "../css/sections/MainVisual.css";
import { asset } from "../data/asset";
import useStarted from "../hooks/UseStarted";

function MainVisual() {
    const { sectionRef, started } = useStarted();

    return(
        <section
            id="about"
            ref={sectionRef}
            className={`section main-visual ${started ? "is-started" : ""}`}
        >
            <div className="inner main-visual-inner">

                {/* CODE | 이름 */}
                <div className="mv-row">
                    <h2 className="mv-title mv-code">CODE</h2>
                    <span className="mv-divider"></span>
                    <p className="mv-name">
                        Kim Yeong-shin<br />
                        Web Publisher
                    </p>
                </div>

                {/* ━ WITH CARE */}
                <div className="mv-row mv-row-care">
                    <span className="mv-bar"></span>
                    <p className="mv-title mv-care">WITH CARE</p>
                </div>

                <p className="mv-desc">
                    작은 여백과 한 줄의 코드까지 꼼꼼하게 다듬는 웹퍼블리셔 김영신입니다.<br />
                    디자인 의도가 화면에 그대로 전해지도록 구조부터 단단하게 만듭니다.
                </p>

                {/* 수면 */}
                <div className="mv-water-area">
                    <div className="mv-water"></div>
                    <img
                        className="mv-floating"
                        src={asset("images/sections/Intro/hydrangea-floating.png")}
                        alt=""
                    />
                </div>

                {/* 오른쪽 꽃 */}
                <img
                    className="mv-flowers"
                    src={asset("images/sections/MainVisual/flowers.png")}
                    alt=""
                />
            </div>
        </section>
    )
}

export default MainVisual