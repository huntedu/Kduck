// src/store/purchase.ts
'use client';
import { create } from 'zustand';
import type { Pack } from '@/types/packMarket';
import { useAuthStore } from '@/store/auth';
import { openPack } from '@/api/pack';
import type { PackOpenResponse } from '@/api/pack/types';


type Status = 'idle' | 'confirm' | 'processing';

type S = {
  open: boolean;                 // 구매 모달 오픈 여부
  pack?: Pack;                   // 현재 구매 대상 팩
  qty: number;                   // 구매 수량
  status: Status;                // 플로우 상태
  packOpen: boolean;             // 구매 후 오픈 오버레이 표시 플래그
  lastResult?: PackOpenResponse; // 최근 구매 결과(오버레이 렌더 소스)
  lastIdemKey?: string;          // 멱등키(네트워크 오류 재시도 시 재사용)
};

type A = {
  openWith: (p: Pack) => void;   // 팩 지정 후 모달 열기
  close: () => void;             // 모달 닫기
  inc: (max?: number) => void;   // 수량 +
  dec: () => void;               // 수량 -
  askConfirm: () => void;        // 확인 다이얼로그 오픈(인증 가드 포함)
  buy: () => Promise<void>;      // 실제 구매 실행
  openPackOpen: () => void;      // 오버레이 강제 열기
  closePackOpen: () => void;     // 오버레이 닫기
};

export const usePurchase = create<S & A>((set, get) => ({
  open: false,
  pack: undefined,
  qty: 1,
  status: 'idle',
  packOpen: false,
  lastResult: undefined,
  lastIdemKey: undefined,

  // 모달 오픈 시 초기화(이전 결과/멱등키 제거)
  openWith: (p) =>
    set({
      open: true,
      pack: p,
      qty: 1,
      status: 'idle',
      lastResult: undefined,
      lastIdemKey: undefined,
    }),

  // 처리중에는 닫기 차단(이탈 방지)
  close: () =>
    set((s) =>
      s.status === 'processing'
        ? s
        : { open: false, pack: undefined, qty: 1, status: 'idle' }
    ),

  // 수량 증감(상한은 추후 per_wallet_limit 연동)
  inc: (max) => set((s) => ({ qty: Math.min(max ?? 99, s.qty + 1) })),
  dec: () => set((s) => ({ qty: Math.max(1, s.qty - 1) })),

  // 이중 가드 1: 확인 다이얼로그 진입 전 인증 확인
  askConfirm: () => {
    const authed = !!useAuthStore.getState().user;
    if (!authed) {
      window.alert('로그인이 필요합니다');
      return;
    }
    set({ status: 'confirm' });
  },

  openPackOpen: () => set({ packOpen: true }),
  closePackOpen: () => set({ packOpen: false }),

  // 구매 실행
  buy: async () => {
    const { status, pack, qty, lastIdemKey } = get();
    if (status === 'processing') throw new Error('처리 중입니다'); // 더블클릭 방지
    if (!pack) throw new Error('선택된 팩이 없습니다');

    // 이중 가드 2: 실행 시점 재확인
    const user = useAuthStore.getState().user;
    if (!user) {
      set({ status: 'idle' });
      throw new Error('로그인이 필요합니다');   // ← alert 대신 throw
    }

    // 멱등키 준비(재시도 시 재사용)
    const idem = lastIdemKey ?? crypto.randomUUID();

    // 단일 set으로 상태+멱등키 동시 설정(중복 set 제거)
    set({ status: 'processing', lastIdemKey: idem });

    try {
      // API 호출: /api/pack/{packId}/open?userId=
      const res = await openPack({
        packId: pack.packId,
        userId: user.userId,
        quantity: qty,
        idempotencyKey: idem, // 서버 스펙 철자 그대로
      });

      // 성공: 모달 닫고 오버레이 오픈, 결과 저장
      set({
        open: false,
        pack: undefined,
        qty: 1,
        status: 'idle',
        packOpen: true,
        lastResult: res,
        lastIdemKey: undefined, // 성공 시 멱등키 폐기
      });
    } catch (e: any) {
      // 실패: 상태 복귀. 멱등키는 유지 → 사용자가 재시도하면 동일 키로 호출
      set({ status: 'idle' });

      // 단순 메시지 매핑(필요 시 UI 컴포넌트로 대체)
      const code = e?.response?.status;
      const msg =
        e?.response?.data?.message ||
        (code === 409 && '중복 요청이 감지되었습니다. 잠시 후 다시 확인하세요.') ||
        (code === 410 && '판매가 종료되었거나 팩을 열 수 없습니다.') ||
        (code === 422 && '재고 부족 또는 구매 한도 초과입니다.') ||
        (code === 429 && '요청이 많습니다. 잠시 후 다시 시도하세요.') ||
        (code === 401 || code === 403 ? '세션이 만료되었습니다. 다시 로그인하세요.' : null) ||
        e?.message ||
        '구매에 실패했습니다';

      type PurchaseError = Error & { code?: number };
      const err: PurchaseError = new Error(msg);
      err.code = code;
      throw err;                 // ← 여기서 던져 호출부에서 toast 처리      
      // 필요 시: 409 수신 시 lastIdemKey를 제거해 재시도 키를 새로 생성하도록 할 수도 있음.
      // if (code === 409) set({ lastIdemKey: undefined });
    }
  },
}));