// src/components/atoms/DeleteAccountButton.tsx
'use client';

import { Button } from '@/components/ui/button';
import * as React from 'react';

type Props = {
  loading?: boolean;
  onClick?: () => void;
};

export function DeleteAccountButton({ loading, onClick }: Props) {
  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={onClick}
      disabled={loading}
    >
      {loading ? '삭제 중…' : '계정 삭제'}
    </Button>
  );
}
