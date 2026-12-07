import {useEffect, useState} from 'react';
import {Check, Copy, Pencil, Star, Trash2, X} from 'lucide-react';
import {VaultItem} from '../types/vault';
import {HighlightedCodeBlock} from '../utils/syntaxHighlight';
import {getCategoryBadgeClasses, LanguageIcon} from './LanguageIcon';

interface DetailModalProps {
  item: VaultItem | null;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (item: VaultItem) => void;
  onDelete: (item: VaultItem) => void;
  onSelectTag: (tag: string) => void;
}

export function DetailModal({
  item,
  onClose,
  onToggleFavorite,
  onEdit,
  onDelete,
  onSelectTag,
}: DetailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const lineCount = item.content.replace(/\r\n/g, '\n').split('\n').length;
  const formattedDate = new Date(item.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = item.content;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="w-full max-w-3xl bg-[#121417] border border-[#22262C] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#1E2229]">
          <div className="flex items-center gap-3 min-w-0">
            <LanguageIcon category={item.category} type={item.type} className="w-4 h-4" />
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2
                  id="detail-modal-title"
                  className="text-[17px] font-semibold text-[#F3F4F6] truncate"
                >
                  {item.title}
                </h2>
                <span
                  className={`px-2 py-0.5 text-[11px] font-medium rounded-md border whitespace-nowrap ${getCategoryBadgeClasses(
                    item.category,
                    item.type,
                  )}`}
                >
                  {item.category}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2 text-[12px] text-[#6E7681] tabular-nums">
                <span>{item.type === 'prompt' ? 'AI Prompt' : 'Code Snippet'}</span>
                <span aria-hidden="true">·</span>
                <span>Updated {formattedDate}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {lineCount} {lineCount === 1 ? 'line' : 'lines'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              aria-label={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              className={`p-2 rounded-lg transition-colors ${
                item.isFavorite
                  ? 'text-[#EAB308] hover:bg-[#1B1F25]'
                  : 'text-[#6E7681] hover:text-[#D1D5DB] hover:bg-[#1B1F25]'
              }`}
            >
              <Star className="w-4 h-4" fill={item.isFavorite ? 'currentColor' : 'none'} />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              aria-label="Edit item"
              className="p-2 rounded-lg text-[#6E7681] hover:text-[#E5E7EB] hover:bg-[#1B1F25] transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete(item);
              }}
              aria-label="Delete item"
              className="p-2 rounded-lg text-[#6E7681] hover:text-[#F87171] hover:bg-[#1B1F25] transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium border transition-colors whitespace-nowrap ${
                copied
                  ? 'bg-[#132A1F] border-[#22543D] text-[#6EE7B7]'
                  : 'bg-[#181B20] hover:bg-[#20242B] border-[#282D36] text-[#F3F4F6]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#9CA3AF]" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="ml-1 p-2 rounded-lg text-[#6E7681] hover:text-[#F3F4F6] hover:bg-[#1B1F25] transition-colors"
              aria-label="Close detail view"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {item.notes && (
            <p className="text-[13.5px] text-[#9CA3AF] leading-relaxed">{item.notes}</p>
          )}

          {item.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {item.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    onSelectTag(tag);
                    onClose();
                  }}
                  className="px-2 py-0.5 rounded-md text-[12px] font-mono bg-[#171A1F] hover:bg-[#1E2229] border border-[#252A33] text-[#9CA3AF] hover:text-[#E5E7EB] transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          <div className="rounded-lg bg-[#090A0C] border border-[#1D2128] overflow-auto max-h-[55vh]">
            <HighlightedCodeBlock
              content={item.content}
              category={item.category}
              type={item.type}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
