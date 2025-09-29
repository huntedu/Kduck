// src/components/organisms/ProfileEditBody.tsx
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Save, X } from 'lucide-react';
import FormField from '../atoms/ProfileFormField';
import AccountReadonly from '../molecules/AccountReadonly';
import ProfileAvatarEdit from '../molecules/ProfileAvatarEdit';

type State = {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string | null;
  provider: string;
  walletAddress: string;
  createdAt: string;
  isEditing: boolean;
  dirty: boolean;
};

type Actions = {
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  setIsEditing: (v: boolean) => void;
  save: () => Promise<void>;
  reset: () => void;
  onFileSelected: (file: File) => void;
};

export default function ProfileEditBody({ state, actions }: { state: State; actions: Actions }) {
  const {
    userId,
    name,
    email,
    profileImageUrl,
    provider,
    walletAddress,
    createdAt,
    isEditing,
    dirty,
  } = state;

  const { setName, setEmail, setIsEditing, save, reset, onFileSelected } = actions;

  const router = useRouter();

  const onSaveClick = async () => {
    try {
      await save();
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
            src={profileImageUrl ?? '/brand/kduck-soboro-v1.svg'}
            editable={isEditing}
            onFileSelected={(file) => {
              if (process.env.NODE_ENV === 'development') {
                // console.log('[Body] 선택된 파일:', file);
              }
              onFileSelected(file);
            }}
          />
          <div>
            <h2 className="text-2xl font-semibold">{name}의 프로필</h2>
            <p className="text-gray-600 dark:text-gray-300">프로필 정보를 수정하세요</p>
          </div>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button onClick={reset} variant="outline" className='rounded-full border-gradient cursor-pointer'>
                <X className="h-4 w-4 mr-2" /> 취소
              </Button>
              <Button onClick={onSaveClick} disabled={!dirty} className='btn-holo-fill p-2'>
                <Save className="h-4 w-4 mr-2" /> 저장
              </Button>
            </>
          ) : (
            <>
              <Button onClick={() => router.push('/profile/my')} variant="outline" className="rounded-full text-gray-500 border-gradient cursor-pointer">마이페이지로</Button>
              <Button onClick={() => setIsEditing(true)} variant="outline" className='rounded-full btn-holo-fill cursor-pointer'>수정하기</Button>
            </>
          )}
        </div>
      </div>        
      <div className="mb-6 space-y-4">
        <FormField
          id="name"
          label="이름"
          value={name}
          onChange={setName}
          disabled={!isEditing}
          placeholder="이름을 입력하세요"
        />
      </div>

      {/* 계정 정보 (읽기 전용) */}
      <AccountReadonly
        provider={provider}
        email={email}
        walletAddress={walletAddress}
        createdAt={createdAt}
        userId={userId}
      />
    </>
  );
}
