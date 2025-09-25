// src/components/molecules/MainNav.tsx
'use client'
import {
  NavigationMenu, NavigationMenuList,
  NavigationMenuItem, NavigationMenuLink,
} from '@/components/ui/navigation-menu'
import Link from 'next/link'
import { copy } from '@/lexicon'


const pill =
  'px-3 py-1.5 rounded-full text-sm text-gray-700 hover:bg-gray-100 data-[active=true]:bg-gray-900 data-[active=true]:text-white'

export function MainNav() {
  return (
    <NavigationMenu>
      <NavigationMenuList className="flex items-center gap-4">
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link href="/" className="px-3 py-1.5 rounded-full text-sm text-gray-700 hover:bg-gray-100 data-[active=true]:bg-gray-900 data-[active=true]:text-white dark:text-white/70 dark:hover:bg-gray-900 dark:hover:text-white" data-active={false}>
              홈
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link href="/first-market" className="px-3 py-1.5 rounded-full text-sm text-gray-700 hover:bg-gray-100 data-[active=true]:bg-gray-900 data-[active=true]:text-white dark:text-white/70 dark:hover:bg-gray-900 dark:hover:text-white">
              {copy.FIRST_MARKET}
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link href="/second-market" className="px-3 py-1.5 rounded-full text-sm text-gray-700 hover:bg-gray-100 data-[active=true]:bg-gray-900 data-[active=true]:text-white dark:text-white/70 dark:hover:bg-gray-900 dark:hover:text-white">
              {copy.SECOND_MARKET}
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
