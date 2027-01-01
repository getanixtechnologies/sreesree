'use client';
import { useEffect } from 'react';
import { startHome } from '@/lib/homeEffects';

export default function HomeEffects() {
  useEffect(() => startHome(), []);
  return null;
}
