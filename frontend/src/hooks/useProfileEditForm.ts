//src/hooks/useProfileEditForm.ts
'use client';

import { useState, useMemo } from 'react';
import type { ProfileEditForm, ProfileEditModel } from '../types/profileEdit';

export function useProfileEditForm(initial: ProfileEditModel) {
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(initial.profileImageUrl);

  const [form, setForm] = useState<ProfileEditForm>({
    name: initial.name,
    email: initial.email,
    bio: initial.bio,
    twitter: initial.socialLinks.twitter,
    instagram: initial.socialLinks.instagram,
  });

  const dirty = useMemo(() => {
    return (
      form.name !== initial.name ||
      form.email !== initial.email ||
      form.bio !== initial.bio ||
      form.twitter !== initial.socialLinks.twitter ||
      form.instagram !== initial.socialLinks.instagram ||
      profileImage !== initial.profileImageUrl
    );
  }, [form, profileImage, initial]);

  const update = (key: keyof ProfileEditForm, value: string) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const reset = () => {
    setForm({
      name: initial.name,
      email: initial.email,
      bio: initial.bio,
      twitter: initial.socialLinks.twitter,
      instagram: initial.socialLinks.instagram,
    });
    setProfileImage(initial.profileImageUrl);
    setIsEditing(false);
  };

  // TODO: 실제 API 연동 시 교체
  const save = async () => {
    // 간단한 예: 이메일 형식/필수 체크
    if (!form.name.trim()) throw new Error('이름은 필수입니다.');
    if (!form.email.includes('@')) throw new Error('이메일 형식이 올바르지 않습니다.');

    // ex) await updateUser({ ... })
    // ex) if (file) await updateProfileImage(userId, { file })
    return {
      ...initial,
      name: form.name,
      email: form.email,
      bio: form.bio,
      socialLinks: {
        twitter: form.twitter,
        instagram: form.instagram,
      },
      profileImageUrl: profileImage,
    } as ProfileEditModel;
  };

  return {
    form,
    update,
    reset,
    save,
    isEditing,
    setIsEditing,
    profileImage,
    setProfileImage,
    dirty,
  };
}
