// src/features/profile/edit/molecules/ProfileDangerZone.tsx

'use client';

import { Button } from '@/components/ui/button';

export default function ProfileDangerZone({
  onDelete, onDisconnect,
}: {
  onDelete?: () => void;
  onDisconnect?: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
        <div>
          <h4 className="font-medium">계정 삭제</h4>
          <p className="text-sm text-gray-600">계정을 삭제하면 모든 데이터가 영구적으로 삭제됩니다.</p>
        </div>
        <Button variant="destructive" size="sm" onClick={onDelete}>계정 삭제</Button>
      </div>

      <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
        <div>
          <h4 className="font-medium">지갑 연결 해제</h4>
          <p className="text-sm text-gray-600">지갑 연결을 해제하면 NFT 거래가 불가능합니다.</p>
        </div>
        <Button variant="outline" size="sm" onClick={onDisconnect}>연결 해제</Button>
      </div>
    </div>
  );
}
