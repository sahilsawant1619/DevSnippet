import React, {useRef} from 'react';
import {
  Code2,
  Download,
  Hash,
  LayoutGrid,
  SlidersHorizontal,
  Sparkles,
  Star,
  Upload,
  X,
} from 'lucide-react';
import {FilterView, UserProfile} from '../types/vault';
import {getProfileInitials} from './ProfileModal';

export interface CategoryCount {
  name: string;
  count: number;
}

interface SidebarProps {
  activeView: FilterView;
  onSelectView: (view: FilterView) => void;
  activeCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  counts: {
    all: number;
    code: number;
    prompt: number;
    favorites: number;
  };
  categories: CategoryCount[];
  onExportJson: () => void;
  onImportFile: (file: File) => void;
  profile: UserProfile;
  onOpenProfile: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  activeCategory,
  onSelectCategory,
  counts,
  categories,
  onExportJson,
  onImportFile,
  profile,
  onOpenProfile,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const navItems: Array<{
    id: FilterView;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'all',
      label: 'All Items',
      count: counts.all,
      icon: <LayoutGrid className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'code',
      label: 'Code Snippets',
      count: counts.code,
      icon: <Code2 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'prompt',
      label: 'AI Prompts',
      count: counts.prompt,
      icon: <Sparkles className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'favorites',
      label: 'Favorites',
      count: counts.favorites,
      icon: <Star className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportFile(file);
      event.target.value = '';
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0E1013] border-r border-[#22262C] w-64 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 h-[72px] shrink-0">
        <div className="flex items-center gap-2.5">
          <Code2 className="w-5 h-5 text-[#F3F4F6] shrink-0" strokeWidth={2.2} />
          <span className="text-[17px] font-semibold tracking-tight text-[#F3F4F6] whitespace-nowrap">
            DevSnippet
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-md text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#191C21]"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary Type Filters */}
      <nav aria-label="Vault sections" className="px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeView === item.id && activeCategory === null;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onSelectCategory(null);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563] ${
                isActive
                  ? 'bg-[#1B1F25] text-[#F9FAFB] border border-[#2A303A]'
                  : 'text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#15181D] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className={isActive ? 'text-[#F3F4F6]' : 'text-[#8B949E]'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              <span
                className={`ml-2 px-1.5 py-0.5 text-[11px] rounded font-mono tabular-nums ${
                  isActive
                    ? 'bg-[#262B34] text-[#F3F4F6]'
                    : 'bg-[#171A1F] text-[#8B949E]'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Dynamic Category / Language Filters */}
      <div className="mt-7 px-3 flex-1 overflow-y-auto min-h-0">
        <div className="flex items-center justify-between px-3 mb-2">
          <h2 className="text-[12px] font-medium text-[#6E7681]">
            Languages / Tags
          </h2>
          {activeCategory !== null && (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="text-[11px] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {categories.length === 0 ? (
          <p className="px-3 py-2 text-[12px] text-[#6E7681]">
            No categories yet
          </p>
        ) : (
          <div className="space-y-0.5">
            {categories.map((cat) => {
              const isSelected = activeCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => {
                    onSelectCategory(isSelected ? null : cat.name);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563] ${
                    isSelected
                      ? 'bg-[#1B1F25] text-[#F9FAFB] border border-[#2A303A]'
                      : 'text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#15181D] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Hash className="w-3.5 h-3.5 text-[#6E7681] shrink-0" />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span
                    className={`ml-2 px-1.5 py-0.5 text-[11px] rounded font-mono tabular-nums ${
                      isSelected
                        ? 'bg-[#262B34] text-[#F3F4F6]'
                        : 'bg-[#171A1F] text-[#6E7681]'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Profile & App Info + Data Portability Actions */}
      <div className="p-3 border-t border-[#1D2026] space-y-2.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenProfile();
            onCloseMobile();
          }}
          aria-label="Open profile and app info"
          className="w-full text-left p-2.5 rounded-lg bg-[#121417] hover:bg-[#171A20] border border-[#22262C] hover:border-[#323842] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563] group"
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-[#1B1F25] border border-[#2A303A] flex items-center justify-center text-[11.5px] font-semibold font-mono text-[#F3F4F6] shrink-0">
                {getProfileInitials(profile.name)}
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[#F3F4F6] truncate">
                  {profile.name}
                </div>
                <div className="text-[11.5px] text-[#8B949E] truncate">
                  {profile.role}
                </div>
              </div>
            </div>
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#6E7681] group-hover:text-[#D1D5DB] shrink-0 transition-colors" />
          </div>

          <div className="mt-2 pt-2 border-t border-[#1D2026] flex items-center gap-1.5 text-[11px] text-[#6E7681] tabular-nums truncate">
            <span className="text-[#9CA3AF]">DevSnippet</span>
            <span aria-hidden="true">·</span>
            <span>Local Vault</span>
            <span aria-hidden="true">·</span>
            <span>{counts.all} items</span>
          </div>
        </button>

        <div className="space-y-2">
          <button
            type="button"
            onClick={onExportJson}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#121417] hover:bg-[#181B20] border border-[#22262C] hover:border-[#323842] text-[13px] font-medium text-[#D1D5DB] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563]"
          >
            <Upload className="w-4 h-4 text-[#9CA3AF]" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#121417] hover:bg-[#181B20] border border-[#22262C] hover:border-[#323842] text-[13px] font-medium text-[#D1D5DB] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563]"
          >
            <Download className="w-4 h-4 text-[#9CA3AF]" />
            <span>Import JSON</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Import vault JSON file"
        />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
