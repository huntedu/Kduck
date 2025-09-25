// src/features/profile/edit/molecules/ProfileDangerZone.tsx

'use client';

import { Button } from '@/components/ui/button';

export default function ProfileDangerZone({
  onDelete
}: {
  onDelete?: () => void;
}) {
  return (
    <div className="space-y-4 my-6">
      <div className="flex items-center border border-white justify-between p-4 rounded-lg dark:bg-black dark:border-red-300 bg-red-200">
        <div>
          <h4 className="font-medium">계정 삭제</h4>
          <p className="text-sm text-gray-600">계정을 삭제하면 모든 데이터가 영구적으로 삭제됩니다.</p>
        </div>
        <Button variant="destructive" size="sm" onClick={onDelete}>계정 삭제</Button>
      </div>
    </div>
  );
}
