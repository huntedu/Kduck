// src/features/profile/edit/molecules/ProfileAvatarEdit.tsx

'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GradientRing } from '@/components/atoms/GradientRing';
import ImageBadgeButton from '../atoms/ImageBadgeButton';
import { Camera } from 'lucide-react';

export default function ProfileAvatarEdit({
  name,
  src,
  editable,
  onUploadClick,
}: {
  name: string;
  src: string;
  editable: boolean;
  onUploadClick?: () => void;
}) {
  return (
    <div className="relative">
      <GradientRing>
        <div className="rounded-full bg-white p-[3px]">
          <Avatar className="h-32 w-32">
            <AvatarImage src={src} alt={name} />
            <AvatarFallback>{name?.[0] || 'U'}</AvatarFallback>
          </Avatar>
        </div>
      </GradientRing>
      {editable && (
        <ImageBadgeButton icon={<Camera className="h-4 w-4" />} onClick={onUploadClick} />
      )}
    </div>
  );
}
