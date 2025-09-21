// src/features/profile/edit/templates/ProfileEditForm.tsx
'use client';

import { patchUserProfileImage, updateUser } from '@/api/user';
import type { UpdateUserRequest } from '@/api/user/types';
import { useMutation } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

type Initial = {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string | null;
  provider: string;
  walletAddress: string;
  createdAt: string;
};

export function useProfileEditForm(initial: Initial) {
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(initial.profileImageUrl);
  const [isEditing, setIsEditing] = useState(false);

  const dirty = useMemo(
    () => name !== initial.name || email !== initial.email || profileImageUrl !== initial.profileImageUrl,
    [name, email, profileImageUrl, initial]
  );

  const { mutateAsync: mutUpdateUser } = useMutation({
    mutationFn: (req: UpdateUserRequest) => updateUser(initial.userId, req), // PUT /user/{id}
  });

  const save = useCallback(async () => {
    const meta: UpdateUserRequest['meta'] = { name, email: email ?? null };
    await mutUpdateUser({ meta }); // 파일 동봉 안 함(이미지는 별도 API)
  }, [name, email, mutUpdateUser]);

  const uploadImage = useCallback(async (file: File) => {
    const res = await patchUserProfileImage(initial.userId, file); // PATCH /user/{id}/profile-image
    setProfileImageUrl(res.profileImageUrl || null);
    return res.profileImageUrl;
  }, [initial.userId]);

  const reset = useCallback(() => {
    setName(initial.name);
    setEmail(initial.email);
    setProfileImageUrl(initial.profileImageUrl);
  }, [initial]);

  return {
    // state
    name, setName,
    email, setEmail,
    profileImageUrl, setProfileImageUrl,
    isEditing, setIsEditing,
    dirty,
    // actions
    save,
    uploadImage,
    reset,
  };
}
