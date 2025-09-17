// src/features/profile/edit/molecules/ProfileBasicsForm.tsx

'use client';

import FormField from '../atoms/ProfileFormField';

export default function ProfileBasicsForm({
  name, email, bio,
  onChange, disabled,
}: {
  name: string; email: string; bio: string;
  onChange: (key: 'name' | 'email' | 'bio', v: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <FormField id="name" label="이름" value={name} onChange={(v) => onChange('name', v)} disabled={disabled} placeholder="이름을 입력하세요" />
      <FormField id="email" label="이메일" value={email} onChange={(v) => onChange('email', v)} disabled={disabled} type="email" placeholder="이메일을 입력하세요" />
      <div className="md:col-span-2">
        <FormField id="bio" label="소개" value={bio} onChange={(v) => onChange('bio', v)} disabled={disabled} multiline placeholder="자신을 소개해주세요" />
      </div>
    </div>
  );
}
