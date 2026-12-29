import { useEffect, useRef, useState } from "react";

/* 섹션이 화면에 거의 다 들어오면 한 번만 started가 true (등장 애니메이션 시작용) */
export default function useStarted() {
    const sectionRef = useRef<HTMLElement>(null);
    const [started, setStarted] = useState(false);

    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setStarted(true);
            observer.disconnect();
        }, { threshold: 0.7 });
        observer.observe(section);
        return () => observer.disconnect();
    }, []);

    return { sectionRef, started };
}
