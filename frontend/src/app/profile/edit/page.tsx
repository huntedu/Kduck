// src/app/profile/edit/page.tsx
'use client';

import ProfileEditTemplate from '@/components/templates/ProfileEditForm';
import { mockUserEdit } from '@/mocks/profileEdit';

// TODO: 실제 연동 시 API 로드 후 initial에 주입
export default function ProfileEditPage() {
  return <ProfileEditTemplate initial={mockUserEdit} />;  
}
