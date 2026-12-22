/**
 * Search Input Component
 * A search input field for filtering companions by topic
 * Updates URL query parameters with debounced search input
 */

"use client"

import { Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react';

/**
 * Search Input component for filtering companions
 * Updates URL query parameters with debounced search input
 * @returns A search input field with icon
 */
const Searchinput = () => {
    const pathname = usePathname()
    const router = useRouter();
    const searchParams = useSearchParams();

    // State for search input value, starting from what is already in the URL
    const [search, setSearch] = useState(searchParams.get("topic") || "");

    /**
     * Effect to handle search input changes
     * Updates the `topic` URL parameter 300ms after the user stops typing
     * Only navigates when the value actually changed
     */
    useEffect(() => {
        const current = searchParams.get("topic") || "";
        const next = search.trim();
        if (next === current) return;

        const delayDebounce = setTimeout(() => {
            const params = new URLSearchParams(searchParams.toString());
            if (next) params.set("topic", next);
            else params.delete("topic");

            const query = params.toString();
            router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
        }, 300);

        return () => clearTimeout(delayDebounce);
    },[search, router, searchParams, pathname])

  return (
    <label className='search-field w-full sm:w-[260px]'>
        {/* Search icon */}
        <Search className='size-4 shrink-0 text-ink-tertiary' strokeWidth={2} />
        {/* Search input field */}
        <input
            type='search'
            placeholder='Search companions'
            className='w-full bg-transparent outline-none placeholder:text-ink-tertiary [&::-webkit-search-cancel-button]:hidden'
            aria-label='Search companions'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
        />
    </label>
  )
}

export default Searchinput
