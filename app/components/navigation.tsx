
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  BarChart3, 
  BookOpen, 
  Target, 
  StickyNote, 
  Plus,
  Home,
  Bot
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Courses', href: '/courses', icon: BookOpen },
  { name: 'Progress', href: '/progress', icon: BarChart3 },
  { name: 'Goals', href: '/goals', icon: Target },
  { name: 'Notes', href: '/notes', icon: StickyNote },
  { name: 'AI Assistant', href: '/ai-features', icon: Bot },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 p-2">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold">CodeTracker</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navigation?.map((item) => {
              const Icon = item?.icon;
              return (
                <Link
                  key={item?.name}
                  href={item?.href || '/'}
                  className={cn(
                    'flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    pathname === item?.href
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  <span>{item?.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Quick Add Button */}
          <Link
            href="/courses/new"
            className="flex items-center space-x-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Course</span>
          </Link>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center justify-between py-2 border-t">
          {navigation?.map((item) => {
            const Icon = item?.icon;
            return (
              <Link
                key={item?.name}
                href={item?.href || '/'}
                className={cn(
                  'flex flex-col items-center space-y-1 p-2 rounded-lg text-xs transition-colors',
                  pathname === item?.href
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {Icon && <Icon className="h-4 w-4" />}
                <span>{item?.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
