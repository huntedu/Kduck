# Zustand 상세 설명

## 개요
- **Zustand**는 독일어로 '상태'라는 뜻으로, React 환경에서 사용하는 **경량 상태 관리 라이브러리**
- Redux, Context API 등과 비교해 **간결함, 빠름, 확장성**을 특징으로 하며, 별도의 Provider 없이 중앙 스토어에서 상태를 관리

---

## 주요 특징
- **간단한 API**: `create` 함수로 손쉽게 전역 스토어 생성 가능
- **Provider 불필요**: 앱 전체 어디서나 스토어를 바로 사용할 수 있음
- **불필요한 리렌더링 최소화**: selector 함수 전달로 필요한 상태만 구독 가능, 성능 최적화에 강점
- **미들웨어 지원**: persist(상태 저장), devtools(개발자 도구), immer(불변성 관리) 등 플러그인으로 기능 확장
- **비동기 액션/파생 상태**도 구현 가능 - API 통신, derived state 등 쉽게 적용
- **타 라이브러리 의존도 낮음**: 리액트와 느슨하게 결합되어 적용 유연성 높음

---

## 기본 사용 방법 예시
```
import create from 'zustand';
interface Store {
count: number;
increase: () => void;
}
const useStore = create<Store>((set) => ({
count: 0,
increase: () => set((state) => ({ count: state.count + 1 }))
}));
```

- 컴포넌트에서 사용:
```
const count = useStore((state) => state.count);
const increase = useStore((state) => state.increase);
```

- 미들웨어 적용:
```
import { persist } from 'zustand/middleware';
const useStore = create(
persist(
(set) => ({
count: 0,
increase: () => set((state) => ({ count: state.count + 1 }))
}),
{ name: 'counter-storage' }
)
);
```

- 비동기 액션 적용:
```
const useStore = create((set) => ({
data: null,
fetchData: async (url) => {
const response = await fetch(url);
const data = await response.json();
set({ data });
}
}));
```

---

## 장점
- 설계·사용법 매우 직관적, 러닝커브 낮음
- 최소 보일러플레이트, 코드량 적음
- Provider hell·불필요 리렌더링 없음
- 미들웨어로 기능 유연하게 확장
- 대규모 프로젝트뿐 아니라 소규모·사이드 프로젝트에도 적합

## 단점
- 커스텀 미들웨어·고급 패턴은 직접 구현 필요
- 상태 트리 구조가 복잡해지면 관리가 어려울 수 있음(명확한 분리 필요)
- Redux DevTools 등과의 호환성은 일부 제한
- 실시간 협업/백엔드와의 복잡한 동기화는 추가 작업 필요
