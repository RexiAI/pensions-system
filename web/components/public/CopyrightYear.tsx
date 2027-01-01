'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const getCurrentYear = () => new Date().getFullYear();

export function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, getCurrentYear, getCurrentYear);
  return <span suppressHydrationWarning>{year}</span>;
}
