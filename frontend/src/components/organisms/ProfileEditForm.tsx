// src/features/profile/edit/organisms/ProfileEditForm.tsx
'use client';

import { Button } from '@/components/ui/button';
import { useProfileEditForm } from '@/hooks/useProfileEditForm';
import { Save, X } from 'lucide-react';
import { useRef } from 'react';
import SectionCard from '../atoms/SectionCard';
import AccountReadonly from '../molecules/AccountReadonly';
import ProfileAvatarEdit from '../molecules/ProfileAvatarEdit';

type Props = {
  initial: {
    userId: number;
    name: string;
    email: string;
    profileImageUrl: string | null;
    provider: string;
    walletAddress: string;
    createdAt: string;
  };
};

export default function ProfileEditForm({ initial }: Props) {
  const {
    name, setName,
    email, setEmail,
    profileImageUrl,
    isEditing, setIsEditing,
    dirty, save, reset, uploadImage,
  } = useProfileEditForm(initial);

  const fileRef = useRef<HTMLInputElement>(null);

  const onSaveClick = async () => {
    try {
      await save();
      setIsEditing(false);
    } catch (e: any) {
      alert(e?.message ?? '저장 중 오류가 발생했습니다.');
    }
  };

  return (
    <>
      {/* 헤더 */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <ProfileAvatarEdit
            name={name}
            src={profileImageUrl || undefined}
            editable={isEditing}
            onUploadClick={() => fileRef.current?.click()}
          />
          <div>
            <h2 className="text-2xl font-semibold">{name}의 프로필</h2>
            <p className="text-gray-600">프로필 정보를 수정하세요</p>
          </div>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button onClick={reset} variant="outline">
                <X className="h-4 w-4 mr-2" /> 취소
              </Button>
              <Button onClick={onSaveClick} disabled={!dirty}>
                <Save className="h-4 w-4 mr-2" /> 저장
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)}>수정하기</Button>
          )}
        </div>
      </div>

      {/* 숨김 파일 인풋: 이미지 업로드 */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            await uploadImage(f); // PATCH /user/{id}/profile-image
          } catch (err: any) {
            alert(err?.message ?? '이미지 업로드 실패');
          } finally {
            e.currentTarget.value = '';
          }
        }}
      />

      {/* 기본 정보(이름/이메일만) */}
      <SectionCard title="기본 정보">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-600">이름</span>
            <input
              className="rounded-md border px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isEditing}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-600">이메일</span>
            <input
              className="rounded-md border px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isEditing}
            />
          </label>
        </div>
      </SectionCard>

      {/* 계정 정보 (읽기 전용) */}
      <SectionCard title="계정 정보" className="bg-gray-50">
        <AccountReadonly
          provider={String(initial.provider)}
          email={initial.email}
          walletAddress={initial.walletAddress}
          joinedAt={initial.createdAt}
          userId={initial.userId}
        />
      </SectionCard>
    </>
  );
}
