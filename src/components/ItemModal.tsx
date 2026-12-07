import React, {useEffect, useState} from 'react';
import {Code2, Sparkles, X} from 'lucide-react';
import {ItemType, VaultItem, VaultItemInput} from '../types/vault';

interface ItemModalProps {
  isOpen: boolean;
  editingItem: VaultItem | null;
  onClose: () => void;
  onSave: (input: VaultItemInput, existingId?: string) => void;
}

const CODE_CATEGORY_SUGGESTIONS = [
  'React',
  'TypeScript',
  'JavaScript',
  'Python',
  'SQL',
  'Bash',
  'Markdown',
];

const PROMPT_CATEGORY_SUGGESTIONS = ['AI Prompt', 'System Prompt', 'Code Review', 'SQL Prompt'];

export function ItemModal({isOpen, editingItem, onClose, onSave}: ItemModalProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ItemType>('code');
  const [category, setCategory] = useState('React');
  const [tagsText, setTagsText] = useState('');
  const [notes, setNotes] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingItem) {
      setTitle(editingItem.title);
      setType(editingItem.type);
      setCategory(editingItem.category);
      setTagsText(editingItem.tags.join(', '));
      setNotes(editingItem.notes ?? '');
      setContent(editingItem.content);
    } else {
      setTitle('');
      setType('code');
      setCategory('React');
      setTagsText('');
      setNotes('');
      setContent('');
    }
    setError(null);
  }, [isOpen, editingItem]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType: ItemType) => {
    setType(nextType);
    if (!editingItem) {
      if (nextType === 'prompt' && CODE_CATEGORY_SUGGESTIONS.includes(category)) {
        setCategory('AI Prompt');
      } else if (nextType === 'code' && PROMPT_CATEGORY_SUGGESTIONS.includes(category)) {
        setCategory('React');
      }
    }
  };

  const handleContentKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue = `${content.slice(0, start)}  ${content.slice(end)}`;
      setContent(nextValue);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim() || (type === 'prompt' ? 'AI Prompt' : 'TypeScript');

    if (!trimmedTitle) {
      setError('Please enter a title.');
      return;
    }
    if (!content.trim()) {
      setError('Please enter code or prompt content.');
      return;
    }

    const parsedTags = Array.from(
      new Set(
        tagsText
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      ),
    );

    onSave(
      {
        title: trimmedTitle,
        type,
        category: trimmedCategory,
        tags: parsedTags,
        content,
        notes: notes.trim() || undefined,
      },
      editingItem?.id,
    );
    onClose();
  };

  const suggestions =
    type === 'prompt' ? PROMPT_CATEGORY_SUGGESTIONS : CODE_CATEGORY_SUGGESTIONS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
    >
      <div
        className="w-full max-w-2xl bg-[#121417] border border-[#22262C] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2229]">
          <h2 id="item-modal-title" className="text-[16px] font-semibold text-[#F3F4F6]">
            {editingItem ? 'Edit Vault Item' : 'New Vault Item'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#6E7681] hover:text-[#F3F4F6] hover:bg-[#1A1D23] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#2A1519] border border-[#5B2229] text-[13px] text-[#FCA5A5]">
              {error}
            </div>
          )}

          {/* Type Segmented Control */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5">
                Type
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B0C0E] border border-[#22262C]">
                <button
                  type="button"
                  onClick={() => handleTypeChange('code')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-[13px] font-medium transition-colors ${
                    type === 'code'
                      ? 'bg-[#1B1F25] text-[#F9FAFB] border border-[#2C323C]'
                      : 'text-[#8B949E] hover:text-[#D1D5DB] border border-transparent'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Code</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('prompt')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-[13px] font-medium transition-colors ${
                    type === 'prompt'
                      ? 'bg-[#1B1F25] text-[#F9FAFB] border border-[#2C323C]'
                      : 'text-[#8B949E] hover:text-[#D1D5DB] border border-transparent'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Prompt</span>
                </button>
              </div>
            </div>

            {/* Language / Category */}
            <div>
              <label
                htmlFor="item-category"
                className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5"
              >
                Language / Category
              </label>
              <input
                id="item-category"
                type="text"
                list="category-suggestions"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={type === 'prompt' ? 'AI Prompt' : 'React, Python, SQL...'}
                className="w-full h-10 px-3 rounded-lg bg-[#0B0C0E] border border-[#22262C] text-[13.5px] text-[#F3F4F6] placeholder-[#6E7681] focus:outline-none focus:border-[#3A414D]"
              />
              <datalist id="category-suggestions">
                {suggestions.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="item-title"
              className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5"
            >
              Title
            </label>
            <input
              id="item-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'prompt'
                  ? 'e.g., AI Prompt: Architecture Review'
                  : 'e.g., React: useLocalStorage Hook'
              }
              autoFocus
              className="w-full h-10 px-3 rounded-lg bg-[#0B0C0E] border border-[#22262C] text-[13.5px] text-[#F3F4F6] placeholder-[#6E7681] focus:outline-none focus:border-[#3A414D]"
            />
          </div>

          {/* Tags */}
          <div>
            <label
              htmlFor="item-tags"
              className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5"
            >
              Tags <span className="text-[#6E7681] font-normal">(comma-separated)</span>
            </label>
            <input
              id="item-tags"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="react, hooks, typescript"
              className="w-full h-10 px-3 rounded-lg bg-[#0B0C0E] border border-[#22262C] text-[13.5px] font-mono text-[#F3F4F6] placeholder-[#6E7681] focus:outline-none focus:border-[#3A414D]"
            />
          </div>

          {/* Optional Notes */}
          <div>
            <label
              htmlFor="item-notes"
              className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5"
            >
              Notes <span className="text-[#6E7681] font-normal">(optional)</span>
            </label>
            <input
              id="item-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Short summary of when or how to use this..."
              className="w-full h-10 px-3 rounded-lg bg-[#0B0C0E] border border-[#22262C] text-[13.5px] text-[#F3F4F6] placeholder-[#6E7681] focus:outline-none focus:border-[#3A414D]"
            />
          </div>

          {/* Code / Prompt Content */}
          <div>
            <label
              htmlFor="item-content"
              className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5"
            >
              {type === 'prompt' ? 'Prompt Content' : 'Code'}
            </label>
            <textarea
              id="item-content"
              rows={9}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleContentKeyDown}
              spellCheck={type === 'prompt'}
              placeholder={
                type === 'prompt'
                  ? 'Write your prompt template here. Use {{VARIABLE}} for placeholders...'
                  : 'Paste or write your code snippet here...'
              }
              className="w-full p-3.5 rounded-lg bg-[#090A0C] border border-[#22262C] text-[13px] font-mono leading-relaxed text-[#E6EDF3] placeholder-[#4B5563] focus:outline-none focus:border-[#3A414D] resize-y"
            />
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#1E2229]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#181B20] hover:bg-[#20242B] border border-[#282D36] text-[13px] font-medium text-[#D1D5DB] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#F3F4F6] hover:bg-white text-[#0B0C0E] text-[13px] font-semibold transition-colors"
            >
              {editingItem ? 'Save Changes' : 'Save Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
