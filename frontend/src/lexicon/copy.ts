// src/lexicon/copy.ts: 사전(dict), 타입, helper 구현

const lexicon = {
  APP_NAME: "Kduck",
  FIRST_MARKET: "카드팩 스토어",
  FIRST_MARKET_DESC: "카드팩을 구매해 랜덤으로 3개의 카드를 획득하는 공간입니다",
  FIRST_MARKET_NOTICE: "공개된 카드팩은 즉시 구매 가능합니다\n썸네일 클릭 시 상세페이지로 이동합니다\n상세페이지에서 팩에 포함된 카드를 볼 수 있습니다\n안전한 소보로로 신뢰할 수 있는 거래를 경험하세요",
  SECOND_MARKET: "카드 플레이스",
  SECOND_MARKET_DESC: "공개된 카드를 감상하고 거래하는 공간입니다",
  SECOND_MARKET_NOTICE: "공개된 팩의 카드가 전시됩니다\n카드 클릭 시 상세페이지로 이동합니다\n거래(구매·오퍼)는 상세페이지에서 진행됩니다",
  UPCOMING_SECTION: "공개 예정인 카드팩",
  UPCOMING_SECTION_DESC: "리빌 시각 이후 구매 가능합니다",
  PUBLIC_SECTION: "공개된 카드팩",
  PUBLIC_SECTION_DESC: "공개된 카드팩은 바로 구매 가능하며 품절·기간 종료 시 판매가 종료됩니다",
  SOBORO_DESC: "",
  OFFER_DESC: "오퍼를 관리하는 공간입니다",
  OFFER_NOTICE:"오퍼는 유저 간 자유로운 NFT 거래 방식입니다\n오퍼 수락 시 수수료가 차감되고 자동 정산됩니다\n거래 완료 시 수수료의 일부는 아티스트의 수익으로 귀속됩니다\n안전한 소보로로 신뢰할 수 있는 거래를 경험하세요",
} as const

export type CopyKey = keyof typeof lexicon;
export const copy = lexicon;
export const t = <K extends CopyKey>(k: K) => copy[k];