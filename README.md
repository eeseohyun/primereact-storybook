# PrimeReact DataTable Storybook

PrimeReact v11 DataTable과 Aura 테마를 사용한 예제 카탈로그입니다.

## 실행

Node.js 20 이상에서 실행합니다.

```sh
npm ci
npm run storybook
```

기본 주소는 http://localhost:6006 입니다.

## 코드 Playground

Canvas의 **코드 편집**에서 `Story.tsx`와 `theme.ts`를 수정하고 **코드 실행**을 누르면 격리된 미리보기에서 결과를 볼 수 있습니다. **브라우저에 저장**으로 같은 브라우저에서 저장본을 다시 열고, **원본 복원**으로 기본 예제로 돌아갈 수 있습니다. 복원본을 유지하려면 다시 저장하세요.

편집기는 예제의 React, PrimeReact DataTable, Aura 테마 import를 지원합니다.

## 예제

기본 표, 밀도 및 테두리, 정렬과 검색, 페이지네이션, 다중 선택, 고정 열과 스크롤, 열 크기 조정, 셀 편집, 재고 관리용 다중 헤더와 행 추가·삭제를 제공합니다.

## 정적 빌드

```sh
npm run typecheck
npm run build-storybook
```

정적 출력은 `storybook-static/`입니다. Vercel 빌드 설정은 `vercel.json`에 있습니다.

라이선스 키가 필요한 환경에서는 `.env.example`을 참고해 `VITE_PRIMEUI_LICENSE`를 설정할 수 있습니다. 이 값은 Vite의 클라이언트 번들에 포함되므로 배포 범위에 맞는 키를 사용하세요. [PrimeUI 라이선스](https://primeui.dev/licenses)
