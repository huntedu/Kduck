// src/components/molecules/MarketNotice.tsx
import { Fragment } from 'react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

type Props = {
  title?: string;
  message?: string;          // 줄바꿈(\n) 지원
  children?: React.ReactNode; // 직접 JSX 넣으면 message보다 우선
  className?: string;
  maxWidth?: number | string; // 400, '480px', '36rem' 등
};

function nl2br(text: string) {
  return text.split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}{line}
    </Fragment>
  ));
}

export default function MarketNotice({
  title = '안내사항',
  message,
  children,
  className,
  maxWidth = 400,
}: Props) {
  const style = { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : String(maxWidth) };

  return (
    <div className="mx-auto w-full" style={style}>
      <Alert className={cn('block rounded-xl border bg-white/10 backdrop-blur px-3 py-5 text-center', className)}>
        <AlertTitle className="pb-3 text-lg font-semibold dark:text-white/90"> {title} </AlertTitle>
        <AlertDescription className="!justify-items-center !text-center text-sm leading-relaxed text-neutral-900 break-keep dark:text-neutral-300">
          {children ?? (message ? nl2br(message) : null)}
        </AlertDescription>
      </Alert>
    </div>
  );
}
