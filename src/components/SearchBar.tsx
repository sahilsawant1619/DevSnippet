import React, {useEffect, useState} from 'react';
import {Menu, Plus, Search, X} from 'lucide-react';

interface SearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onOpenNewModal: () => void;
  onOpenMobileSidebar: () => void;
}

export function SearchBar({
  query,
  onQueryChange,
  inputRef,
  onOpenNewModal,
  onOpenMobileSidebar,
}: SearchBarProps) {
  const [shortcutLabel, setShortcutLabel] = useState('⌘K');

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
      setShortcutLabel(isMac ? '⌘K' : 'Ctrl+K');
    }
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-[#0B0C0E]/95 backdrop-blur-sm border-b border-[#191C21]">
      <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-7 h-[72px]">
        {/* Mobile sidebar trigger */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#121417] border border-[#22262C] text-[#D1D5DB] hover:bg-[#191C21] shrink-0"
          aria-label="Open navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Search input */}
        <div className="relative flex-1 flex items-center">
          <Search
            className="w-4 h-4 text-[#6E7681] absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search snippets, tags, descriptions, or code..."
            aria-label="Search vault items"
            className="w-full h-10 pl-10 pr-20 rounded-lg bg-[#121417] border border-[#22262C] text-[13.5px] text-[#F3F4F6] placeholder-[#6E7681] focus:outline-none focus:border-[#3A414D] transition-colors"
          />
          <div className="absolute right-2.5 flex items-center gap-1.5">
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="p-1 rounded text-[#6E7681] hover:text-[#E5E7EB] hover:bg-[#1E2229]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono text-[#8B949E] bg-[#181B20] border border-[#262B33] rounded">
              {shortcutLabel}
            </kbd>
          </div>
        </div>

        {/* Primary Action */}
        <button
          type="button"
          onClick={onOpenNewModal}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#F3F4F6] hover:bg-white text-[#0B0C0E] text-[13.5px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9CA3AF]"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} />
          <span>New Item</span>
        </button>
      </div>
    </header>
  );
}
