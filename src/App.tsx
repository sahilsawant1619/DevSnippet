import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Plus, RotateCcw, Search, X} from 'lucide-react';
import {ConfirmModal} from './components/ConfirmModal';
import {DetailModal} from './components/DetailModal';
import {ItemModal} from './components/ItemModal';
import {ProfileModal} from './components/ProfileModal';
import {SearchBar} from './components/SearchBar';
import {CategoryCount, Sidebar} from './components/Sidebar';
import {SnippetCard} from './components/SnippetCard';
import {ToastContainer} from './components/Toast';
import {STARTER_VAULT_ITEMS} from './data/starterData';
import {FilterView, ToastMessage, UserProfile, VaultItem, VaultItemInput} from './types/vault';
import {
  createItemId,
  exportVaultToJson,
  loadUserProfile,
  loadVaultItems,
  parseAndMergeImportJson,
  saveUserProfile,
  saveVaultItems,
} from './utils/storage';

export default function App() {
  const [items, setItems] = useState<VaultItem[]>(() => loadVaultItems());
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [activeView, setActiveView] = useState<FilterView>('all');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<VaultItem | null>(null);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [pendingDeleteItem, setPendingDeleteItem] = useState<VaultItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const pushToast = useCallback((kind: ToastMessage['kind'], text: string) => {
    const id = createItemId();
    setToasts((prev) => [...prev, {id, kind, text}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    saveVaultItems(items);
  }, [items]);

  // Global Cmd+K / Ctrl+K shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Live counts for sidebar type filters
  const counts = useMemo(() => {
    let code = 0;
    let prompt = 0;
    let favorites = 0;
    for (const item of items) {
      if (item.type === 'code') code += 1;
      if (item.type === 'prompt') prompt += 1;
      if (item.isFavorite) favorites += 1;
    }
    return {
      all: items.length,
      code,
      prompt,
      favorites,
    };
  }, [items]);

  // Dynamic category/language counts generated from saved items
  const categories = useMemo<CategoryCount[]>(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const cat = item.category.trim();
      if (cat) {
        map.set(cat, (map.get(cat) ?? 0) + 1);
      }
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({name, count}))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [items]);

  // Filtered items matching view, category, tag, and search query
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (activeView === 'code' && item.type !== 'code') return false;
      if (activeView === 'prompt' && item.type !== 'prompt') return false;
      if (activeView === 'favorites' && !item.isFavorite) return false;

      if (activeCategory && item.category.toLowerCase() !== activeCategory.toLowerCase()) {
        return false;
      }

      if (activeTag && !item.tags.includes(activeTag)) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        item.title,
        item.category,
        item.notes ?? '',
        item.content,
        ...item.tags,
      ]
        .join('\n')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [items, activeView, activeCategory, activeTag, searchQuery]);

  const expandedItem = useMemo(
    () => (expandedItemId ? items.find((i) => i.id === expandedItemId) ?? null : null),
    [items, expandedItemId],
  );

  const handleOpenNewModal = () => {
    setEditingItem(null);
    setIsItemModalOpen(true);
  };

  const handleEditItem = (item: VaultItem) => {
    setEditingItem(item);
    setIsItemModalOpen(true);
  };

  const handleSaveItem = (input: VaultItemInput, existingId?: string) => {
    const now = new Date().toISOString();
    if (existingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === existingId
            ? {
                ...item,
                ...input,
                updatedAt: now,
              }
            : item,
        ),
      );
      pushToast('success', `Updated "${input.title}"`);
    } else {
      const created: VaultItem = {
        id: createItemId(),
        ...input,
        isFavorite: false,
        createdAt: now,
        updatedAt: now,
      };
      setItems((prev) => [created, ...prev]);
      pushToast('success', `Saved "${input.title}"`);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? {...item, isFavorite: !item.isFavorite} : item,
      ),
    );
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteItem) return;
    const deletedTitle = pendingDeleteItem.title;
    setItems((prev) => prev.filter((item) => item.id !== pendingDeleteItem.id));
    if (expandedItemId === pendingDeleteItem.id) {
      setExpandedItemId(null);
    }
    setPendingDeleteItem(null);
    pushToast('info', `Deleted "${deletedTitle}"`);
  };

  const handleExportJson = () => {
    exportVaultToJson(items);
    pushToast('success', `Exported ${items.length} vault ${items.length === 1 ? 'item' : 'items'}`);
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const result = parseAndMergeImportJson(text, items);
      setItems(result.items);
      const parts: string[] = [];
      if (result.addedCount > 0) parts.push(`${result.addedCount} added`);
      if (result.updatedCount > 0) parts.push(`${result.updatedCount} updated`);
      pushToast('success', `Imported JSON (${parts.join(', ')})`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to import the selected JSON file.';
      pushToast('error', message);
    }
  };

  const handleSelectTag = (tag: string) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
  };

  const handleClearFilters = () => {
    setActiveView('all');
    setActiveCategory(null);
    setActiveTag(null);
    setSearchQuery('');
  };

  const handleRestoreStarters = () => {
    setItems(STARTER_VAULT_ITEMS);
    handleClearFilters();
    pushToast('success', 'Restored 4 starter items');
  };

  const handleSaveProfile = (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    saveUserProfile(nextProfile);
    pushToast('success', 'Profile updated');
  };

  const hasActiveFilters =
    activeView !== 'all' ||
    activeCategory !== null ||
    activeTag !== null ||
    searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex bg-[#0B0C0E] text-[#F3F4F6]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        counts={counts}
        categories={categories}
        onExportJson={handleExportJson}
        onImportFile={handleImportFile}
        profile={profile}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <SearchBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          inputRef={searchInputRef}
          onOpenNewModal={handleOpenNewModal}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-7 py-6">
          {/* Active filter indicator bar when category, tag, or search is applied */}
          {(activeCategory !== null || activeTag !== null) && (
            <div className="mb-5 flex flex-wrap items-center gap-2 text-[12.5px] text-[#9CA3AF]">
              <span>Filtered by:</span>
              {activeCategory && (
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#16191E] border border-[#262B34] text-[#E5E7EB] hover:bg-[#1E2229] transition-colors"
                >
                  <span>Category: {activeCategory}</span>
                  <X className="w-3 h-3 text-[#6E7681]" />
                </button>
              )}
              {activeTag && (
                <button
                  type="button"
                  onClick={() => setActiveTag(null)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#16191E] border border-[#262B34] text-[#E5E7EB] hover:bg-[#1E2229] font-mono transition-colors"
                >
                  <span>#{activeTag}</span>
                  <X className="w-3 h-3 text-[#6E7681]" />
                </button>
              )}
              <button
                type="button"
                onClick={handleClearFilters}
                className="ml-1 text-[12px] text-[#6E7681] hover:text-[#D1D5DB] transition-colors"
              >
                Reset all
              </button>
            </div>
          )}

          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
              {filteredItems.map((item) => (
                <SnippetCard
                  key={item.id}
                  item={item}
                  activeTag={activeTag}
                  onToggleFavorite={handleToggleFavorite}
                  onEdit={handleEditItem}
                  onDelete={setPendingDeleteItem}
                  onExpand={(selected) => setExpandedItemId(selected.id)}
                  onSelectTag={handleSelectTag}
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            /* Empty Vault State */
            <div className="flex flex-col items-center justify-center text-center py-20 px-4 border border-dashed border-[#22262C] rounded-xl bg-[#101215]">
              <h2 className="text-[16px] font-semibold text-[#F3F4F6]">
                Your vault is empty
              </h2>
              <p className="mt-1.5 text-[13.5px] text-[#8B949E] max-w-md">
                Save reusable code snippets or structured AI prompts locally, or restore the starter templates.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenNewModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F3F4F6] hover:bg-white text-[#0B0C0E] text-[13px] font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Item</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestoreStarters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16191E] hover:bg-[#1E2229] border border-[#262B34] text-[#D1D5DB] text-[13px] font-medium transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Starter Items</span>
                </button>
              </div>
            </div>
          ) : (
            /* Empty Filtered / Search State */
            <div className="flex flex-col items-center justify-center text-center py-20 px-4 border border-[#22262C] rounded-xl bg-[#101215]">
              <Search className="w-6 h-6 text-[#6E7681] mb-3" />
              <h2 className="text-[15px] font-semibold text-[#F3F4F6]">
                No matching snippets or prompts
              </h2>
              <p className="mt-1 text-[13px] text-[#8B949E] max-w-md">
                Try adjusting your search query or clearing the active category and tag filters.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#16191E] hover:bg-[#1E2229] border border-[#262B34] text-[13px] font-medium text-[#E5E7EB] transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </main>
      </div>

      <ItemModal
        isOpen={isItemModalOpen}
        editingItem={editingItem}
        onClose={() => {
          setIsItemModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />

      <DetailModal
        item={expandedItem}
        onClose={() => setExpandedItemId(null)}
        onToggleFavorite={handleToggleFavorite}
        onEdit={handleEditItem}
        onDelete={setPendingDeleteItem}
        onSelectTag={handleSelectTag}
      />

      <ConfirmModal
        isOpen={pendingDeleteItem !== null}
        title="Delete Vault Item"
        message={
          pendingDeleteItem
            ? `Are you sure you want to delete "${pendingDeleteItem.title}"? This action cannot be undone.`
            : ''
        }
        onCancel={() => setPendingDeleteItem(null)}
        onConfirm={handleConfirmDelete}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        profile={profile}
        counts={counts}
        onClose={() => setIsProfileModalOpen(false)}
        onSaveProfile={handleSaveProfile}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
