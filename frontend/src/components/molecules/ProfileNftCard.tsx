//src/components/molecules/ProfileNftCard.tsx
"use client";
import { useState } from "react";
import type { nft } from "@/api/user/types";
import OfferButton from "@/components/atoms/OfferButton";
import SellingButton from "@/components/atoms/SellingButton";
import { WishToggleButton } from '@/components/atoms/WishToggleButton';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from '@/components/ui/card';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getListingById } from '@/api/listing';
import { getCardById } from '@/api/card';
import { useCardPurchase } from '@/store/cardPurchase';

type Props = {
  nft: nft;
  showWishlistActions?: boolean;   // 위시 컨텍스트(하트/구매)
  showOfferButton?: boolean;       // 오퍼 버튼 노출 제어 (기본 false)
  showSelligButton?: boolean;      // 판매중 버튼 노출 제어 (기본 false)
  onView?: (n: nft) => void;
  onOffer?: (n: nft) => void;
  onBuy?: (n: nft) => void;
  onToggleWishlist?: (n: nft) => void;
  wished?: boolean;
};

export function ProfileNftCard({
  nft,
  showWishlistActions = false,
  showOfferButton = false,
  showSelligButton = false,
  onView,
  onOffer,
  onBuy,
  onToggleWishlist,
  wished = false,
}: Props) {
  const reduce = useReducedMotion();
  const title = nft.title || "Untitled NFT";
  const artist = nft.artistName || "-";
  const provider = nft.provider || "-";
  const seiralNum = nft.seiralNum || 0;
  const imageUrl = nft.nftImageUrl;
  const nftVideoUrl = nft.nftVideoUrl;
  const detailHref = `/card/detail/${nft.cardId}`;

  const [isHovered, setIsHovered] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(true);

  const openWithListing = useCardPurchase(s => s.openWithListing);

  const handleBuyClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!nft.listingId) {
      alert('구매 가능한 리스팅 정보가 없습니다.');
      return;
    }
    try {
      const [listing, card] = await Promise.all([
        getListingById(nft.listingId),
        getCardById(nft.cardId),
      ]);
      // console.log('listing:', listing);
      // console.log('card:', card);

      openWithListing(listing, card.card);
    } catch (error) {
      alert('판매 리스팅 정보를 불러오지 못했습니다.');
      // console.error(error);
    }
  };
  // console.log(nft);

  return (
    <motion.div
      className="will-change-transform"
      whileHover={reduce ? {} : { y: -2, scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
      data-nft-id={nft.nftId}
      data-nft-title={title}
    >
      <Card className="overflow-hidden p-0 rounded-xl card-holo-outline backdrop-blur-md shadow-sm hover:shadow-lg gap-2">
        {/* 이미지 영역 (상세 링크) */}
        <Link href={detailHref} className="group block" aria-label={`${title} 상세로 이동`}>
          <div
            className="relative w-full aspect-[2/3] overflow-hidden rounded-t-[inherit] bg-gray-100"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {isHovered && nftVideoUrl && !videoError ? (
              <>
                {isVideoLoading && (
                  <Image
                    src={imageUrl}
                    alt={`${title} – ${artist}`}
                    fill
                    className="object-cover absolute inset-0"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                  />
                )}
                <video
                  src={nftVideoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover z-10"
                  onError={() => {
                    setVideoError(true);
                    setIsVideoLoading(false);
                  }}
                  onCanPlay={() => setIsVideoLoading(false)}
                />
                {showWishlistActions && (
                  <div className="absolute top-2 right-2 z-50 pointer-events-auto">
                    <WishToggleButton
                      cardId={nft.cardId}
                      size="sm"
                      variant="icon-overlay"
                    />
                  </div>
                )}
              </>
            ) : (
              <>
                <Image
                  src={imageUrl}
                  alt={`${title} – ${artist}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  loading="lazy"
                />
                {showWishlistActions && (
                  <div className="absolute top-2 right-2 z-50 pointer-events-auto">
                    <WishToggleButton
                      cardId={nft.cardId}
                      size="sm"
                      variant="icon-overlay"
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </Link>

        {/* 본문 */}
        <CardContent className="px-5 pb-5 pt-4 space-y-3">
          <div className="text-base font-semibold leading-tight line-clamp-1" title={title}>
            {title}
          </div>
          <div className="grid grid-cols-1 gap-1.5 text-xs">
            <p className="text-xs ">아티스트: {artist}</p>
            <p className="text-xs">발행 엔터사: {provider}</p>
            {!showWishlistActions && (
              <p className="text-xs">시리얼 넘버: #{seiralNum}</p>
            )}
          </div>

          {/* 액션: 디자인은 NFTCard와 통일 (하단 풀폭 버튼) */}
          <div className="space-y-2 pt-1 relative z-20 pointer-events-auto">
            {/* 보조 액션: 위시 컨텍스트면 구매, 판매 버튼이면 판매, 아니면 오퍼(옵션) */}
            {showWishlistActions ? (
              <Button
                type="button"
                onClick={(e) => { e.stopPropagation(); /* 라우터 푸시로 대체해도 OK */ }}
                asChild
                className="w-full rounded-full bg-transparent border-gradient text-muted-foreground hover:bg-transparent"
                data-gb-hover
              >
                <Link href={detailHref}>  {/* 이 Link는 asChild로만 쓰이므로 OK */}
                  <Eye className="h-4 w-4 mr-1" />
                  상세보기
                </Link> 
              </Button>
            ) : showSelligButton ? (
              <SellingButton nftId={nft.nftId} initialStatus={nft.status} />
            ) : (
              showOfferButton && (
                nft.status === 'SALE' ? (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onOffer?.(nft); }}
                      className="w-1/2 rounded-full btn-holo-fill"
                      aria-label="오퍼 보내기"
                    >
                      오퍼
                    </Button>
                    <Button
                      type="button"
                      onClick={handleBuyClick}
                      className="w-1/2 rounded-full btn-accent-fill"
                      aria-label="구매하기"
                    >
                      구매하기
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onOffer?.(nft); }}
                    className="w-full rounded-full btn-holo-fill"
                    aria-label="오퍼 보내기"
                  >
                    오퍼
                  </Button>
                )
              )
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
