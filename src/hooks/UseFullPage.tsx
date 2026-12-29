import { useEffect, useRef } from "react";

// 넘길 섹션 순서 (섹션 id)
const SECTION_IDS = ["intro", "about", "projects", "contact"];
// 한 번 넘기는 데 걸리는 최소 시간
const DURATION = 900;
// ★ 휠이 이만큼 조용해야 다음 넘김을 받음 (관성 스크롤 막기)
const QUIET = 200;
// 손가락을 이만큼(px) 밀어야 넘어감
const SWIPE = 50;

export default function useFullPage() {
    const indexRef = useRef(0);
    const lockRef = useRef(false);
    const moveEndRef = useRef(0);      // ★ 이동이 끝나는 시각
    const timerRef = useRef(0);        // ★ 잠금 해제 타이머

    useEffect(() => {
        const sections = SECTION_IDS
            .map((id) => document.getElementById(id))
            .filter((el): el is HTMLElement => el !== null);

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // ★ 잠금 해제 예약: 이동이 끝나고 + 휠이 QUIET만큼 조용해지면 풀기
        const scheduleUnlock = () => {
            window.clearTimeout(timerRef.current);
            const wait = Math.max(moveEndRef.current - Date.now(), QUIET);
            timerRef.current = window.setTimeout(() => {
                lockRef.current = false;
            }, wait);
        };

        // 새로고침하면 브라우저가 보던 위치로 되돌려 놓으므로, 그 위치의 섹션을 현재 섹션으로 맞추기
        const syncToScroll = () => {
            let nearest = 0;
            sections.forEach((section, i) => {
                const distance = Math.abs(section.offsetTop - window.scrollY);
                if (distance < Math.abs(sections[nearest].offsetTop - window.scrollY)) nearest = i;
            });
            indexRef.current = nearest;
            document.body.classList.toggle("show-header", nearest > 0);
        };

        // 직접 이동하거나 창 크기가 바뀌면 더는 필요 없음
        const stopSync = () => window.removeEventListener("scroll", syncToScroll);

        // 섹션 이동
        const goTo = (next: number) => {
            if (next < 0 || next >= sections.length) return;
            stopSync();
            indexRef.current = next;
            lockRef.current = true;
            moveEndRef.current = Date.now() + DURATION;   // ★

            window.scrollTo({
                top: sections[next].offsetTop,
                behavior: reduceMotion ? "auto" : "smooth",
            });

            // 인트로가 아니면 메뉴 보이기
            document.body.classList.toggle("show-header", next > 0);

            scheduleUnlock();   // ★
        };

        // 휠: 한 번 굴리면 한 페이지
        const onWheel = (e: WheelEvent) => {
            e.preventDefault();

            // ★ 잠겨 있는 동안 들어온 휠은 버리고, 해제 시간을 뒤로 미루기
            if (lockRef.current) {
                scheduleUnlock();
                return;
            }

            if (Math.abs(e.deltaY) < 10) return;
            goTo(indexRef.current + (e.deltaY > 0 ? 1 : -1));
        };

        // 키보드: ↑ ↓ PageUp PageDown
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowDown" || e.key === "PageDown") {
                e.preventDefault();
                if (!lockRef.current) goTo(indexRef.current + 1);
            }

            if (e.key === "ArrowUp" || e.key === "PageUp") {
                e.preventDefault();
                if (!lockRef.current) goTo(indexRef.current - 1);
            }
        };

        // 터치: 위아래로 밀면 한 페이지 (두 손가락 확대는 그대로 두기)
        let touchX = 0;
        let touchY = 0;
        let swiping = false;

        const onTouchStart = (e: TouchEvent) => {
            swiping = e.touches.length === 1;
            touchX = e.touches[0].clientX;
            touchY = e.touches[0].clientY;
        };

        const onTouchMove = (e: TouchEvent) => {
            if (e.touches.length > 1) {
                swiping = false;
                return;
            }
            if (e.cancelable) e.preventDefault();
        };

        const onTouchEnd = (e: TouchEvent) => {
            if (!swiping) return;
            swiping = false;
            const moveX = touchX - e.changedTouches[0].clientX;
            const moveY = touchY - e.changedTouches[0].clientY;
            if (Math.abs(moveY) < SWIPE || Math.abs(moveY) < Math.abs(moveX)) return;
            if (!lockRef.current) goTo(indexRef.current + (moveY > 0 ? 1 : -1));
        };

        // 메뉴, ENTER, BACK TO TOP 같은 #링크 클릭
        const onClick = (e: MouseEvent) => {
            const link = (e.target as HTMLElement).closest('a[href^="#"]');
            if (!link) return;
            const id = link.getAttribute("href")?.slice(1) ?? "";
            const next = SECTION_IDS.indexOf(id);
            if (next === -1) return;
            e.preventDefault();
            goTo(next);
        };

        // 창 크기가 바뀌면 현재 섹션에 다시 맞추기
        const onResize = () => {
            stopSync();
            window.scrollTo({ top: sections[indexRef.current].offsetTop });
        };

        syncToScroll();
        window.addEventListener("scroll", syncToScroll);   // 위치가 조금 늦게 돌아오는 경우
        window.addEventListener("wheel", onWheel, { passive: false });
        window.addEventListener("keydown", onKey);
        window.addEventListener("touchstart", onTouchStart, { passive: true });
        window.addEventListener("touchmove", onTouchMove, { passive: false });
        window.addEventListener("touchend", onTouchEnd);
        document.addEventListener("click", onClick);
        window.addEventListener("resize", onResize);

        return () => {
            window.clearTimeout(timerRef.current);   // ★
            stopSync();
            window.removeEventListener("wheel", onWheel);
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("touchstart", onTouchStart);
            window.removeEventListener("touchmove", onTouchMove);
            window.removeEventListener("touchend", onTouchEnd);
            document.removeEventListener("click", onClick);
            window.removeEventListener("resize", onResize);
        };

    }, []);
}