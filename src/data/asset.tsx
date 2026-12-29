// public 폴더 파일의 주소: 사이트를 하위 폴더에 올려도 찾을 수 있게 앞에 기준 경로 붙이기
export const asset = (path: string) => import.meta.env.BASE_URL + path;
