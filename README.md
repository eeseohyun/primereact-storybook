# PrimeReact DataTable Storybook

PrimeReact v11 DataTable과 Aura 테마를 사용한 예제 카탈로그입니다.

[배포된 Storybook 열기](https://primereact-storybook-three.vercel.app/)

## 실행

Node.js 20 이상에서 실행합니다.

```sh
npm ci
npm run storybook
```

기본 주소는 http://localhost:6006 입니다.

## Storybook 패널

DataTable 스토리의 Canvas 하단에서 네 패널을 사용할 수 있습니다.

- **Controls** · 크기, 줄무늬, 테두리와 스토리에 제공된 동작 옵션을 바꿉니다.
- **Actions** · 검색, 정렬, 페이지 이동, 선택, 열 크기 조정, 셀 저장, 행 추가·삭제 이벤트의 인자를 확인합니다.
- **Interactions** · Sorting Filtering, Pagination, Cell Editing, Grouped Inventory 스토리에서 자동 사용자 흐름을 확인하고 재실행합니다.
- **Accessibility** · 렌더링된 표의 axe 검사 결과를 확인합니다. 자동으로 판단할 수 없는 항목은 Incomplete에 표시됩니다.

## 예제

기본 표, 밀도 및 테두리, 정렬과 검색, 페이지네이션, 다중 선택, 고정 열과 스크롤, 열 크기 조정, 셀 편집, 재고 관리용 다중 헤더와 행 추가·삭제를 제공합니다.

## 정적 빌드

```sh
npm run typecheck
npm run build-storybook
```

정적 출력은 `storybook-static/`입니다. Vercel 빌드 설정은 `vercel.json`에 있습니다.

라이선스 키가 필요한 환경에서는 `.env.example`을 참고해 `VITE_PRIMEUI_LICENSE`를 설정할 수 있습니다. 이 값은 Vite의 클라이언트 번들에 포함되므로 배포 범위에 맞는 키를 사용하세요. [PrimeUI 라이선스](https://primeui.dev/licenses)
