// src/lexicon/copy.ts: 사전(dict), 타입, helper 구현

const lexicon = {
  APP_NAME: "Kduck",
  FIRST_MARKET: "카드팩 스토어",
  SECOND_MARKET: "카드 플레이스",
  FIRST_MARKET_DESC: "카드팩을 구매해 랜덤으로 3개의 카드를 획득하는 공간",
  SECOND_MARKET_DESC: "공개된 카드를 감상하고 거래하는 공간",
  SOBORO_DESC: "",
} as const

export type CopyKey = keyof typeof lexicon;
export const copy = lexicon;
export const t = <K extends CopyKey>(k: K) => copy[k];