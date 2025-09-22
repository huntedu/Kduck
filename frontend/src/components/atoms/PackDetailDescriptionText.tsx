// src/components/atoms/PackDetailDescriptionText.tsx
export function PackDetailDescriptionText({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="text-muted-foreground text-base line-clamp-2 min-h-[3em] max-h-[3em] overflow-hidden"
      style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
    >
      {children}
    </div>
  );
}