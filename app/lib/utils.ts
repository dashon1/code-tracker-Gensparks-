
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(hours?: number): string {
  if (!hours) return 'N/A';
  if (hours < 1) return `${Math.round(hours * 60)}min`;
  return `${hours}h`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diffTime = now.getTime() - new Date(date).getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return formatDate(date);
}

export function getPlatformColor(platform: string): string {
  switch (platform) {
    case 'UDEMY':
      return '#A435F0';
    case 'FREECODECAMP':
      return '#006400';
    case 'YOUTUBE':
      return '#FF0000';
    default:
      return '#6B73FF';
  }
}

export function getPlatformIcon(platform: string): string {
  switch (platform) {
    case 'UDEMY':
      return '🎓';
    case 'FREECODECAMP':
      return '🔥';
    case 'YOUTUBE':
      return '📺';
    default:
      return '📚';
  }
}

export function calculateProgressColor(percentage: number): string {
  if (percentage >= 80) return '#22c55e'; // green
  if (percentage >= 50) return '#eab308'; // yellow
  if (percentage >= 20) return '#f97316'; // orange
  return '#ef4444'; // red
}
