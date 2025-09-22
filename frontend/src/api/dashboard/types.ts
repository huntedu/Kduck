// src/api/dashboard/types.ts

export interface OfferListItem {
  offerId: number;
  cardTitle: string;
  imgUrl: string;
  serialNumber: number;
  userName: string;
  price: string;     // BigDecimal → string
  createdAt: string; // ISO
  expiredAt: string; // ISO
}