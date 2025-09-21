// src/components/atoms/PackDetailDescriptionText.tsx
export function PackDetailDescriptionText({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="text-muted-foreground text-base line-clamp-3 min-h-[4.5em] max-h-[4.5em] overflow-hidden"
      style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}
    >
      {children}
    </div>
  );
}