export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = 'h-4 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-input bg-border/60 animate-pulse motion-reduce:animate-none ${className}`}
    />
  );
}
