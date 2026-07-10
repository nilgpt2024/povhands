import { API_BASE_URL } from '@/config';
import type { Category, Platform } from '@/types';

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${API_BASE_URL}/api/categories`);
  if (!res.ok) throw new Error('Failed to fetch categories');
  const data = await res.json();
  return data.categories as Category[];
}

export async function fetchPlatforms(): Promise<Platform[]> {
  const res = await fetch(`${API_BASE_URL}/api/platforms`);
  if (!res.ok) throw new Error('Failed to fetch platforms');
  const data = await res.json();
  return data.platforms as Platform[];
}
