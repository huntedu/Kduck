// src/features/profile/edit/molecules/ProfileAvatarEdit.tsx

'use client';

import { GradientRing } from '@/components/atoms/GradientRing';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera } from 'lucide-react';
import { useRef } from 'react';
import ImageBadgeButton from '../atoms/ImageBadgeButton';

export default function ProfileAvatarEdit({
  name,
  src,
  editable,
  onFileSelected,
}: {
  name: string;
  src?: string | null;
  editable?: boolean;
  onFileSelected?: (file: File) => void;
}) {

  const fileRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileRef.current?.click();
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const f = input.files?.[0];
    if (!f) return;
    try {
      onFileSelected?.(f); // 선택한 파일 상위로 전달
    } finally {
      input.value = ''; // 초기화 (같은 파일 다시 선택 가능)
    }
  };


  return (
    <div className="relative">
      <GradientRing>
        <div className="rounded-full bg-white p-[3px]">
          <Avatar className="h-32 w-32">
            <AvatarImage src={src ?? undefined} alt={name} />
            <AvatarFallback>{name?.[0] || 'U'}</AvatarFallback>
          </Avatar>
        </div>
      </GradientRing>
      {editable && (
        <>
          <ImageBadgeButton
            icon={<Camera className="h-4 w-4" />}
            onClick={handleClick}
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleChange}
          />
        </>
      )}
    </div>
  );
}
