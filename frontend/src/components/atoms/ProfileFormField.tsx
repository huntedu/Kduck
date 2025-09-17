// src/features/profile/edit/atoms/ProfileFormField.tsx

'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Props =
  | { id: string; label: string; value: string; onChange: (v: string) => void; disabled?: boolean; type?: 'text' | 'email'; multiline?: false; placeholder?: string; }
  | { id: string; label: string; value: string; onChange: (v: string) => void; disabled?: boolean; multiline: true; placeholder?: string; rows?: number; };

export default function FormField(props: Props) {
  const { id, label, value, onChange, disabled, placeholder } = props;
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {'multiline' in props && props.multiline ? (
        <Textarea id={id} rows={props.rows ?? 4} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} placeholder={placeholder} />
      ) : (
        <Input id={id} type={(props as any).type ?? 'text'} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} placeholder={placeholder} />
      )}
    </div>
  );
}
