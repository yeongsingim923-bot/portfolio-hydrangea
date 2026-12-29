import { asset } from "./asset";

// 연락처 한 줄의 모양
export type Contact = {
    label: string;                          // 왼쪽 작은 글자
    text: string;                           // 가운데 큰 글자
    href: string;                           // 연결할 주소 (비어 있으면 눌리지 않음)
    icon: "down" | "upRight" | "right";     // 오른쪽 화살표 방향
    fileName?: string;                      // 다운로드될 때 파일 이름 (다운로드 줄만)
};

export const contactData: Contact[] = [
    {
        label: "RESUME",
        text: "이력서 PDF 다운로드",
        href: asset("resume.pdf"),
        fileName: "김영신_이력서.pdf",
        icon: "down",
    },
    {
        label: "GITHUB",
        text: "github.com/yeongsingim923-bot",
        href: "https://github.com/yeongsingim923-bot",
        icon: "upRight",
    },
    {
        label: "EMAIL",
        text: "yeongsingim923@gmail.com",
        href: "mailto:yeongsingim923@gmail.com",
        icon: "right",
    },
];
