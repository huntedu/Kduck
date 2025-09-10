// src/components/atoms/NavLink.tsx
import Link from 'next/link'
import { cn } from '@/lib/utils'

type Props = React.ComponentProps<typeof Link>
export function NavLink({ className, ...props }: Props) {
  return (
    <Link
      {...props}
      className={cn('px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-full', className)}
    />
  )
}
