// src/features/profile/edit/molecules/ProfileDangerZone.tsx

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { DeleteAccountButton } from '../atoms/DeleteAccountButton';
import { DeleteAccountDialog } from '../molecules/DeleteAccountDialog';
import { deleteUser } from '@/api/user';
import { useMyUserId } from '@/hooks/useMyUserId';
import { useAuthStore } from '@/store/auth'; // 프로젝트 스토어 경로에 맞춰 사용

export default function ProfileDangerZone({
  onDelete
}: {
  onDelete?: () => void;
}) {

  const router = useRouter();
  const myUserId = useMyUserId();
  const logoutClient = useAuthStore((s) => s.reset); // 토큰/세션 초기화 액션
  const [loading, setLoading] = React.useState(false);

  const handleConfirmDelete = async () => {
    if (!myUserId) return;
    try {
      setLoading(true);
      await deleteUser(myUserId);
      logoutClient?.();
      router.replace('/');
    } catch (e) {
      // console.error(e);
      alert('계정 삭제에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 my-6">
      <div className="flex items-center border border-white justify-between p-4 rounded-lg dark:bg-black dark:border-red-300 bg-red-200">
      <div>
          <h4 className="font-medium">계정 삭제</h4>
          <p className="text-sm text-gray-600">
            계정을 삭제하면 모든 데이터가 영구적으로 삭제됩니다.
          </p>
        </div>

        <DeleteAccountDialog
          disabled={loading}
          onConfirm={handleConfirmDelete}
          trigger={<DeleteAccountButton loading={loading} />}
        />
      </div>
    </div>
  );
}
