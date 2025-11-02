# MOAS Frontend

React + TypeScript + Vite 기반의 프론트엔드 프로젝트입니다.

## 프로젝트 구조

```
src/
├── api/              # API 관련 설정
├── components/       # 재사용 가능한 컴포넌트
├── config/           # 설정 파일 (Web3Auth 등)
├── hooks/            # Custom Hooks
├── pages/            # 페이지 컴포넌트
├── routes/           # 라우팅 설정
├── store/            # 상태 관리
└── types/            # TypeScript 타입 정의
```

## 예제 및 참고 자료

### Web3Auth Quick Start 예제

프론트엔드 팀원들을 위한 Web3Auth 구현 참고 예제가 `examples/web3auth-quick-start/` 폴더에 있습니다.

이 예제는 Web3Auth 공식 예제를 기반으로 하며, 다음 기능들을 보여줍니다:
- Web3Auth 설정 및 Provider 구성
- 로그인/로그아웃 기능
- 블록체인 트랜잭션 (잔액 조회, 전송, 체인 전환)

자세한 내용은 [`examples/web3auth-quick-start/README.md`](./examples/web3auth-quick-start/README.md)를 참고하세요.

---

## 개발 환경 설정

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
