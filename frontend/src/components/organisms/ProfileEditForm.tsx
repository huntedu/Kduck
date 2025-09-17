// src/features/profile/edit/organisms/ProfileEditForm.tsx

'use client';

import { Button } from '@/components/ui/button';
import { Save, X } from 'lucide-react';
import SectionCard from '../atoms/SectionCard';
import ProfileAvatarEdit from '../molecules/ProfileAvatarEdit';
import ProfileBasicsForm from '../molecules/ProfileBasicsForm';
import SocialLinksForm from '../molecules/SocialLinksForm';
import AccountReadonly from '../molecules/AccountReadonly';
import DangerZone from '../molecules/DangerZone';
import { useProfileEditForm } from '@/hooks/useProfileEditForm';
import type { ProfileEditModel } from '@/types/profileEdit';

export default function ProfileEditForm({ initial }: { initial: ProfileEditModel }) {
  const {
    form, update, reset, save,
    isEditing, setIsEditing,
    profileImage, setProfileImage,
    dirty,
  } = useProfileEditForm(initial);

  const onSaveClick = async () => {
    try {
      const result = await save();
      console.log('프로필 저장 결과:', result);
      setIsEditing(false);
    } catch (e: any) {
      alert(e.message ?? '저장 중 오류가 발생했습니다.');
    }
  };

  return (
    <>
      {/* 헤더 영역(페이지 템플릿에서 감싸도 됨) */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <ProfileAvatarEdit
            name={form.name}
            src={profileImage}
            editable={isEditing}
            onUploadClick={() => {
              // TODO: 파일 업로드 모달/인풋 연결
              console.log('업로드 클릭');
            }}
          />
          <div>
            <h2 className="text-2xl font-semibold">{form.name}의 프로필</h2>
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
      {/* 기본 정보 */}
      <SectionCard title="기본 정보">
        <ProfileBasicsForm
          name={form.name}
          email={form.email}
          bio={form.bio}
          onChange={update}
          disabled={!isEditing}
        />
      </SectionCard>

      {/* 소셜 링크 */}
      <SectionCard title="소셜 링크">
        <SocialLinksForm
          twitter={form.twitter}
          instagram={form.instagram}
          onChange={update}
          disabled={!isEditing}
        />
      </SectionCard>

      {/* 계정 정보 (읽기 전용) */}
      <SectionCard title="계정 정보" className="bg-gray-50">
        <AccountReadonly
          provider={String(initial.provider)}
          email={initial.email}
          walletAddress={initial.walletAddress}
          joinedAt={initial.joinedAt}
          userId={initial.userId}
        />
      </SectionCard>

      {/* 위험 구역 */}
      <SectionCard className="border-red-200 bg-red-50">
        <DangerZone
          onDelete={() => console.log('계정 삭제')}
          onDisconnect={() => console.log('지갑 해제')}
        />
      </SectionCard>
    </>
  );
}
