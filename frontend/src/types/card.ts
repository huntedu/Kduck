import { Card, Transaction, Listing } from "@/api/card/types";

// export interface Card {
//   cardId: number;
//   title: string;
//   description: string;
//   authorName: string;
//   packName: string | null;
//   idolName: string | null;
//   authorId: number;
//   imgUrl: string | null;
//   videoUrl: string | null;
//   createdAt: string; // ISO timestamp
// }

// export interface CardDetailInfoCardProps {
//   title: string;
//   description: string;
//   authorName: string;
//   packName: string;
//   idolName: string;
//   onOffer: () => void;
// }

// export interface CardDetailInfoSectionProps extends CardDetailInfoCardProps {
//   imgUrl: string;
// }

// export interface Listing {
//   listingId: number;
//   sellerId: number;
//   userName: string;
//   profileImageUrl: string;
//   nftSerialNumber: string;
//   price: number;
//   createdAt: string;
// }

export interface CardListingListSectionProps {
  listings: Listing[];
  card: Card;
}

export interface CardTopTransaction {
  buyerId: number;
  profileImageUrl: string;
  userName: string;
  nftSerialNumber: string;
  price: number;
}

export interface CardTopTransactionSectionProps {
  transactions: CardTopTransaction[];
}