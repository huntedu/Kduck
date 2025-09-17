// src/features/profile/edit/templates/ProfileEditForm.tsx
'use client';

import ProfileEditForm from '@/components/organisms/ProfileEditForm';
import type { ProfileEditModel } from '@/types/profileEdit';

export default function ProfileEditTemplate({ initial }: { initial: ProfileEditModel }) {
  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-3xl font-bold mb-6">프로필 수정 페이지</h1>
      <ProfileEditForm initial={initial} />
    </div>
  );
}
