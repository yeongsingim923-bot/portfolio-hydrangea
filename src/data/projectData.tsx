import { asset } from "./asset";

// 프로젝트 하나의 모양
export type Project = {
    id: number;
    name: string;       // 프로젝트 이름
    kind: string;       // 구분 (어떤 사이트인지)
    role: string;       // 담당
    stack: string;      // 사용 기술
    desc: string;       // 한두 줄 설명
    preview: string;    // 미리보기 이미지
    full: string;       // 전체 시안 이미지
    site: string;       // 사이트 주소
    github: string;     // 깃허브 주소
};

const IMG = asset("images/sections/projects");

export const projectData: Project[] = [
    {
        id: 1,
        name: "편한속내과",
        kind: "병원 홈페이지",
        role: "디자인 · 퍼블리싱",
        stack: "React · TypeScript · Vite",
        desc: "내시경 진료에 집중한 내과 병원 홈페이지입니다.\n메인 화면과 메뉴가 열린 서브 화면을 만들었습니다.",
        preview: `${IMG}/hospital-preview.png`,
        full: `${IMG}/hospital-full.jpg`,
        site: "https://yuyi24.mycafe24.com/hospital/",
        github: "https://github.com/yeongsingim923-bot/hospital",
    },

    {
        id: 2,
        name: "KANU",
        kind: "기업 홈페이지 · 팀 프로젝트",
        role: "공통 컴포넌트 · 메인 · 브랜드 소개",
        stack: "React · TypeScript · React Router",
        desc: "카누 공식 홈페이지를 리디자인한 팀 프로젝트입니다.\n공통 컴포넌트와 메인, 브랜드 소개 페이지를 맡았습니다.",
        preview: `${IMG}/kanu-preview.png`,
        full: `${IMG}/kanu-full.jpg`,
        site: "https://yuyi24.mycafe24.com/KANU/",
        github: "https://github.com/yeongsingim923-bot/KANU",
    },

    {
        id: 3,
        name: "갓빵",
        kind: "베이커리 사이트",
        role: "기획 · 디자인 · 퍼블리싱",
        stack: "React · TypeScript · Vite",
        desc: "오븐 문이 열리는 메인 비주얼로 시작하는 동네 빵집 사이트입니다.\n빵을 소개하는 데 집중했습니다.",
        preview: `${IMG}/gatbbang-preview.jpg`,
        full: `${IMG}/gatbbang-full.jpg`,
        site: "https://yuyi24.mycafe24.com/bread/",
        github: "https://github.com/yeongsingim923-bot/bread",
    },

    {
        id: 4,
        name: "한끼지도",
        kind: "맛집 정보 플랫폼 · 기업 협업",
        role: "기획 · 디자인 · 퍼블리싱",
        stack: "React · 반응형",
        desc: "동네 맛집 정보를 쉽게 찾을 수 있도록 정리한 플랫폼입니다.\n기획부터 디자인, 퍼블리싱까지 맡았습니다.",
        preview: `${IMG}/hankki-preview.jpg`,
        full: `${IMG}/hankki-full.jpg`,
        site: "https://ds5ypp2.mycafe24.com/hankki-jido/",
        github: "https://github.com/yeongsingim923-bot/hankki-jido",
    },
];