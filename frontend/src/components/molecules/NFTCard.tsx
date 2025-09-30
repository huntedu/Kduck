// src/components/molecules/NFTCard.tsx
'use client'
import MetaItem from '@/components/atoms/MetaItem';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { MarketCard } from '@/types/nftMarket';
import { motion, useReducedMotion } from 'framer-motion';
import { Flag, Star, Tag, Eye } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from "react";
import { WishToggleButton } from '@/components/atoms/WishToggleButton'


export default function NFTCard({ nft }: { nft: MarketCard }) {
  const reduce = useReducedMotion()

  const [isHovered, setIsHovered] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(true);

  const total = Math.max(0, nft.revealCount ?? 0)
  const onSaleCount = Math.max(0, Math.min(nft.sellCount ?? 0, total))
  const pct = total > 0 ? Math.round((onSaleCount / total) * 100) : 0

  return (
    <motion.div
      className='will-change-transform'
      whileHover={reduce ? {} : { y: -2, scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
    >
      <Card className="relative isolate overflow-hidden p-0 rounded-xl card-holo-outline backdrop-blur-md shadow-sm hover:shadow-lg">
        <Link href={`/card/detail/${nft.id}`} className="group block" aria-label={`${nft.title} 상세로 이동`}>
          <div
            className="relative w-full aspect-[2/3] rounded-t-[inherit] overflow-hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {isHovered && nft.videoUrl && !videoError ? (
              <>
                {/* 로딩 중일 때 이미지 표시(비디오가 준비되기 전) */}
                {isVideoLoading && (
                  <Image
                    src={nft.imgUrl ?? "/placeholder.png"}
                    alt={nft.title}
                    fill
                    className="object-cover absolute inset-0"
                    priority={true}
                  />
                )}
                <video
                  src={nft.videoUrl}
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
                <div className="absolute top-2 right-2 z-50 pointer-events-auto">
                  <WishToggleButton
                    cardId={Number(nft.id)}
                    onAuthRequired={() => { /* openLoginModal(); */ }}
                    size="sm"
                    variant="icon-overlay"
                  />
                </div>
              </>
            ) : (
              <>
                <Image
                  src={nft.imgUrl ?? "/placeholder.png"}
                  alt={nft.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-2 right-2 z-50 pointer-events-auto">
                  <WishToggleButton
                    cardId={Number(nft.id)}
                    onAuthRequired={() => { /* openLoginModal(); */ }}
                    size="sm"
                    variant="icon-overlay"
                  />
                </div>
              </>
            )}
          </div>
        </Link>
        <CardContent className="px-5 pb-5 pt-0 space-y-3">
          <div className="text-xs leading-tight mb-1">
            {nft.packName}
          </div>
          <div className="text-base font-semibold leading-tight mb-4">
            {nft.title}
          </div>
          
          <div className="grid grid-cols-1 gap-1.5">
          <MetaItem icon={Star} size="sm">
            아티스트: {nft.idolName ?? "설명 없음"}
          </MetaItem>
          <MetaItem icon={Flag} size="sm">
            발행 엔터사: {nft.authorName ?? "미정"}
          </MetaItem>
          <MetaItem icon={Tag} size="sm">
            {total === 0 ? (
              <div className="text-holo font-semibold">
                팩을 열어 최초 획득자가 되세요!
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">{onSaleCount} / {total}</span>
                  <span className="text-gray-500 text-xs">판매 중인 NFT 수 / 총 NFT 수</span>
                </div>
                <Progress value={pct} className="h-2 rounded-full overflow-hidden bg-muted w-full" />
              </>
            )}  
          </MetaItem>
        </div>

          {/* <Progress value={pct} className={cn('h-2 rounded-full overflow-hidden bg-muted')} /> */}
          
          {/* PackCard와 동일: 외곽선 버튼 */}
          <Button asChild 
            className="w-full rounded-full bg-transparent border-gradient text-muted-foreground hover:bg-transparent"
            data-gb-hover
          >
            <Link href={`/card/detail/${nft.id}`}>
              <Eye className="h-4 w-4 mr-1" />
              상세보기
            </Link>
          </Button>
        </CardContent>
      </Card>
    </motion.div>

  )
}
