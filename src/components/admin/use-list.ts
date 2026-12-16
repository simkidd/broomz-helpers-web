'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@/lib/api/client';
import type { Paginated } from '@/lib/api/types';

/** Paged + searchable list state shared by all admin tables. */
export function useAdminList<T>(key: string, path: string, extra: Record<string, string | number | undefined> = {}, limit = 15) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const q = useQuery({
    queryKey: [key, page, search, extra, limit],
    queryFn: () => api.get<Paginated<T>>(path, { page, limit, search: search || undefined, ...extra }),
    placeholderData: keepPreviousData,
  });
  return { ...q, page, setPage, search, setSearch: (s: string) => { setSearch(s); setPage(1); }, resetPage: () => setPage(1) };
}
