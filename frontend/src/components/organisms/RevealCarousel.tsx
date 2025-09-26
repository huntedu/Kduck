// src/components/organisms/RevealCarousel.tsx
'use client';
import { useRef } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import {
  Carousel, CarouselContent, CarouselItem,
  CarouselNext, CarouselPrevious
} from '@/components/ui/carousel';
import RevealCard from '@/components/molecules/RevealCard';
import type { Pack } from '@/types/packMarket';


// 자동 전환/무한 루프 캐러셀
export default function RevealCarousel({ items }: { items: Pack[] }) {
  const plugin = useRef(Autoplay({ delay: 4000, stopOnInteraction: true }));

  return (
    <Carousel
      plugins={[plugin.current]}
      opts={{ align: 'start', loop: true }}
      onMouseEnter={() => plugin.current.stop()}
      onMouseLeave={() => plugin.current.reset()}
      className="w-full"
    >
      <CarouselContent className="items-stretch">
        {[...items].reverse().map(p => (
          <CarouselItem key={p.packId} className="basis-full sm:basis-1/2 lg:basis-1/3">
            <div className="h-full">
              <RevealCard pack={p} />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="absolute -left-8 top-1/2 -translate-y-1/2" />
      <CarouselNext className="absolute -right-8 top-1/2 -translate-y-1/2" />
    </Carousel>
  );
}
