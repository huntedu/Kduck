// src/features/profile/edit/molecules/SocialLinksForm.tsx

'use client';

import FormField from '../atoms/ProfileFormField';

export default function SocialLinksForm({
  twitter, instagram, onChange, disabled,
}: {
  twitter: string; instagram: string;
  onChange: (key: 'twitter' | 'instagram', v: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <FormField id="twitter" label="트위터" value={twitter} onChange={(v) => onChange('twitter', v)} disabled={disabled} placeholder="@username" />
      <FormField id="instagram" label="인스타그램" value={instagram} onChange={(v) => onChange('instagram', v)} disabled={disabled} placeholder="username" />
    </div>
  );
}
