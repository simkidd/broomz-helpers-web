"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";

export function SearchBox({
  value,
  onChange,
  placeholder = "Search…",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [text, setText] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => text !== value && onChange(text), 350);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="relative w-full sm:w-64">
      <label htmlFor="admin-search" className="sr-only">
        Search
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        id="admin-search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-[3px] border border-line bg-white pl-9 pr-3 text-sm"
      />
    </div>
  );
}

export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full min-w-[40rem] text-left text-sm">
        {children}
      </table>
    </div>
  );
}
export const Th = ({
  children,
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) => (
  <th
    scope="col"
    className={`border-b border-line bg-paper px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted ${className}`}
  >
    {children}
  </th>
);
export const Td = ({
  children,
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) => (
  <td className={`border-b border-line px-4 py-3 align-top ${className}`}>
    {children}
  </td>
);
