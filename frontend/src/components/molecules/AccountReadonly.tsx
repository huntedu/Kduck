// src/features/profile/edit/molecules/AccountReadonly.tsx

'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AccountReadonly({
  provider, email, walletAddress, createdAt, userId,
}: {
  provider: string; email: string; walletAddress: string; createdAt: string; userId: number;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <Label>이메일</Label>
        <Input value={email} disabled className="bg-white" />
      </div>
      <div className="space-y-2">
        <Label>연동 계정</Label>
        <Input value={`${provider} (${email})`} disabled className="bg-white" />
      </div>
      <div className="space-y-2">
        <Label>지갑 주소</Label>
        <Input value={walletAddress} disabled className="bg-white" />
      </div>
      <div className="space-y-2">
        <Label>가입일</Label>
        <Input value={new Date(createdAt).toLocaleDateString('ko-KR')} disabled className="bg-white" />
      </div>
      <div className="space-y-2">
        <Label>사용자 ID</Label>
        <Input value={userId.toString()} disabled className="bg-white" />
      </div>
    </div>
  );
}
