import { Card, Transaction, Listing, CardNftOwner } from "@/api/card/types";
import { nft } from '@/api/user/types';

export interface CardListingListSectionProps {
  listings: Listing[];
  card: Card;
}

export interface CardNftOwnerListProps {
  card: Card;
  nftOwners: CardNftOwner[];
}

export interface CardDetailInfoSectionProps {
  listings: Listing[];
  card: Card;
  nftOwners: CardNftOwner[];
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