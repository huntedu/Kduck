// src/features/profile/edit/templates/ProfileEditTemplate.tsx
'use client';

import { updateUser } from '@/api/user/index';
import type { UpdateUserRequest } from '@/api/user/types';
import ProfileEditBody from '@/components/organisms/ProfileEditBody';
import { useCallback, useMemo, useRef, useState } from 'react';

export type ProfileEditInitial = {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string | null;
  provider: string;
  walletAddress: string;
  createdAt: string;
};

export default function ProfileEditTemplate({ initial }: { initial: ProfileEditInitial }) {
  // 기본값
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(initial.profileImageUrl);
  const [file, setFile] = useState<File | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const objectUrlRef = useRef<string | null>(null);

  // 2) 더티 체크 (객체 참조 대신 원시값 비교로 안정화)
  const dirty = useMemo(() => {
    return (
      name !== initial.name ||
      email !== initial.email ||
      profileImageUrl !== initial.profileImageUrl ||
      !!file
    );
  }, [name, email, profileImageUrl, file, initial]);

  // 저장: 이름/이메일 + 선택된 파일까지 전송
  const save = useCallback(async () => {
    const req: UpdateUserRequest = {
      meta: { name, email: email ?? null },
      ...(file ? { file } : {}),
    };
    await updateUser(initial.userId, req);

    // 저장 후 상태 초기화
    setFile(null);
    setIsEditing(false);
  }, [name, email, file, initial.userId]);

  // 리셋
  const reset = useCallback(() => {
    setName(initial.name);
    setEmail(initial.email);
    setProfileImageUrl(initial.profileImageUrl);
    setFile(null);
    setIsEditing(false);
  }, [initial]);

  // 파일 선택 시 (미리보기만 갱신, 실제 업로드는 save 시점)
  const onFileSelected = useCallback((f: File) => {
    setFile(f);
    setProfileImageUrl(URL.createObjectURL(f));
  }, []);

  return (
    <ProfileEditBody
      state={{
        userId: initial.userId,
        name,
        email,
        profileImageUrl,
        provider: initial.provider,
        walletAddress: initial.walletAddress,
        createdAt: initial.createdAt,
        isEditing,
        dirty,
      }}
      actions={{
        setName,
        setEmail,
        setIsEditing,
        save,
        reset,
        onFileSelected,
      }}
    />
  );
}
