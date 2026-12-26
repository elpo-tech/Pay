import { useEffect, useState } from "react";
import { Link, router } from "@inertiajs/react";

const control = "h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-hidden focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

// Reloads the page with new search, filter or sort values. Always goes back to page 1.
export function useTableQuery(url, filters) {
  return (changes) => {
    const query = Object.fromEntries(Object.entries({ ...filters, ...changes }).filter(([, v]) => v));
    router.get(url, query, { preserveState: true, preserveScroll: true, replace: true });
  };
}

export function TableCard({ title, text, action, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{text}</p>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function TableToolbar({ filters, apply, placeholder, selects = [] }) {
  const [search, setSearch] = useState(filters.search ?? "");

  // Waits until typing stops before searching.
  useEffect(() => {
    if (search === (filters.search ?? "")) return;
    const timer = setTimeout(() => apply({ search }), 400);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="flex flex-col gap-3 p-5 sm:flex-row">
      <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
        placeholder={placeholder} aria-label={placeholder} className={`${control} flex-1`} />
      {selects.map(({ name, label, options }) => (
        <select key={name} value={filters[name] ?? ""} aria-label={label} className={`${control} w-48`}
          onChange={(e) => apply({ [name]: e.target.value, search })}>
          <option value="">{label}</option>
          {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      ))}
    </div>
  );
}

export function Table({ columns, filters, apply, empty, rows, children }) {
  if (!rows.length) {
    return <p className="border-t border-gray-200 px-5 py-12 text-center text-sm text-gray-500 dark:border-gray-800">{empty}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-y border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-white/3">
          <tr>
            {columns.map(([label, key]) => {
              const active = key && filters.sort === key;
              return (
                <th key={label} className="px-5 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-500 uppercase dark:text-gray-400">
                  {key ? (
                    <button type="button" className="uppercase"
                      onClick={() => apply({ sort: key, direction: active && filters.direction === "asc" ? "desc" : "asc" })}>
                      {label} <span className={active ? "text-brand-500" : "opacity-40"}>{active ? (filters.direction === "asc" ? "↑" : "↓") : "↕"}</span>
                    </button>
                  ) : label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 text-gray-600 dark:divide-gray-800 dark:text-gray-300">{children}</tbody>
      </table>
    </div>
  );
}

export function Pagination({ page }) {
  if (page.total === 0) return null;

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 text-sm text-gray-500 dark:border-gray-800">
      <span>Showing {page.from} to {page.to} of {page.total}</span>
      <span className="flex gap-4 font-medium text-brand-500">
        {page.prev_page_url && <Link href={page.prev_page_url} preserveState preserveScroll>Previous</Link>}
        {page.next_page_url && <Link href={page.next_page_url} preserveState preserveScroll>Next</Link>}
      </span>
    </footer>
  );
}
