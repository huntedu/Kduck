// src/components/organisms/DashboardTabBar.tsx
"use client";
import Link from 'next/link';
import { cn } from '@/lib/utils';


export default function DashboardTabBar({ active }: { active: 'offer' | 'sale' }) {
  const base = 'inline-flex items-center rounded-lg px-4 py-2 text-sm border';
  const on = 'bg-primary text-primary-foreground btn-holo-fill';
  const off = 'bg-background hover:bg-muted border-muted';
  return (
    <nav aria-label="대시보드 탭" className="flex gap-2 justify-center">
      <Link href="/profile/my/dashboard" className={cn(base, active === 'offer' ? on : off)}>
        오퍼 내역
      </Link>
      {/* <Link href="/profile/my/sales" className={cn(base, active === 'sale' ? on : off)}>
        판매 대시보드
      </Link> */}
    </nav>
  );
}