// src/components/skeletons/PackDetailLoading.tsx
import { Skeleton } from '@/components/ui/skeleton';

export default function PackDetailLoading() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 썸네일 */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
        <Skeleton className="h-full w-full" />
      </div>

      {/* 타이틀/서브정보 */}
      <div className="space-y-3">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>

      {/* 가격/남은수량 박스 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-xl border p-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="space-y-2 rounded-xl border p-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-28" />
        </div>
      </div>

      {/* 버튼 */}
      <Skeleton className="h-10 w-full sm:w-64" />
    </div>
  );
}