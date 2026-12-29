import "../css/components/Pager.css";

type Props = {
    page: number;                     // 지금 페이지 (0부터)
    total: number;                    // 전체 페이지 수
    onChange: (next: number) => void; // 페이지를 바꿀 때
};

const pad = (n: number) => String(n).padStart(2, "0");

/* 페이지 넘기는 버튼 */
function Pager({ page, total, onChange }: Props) {

    return(
        <div className="pager">
            <button
                type="button"
                className="pager-btn"
                onClick={() => onChange(page - 1)}
                disabled={page === 0}
                aria-label="이전 페이지"
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <polyline points="15 5 8 12 15 19" />
                </svg>
            </button>

            <span className="pager-num">
                <span key={page} className="pager-current">{pad(page + 1)}</span>
                {" / "}{pad(total)}
            </span>

            <button
                type="button"
                className="pager-btn"
                onClick={() => onChange(page + 1)}
                disabled={page === total - 1}
                aria-label="다음 페이지"
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <polyline points="9 5 16 12 9 19" />
                </svg>
            </button>
        </div>
    )
}

export default Pager