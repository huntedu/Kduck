//src/components/molecules/ProfileNftCard.tsx
"use client";
import type { nft } from "@/api/user/types";
import { isListed, isSellable } from "@/lib/listing";
import { useSellDialog } from "@/store/sellDialog";
import { WishToggleButton } from '@/components/atoms/WishToggleButton';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from '@/components/ui/card';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";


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
  showOfferButton = false,    // 타인 프로필에서 true
  showSelligButton = false,   // 내 프로필에서 true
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
  const serial = Number(nft.serialNum ?? 0);
  const imageUrl = nft.nftImageUrl;
  const detailHref = `/card/detail/${nft.cardId}`;

  const listing = nft.listing;
  const listed = isListed(listing);
  const sellable = isSellable(listing);
  const { openDialog } = useSellDialog();

  return (
    <motion.div
      className="will-change-transform"
      whileHover={reduce ? {} : { y: -2, scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
      data-nft-id={nft.nftId}
      data-nft-title={title}
    >
      <Card className="overflow-hidden p-0 rounded-xl card-holo-outline backdrop-blur-md shadow-sm hover:shadow-lg">
        {/* 이미지 영역 (상세 링크) */}
        <Link href={detailHref} className="group block" aria-label={`${title} 상세로 이동`}>
          <div className="relative w-full aspect-[2/3] overflow-hidden rounded-t-[inherit] bg-gray-100">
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
          </div>
        </Link>

        {/* 본문 */}
        <CardContent className="px-5 pb-5 pt-4 space-y-3">
          <div className="text-xs leading-tight text-muted-foreground">{provider}</div>
          <div className="text-base font-semibold leading-tight line-clamp-1" title={title}>
            {title}
          </div>
          <div className="grid grid-cols-1 gap-1.5 text-xs text-gray-700">
            <p className="text-xs text-gray-600">아티스트명: {artist}</p>
            <p className="text-xs text-gray-600">발행회사: {provider}</p>
            <p className="text-xs text-gray-600">일련번호: {serial}</p>
          </div>

          {/* 액션: 디자인은 NFTCard와 통일 (하단 풀폭 버튼) */}
          <div className="space-y-2 pt-1 relative z-20 pointer-events-auto">
            {/* 상세보기: onView 없으면 Link fallback */}
            {onView ? (
              <Button
                onClick={() => onView(nft)}
                className="w-full rounded-full bg-transparent border-gradient text-muted-foreground hover:bg-transparent"
                data-gb-hover
              >
                <Eye className="h-4 w-4 mr-1" />
                상세보기
              </Button>
            ) : (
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
            )}

            {/* 소유자 뷰: 판매 관련 버튼만 노출 */}
            {showSelligButton && (
              listed ? (
                <Button
                  type="button"
                  className="w-full rounded-full bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                  disabled
                  data-sell-action="listed"
                  aria-label="판매 중"
                >
                  판매 중
                </Button>
              ) : (
                <Button
                  type="button"
                  className="w-full rounded-full btn-holo-fill text-white disabled:opacity-60"
                  disabled={!sellable}   // SOLD면 재등록 불가
                  onClick={()=>{
                    openDialog({
                      nftId: nft.nftId,
                      preview: {
                        title,
                        serial: serial,
                        imageUrl: imageUrl ?? '/placeholder.png',
                      }
                    });
                  }}
                  data-sell-action="register"
                  aria-label="판매 등록"
                >
                  판매 등록
                </Button>
              )
            )}

            {/* 타인 뷰: 오퍼/위시 액션 */}
            {!showSelligButton && (showWishlistActions ? (
              <Button
                type="button"
                onClick={(e) => { e.stopPropagation(); onBuy?.(nft); }}
                className="w-full rounded-full btn-holo-fill text-white"
                aria-label="구매하기"
              >
                구매하기
              </Button>
            ) : (
              showOfferButton && (
                <Button
                  onClick={() => onOffer?.(nft)}
                  className="w-full rounded-full btn-holo-fill cursor-pointer"
                  aria-label="오퍼 보내기"
                >
                  Offer
                </Button>
              )
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
