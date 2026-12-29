import { useState } from "react";
import "../css/sections/Projects.css";
import { projectData } from "../data/projectData";
import Pager from "../components/Pager";
import { asset } from "../data/asset";
import useStarted from "../hooks/UseStarted";

// 한 페이지에 보여 줄 프로젝트 수
const PER_PAGE = 4;

const pad = (n: number) => String(n).padStart(2, "0");

function Projects() {
    const { sectionRef, started } = useStarted();
    const [page, setPage] = useState(0);
    const [openId, setOpenId] = useState<number | null>(null);       // 펼쳐진 프로젝트
    const [previewId, setPreviewId] = useState(projectData[0]?.id);  // 미리보기에 보일 프로젝트

    const totalPage = Math.ceil(projectData.length / PER_PAGE);
    const current = projectData.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
    const preview = projectData.find((p) => p.id === previewId) ?? projectData[0];

    const [dir, setDir] = useState<"next" | "prev">("next");  // 넘기는 방향
    const [leaving, setLeaving] = useState(false);            // 지금 목록이 빠지는 중인지

    // 펼치기
    const open = (id: number) => {
        setOpenId(id);
        setPreviewId(id);
    };

    // 페이지 바꾸기
    // 페이지 바꾸기: 지금 목록을 먼저 빼고 → 새 목록 들여오기
    const changePage = (next: number) => {
        if (leaving) return;                          // 넘기는 중에 또 누르면 무시
        setOpenId(null);
        setDir(next > page ? "next" : "prev");
        setLeaving(true);

        window.setTimeout(() => {
            setPage(next);
            setLeaving(false);
        }, 250);                                      // 빠지는 시간과 같게
    };

    return(
        <section
            id="projects"
            ref={sectionRef}
            className={`section projects ${started ? "is-started" : ""}`}
        >

            {/* 위쪽: 제목 + 설명 + 꽃 */}
            <div className="inner projects-top">
                <div className="projects-title-box">
                    <h2 className="projects-title">SELECTED<br />WORK</h2>
                    <span className="projects-bar"></span>
                </div>

                <p className="projects-desc">
                    교육 과정과 팀·기업 협업에서<br />
                    기획부터 퍼블리싱까지 맡은 작업들입니다.
                </p>

                <img
                    className="projects-flowers"
                    src={asset("images/sections/projects/flowers.png")}
                    alt=""
                />
            </div>

            {/* 아래쪽: 블루 영역 */}
            <div className="projects-list-area">
                <div className="inner projects-list-inner">

                    {/* 목록 + 미리보기 (마우스를 올리면 미리보기가 열림) */}
                    <div
                        className={`projects-body ${openId !== null ? "is-active" : ""}`}
                        onMouseLeave={() => setOpenId(null)}
                        onBlur={(e) => {
                            // 키보드로 목록 밖으로 나가면 닫기
                            if (!e.currentTarget.contains(e.relatedTarget)) setOpenId(null);
                        }}
                    >
                        {/* 목록 */}
                        <div className="projects-list-col">
                            <div className="projects-list-head">
                                <span>PROJECTS</span>
                                <span className="projects-hint-hover">HOVER TO OPEN</span>
                                <span className="projects-hint-tap">TAP TO OPEN</span>
                            </div>

                            <ul
                                key={page}
                                className={`projects-list is-${dir} ${leaving ? "is-leaving" : ""}`}
                            >
                                {current.map((p, i) => {
                                    const isOpen = openId === p.id;

                                    return(
                                        <li
                                            key={p.id}
                                            className={`projects-item ${isOpen ? "is-open" : ""}`}
                                            style={{ animationDelay: `${i * 0.06}s` }}
                                            onMouseEnter={() => open(p.id)}
                                        >
                                            <button
                                                type="button"
                                                className="projects-item-head"
                                                onClick={() => open(p.id)}
                                                onFocus={() => open(p.id)}
                                                aria-expanded={isOpen}
                                                aria-controls={`project-${p.id}`}
                                            >
                                                <span className="projects-item-num">{pad(p.id)}</span>
                                                <span className="projects-item-name">
                                                    {p.name}
                                                    <span className="projects-item-kind">{p.kind}</span>
                                                </span>
                                                <span className="projects-item-sign" aria-hidden="true">
                                                    {isOpen ? "−" : "+"}
                                                </span>
                                            </button>

                                            {/* 펼쳐지는 부분 */}
                                            <div className="projects-item-body" id={`project-${p.id}`} inert={!isOpen}>
                                                <div className="projects-item-clip">
                                                    <div className="projects-item-detail">
                                                        <div className="projects-item-text">
                                                            <p className="projects-item-desc">{p.desc}</p>
                                                            <dl className="projects-item-info">
                                                                <div>
                                                                    <dt>담당</dt>
                                                                    <dd>{p.role}</dd>
                                                                </div>
                                                                <div>
                                                                    <dt>기술</dt>
                                                                    <dd>{p.stack}</dd>
                                                                </div>
                                                            </dl>
                                                        </div>

                                                        <div className="projects-item-btns">
                                                            <a
                                                                className="projects-btn projects-btn-full"
                                                                href={p.full}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                            >
                                                                전체 시안보기 <span aria-hidden="true">→</span>
                                                            </a>

                                                            <div className="projects-btn-row">
                                                                {p.site ? (
                                                                    <a className="projects-btn" href={p.site} target="_blank" rel="noreferrer">사이트</a>
                                                                ) : (
                                                                    <span className="projects-btn is-disabled" aria-disabled="true">사이트</span>
                                                                )}

                                                                {p.github ? (
                                                                    <a className="projects-btn" href={p.github} target="_blank" rel="noreferrer">GitHub</a>
                                                                ) : (
                                                                    <span className="projects-btn is-disabled" aria-disabled="true">GitHub</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>

                        {/* 미리보기 */}
                        <div className="projects-preview" aria-hidden={openId === null}>
                            <div className="projects-preview-inner">
                                <div className="projects-preview-box">
                                    {current.map((p) => (
                                        <img
                                            key={p.id}
                                            className={`projects-preview-img ${p.id === previewId ? "is-show" : ""}`}
                                            src={p.preview}
                                            alt={`${p.name} 메인 화면`}
                                        />
                                    ))}
                                </div>

                                <div className="projects-preview-caption">
                                    <p className="projects-preview-title">
                                        Now viewing — <strong>{preview.name}</strong>
                                    </p>
                                    <span className="projects-preview-count">
                                        {pad(preview.id)} / {pad(projectData.length)}
                                    </span>
                                </div>

                                <p className="projects-preview-desc">{preview.desc}</p>
                            </div>
                        </div>
                    </div>

                    {/* 프로젝트가 4개보다 많을 때만 */}
                    {totalPage > 1 && (
                        <Pager page={page} total={totalPage} onChange={changePage} />
                    )}
                </div>
            </div>
        </section>
    )
}

export default Projects