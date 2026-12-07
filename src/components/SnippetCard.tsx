import {useState} from 'react';
import {Check, Copy, Maximize2, Pencil, Star, Trash2} from 'lucide-react';
import {VaultItem} from '../types/vault';
import {HighlightedCodeBlock} from '../utils/syntaxHighlight';
import {getCategoryBadgeClasses, LanguageIcon} from './LanguageIcon';

interface SnippetCardProps {
  item: VaultItem;
  activeTag: string | null;
  onToggleFavorite: (id: string) => void;
  onEdit: (item: VaultItem) => void;
  onDelete: (item: VaultItem) => void;
  onExpand: (item: VaultItem) => void;
  onSelectTag: (tag: string) => void;
}

const PREVIEW_MAX_LINES = 8;

export function SnippetCard({
  item,
  activeTag,
  onToggleFavorite,
  onEdit,
  onDelete,
  onExpand,
  onSelectTag,
}: SnippetCardProps) {
  const [copied, setCopied] = useState(false);

  const lineCount = item.content.replace(/\r\n/g, '\n').split('\n').length;
  const isTruncated = lineCount > PREVIEW_MAX_LINES;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy method if clipboard permission is restricted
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
    <article className="bg-[#121417] border border-[#22262C] hover:border-[#303640] rounded-xl p-5 flex flex-col gap-3.5 transition-colors duration-150">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <LanguageIcon category={item.category} type={item.type} className="w-4 h-4" />
          <h3 className="text-[15px] font-semibold text-[#F3F4F6] truncate">
            {item.title}
          </h3>
          <span
            className={`px-2 py-0.5 text-[11px] font-medium rounded-md border whitespace-nowrap shrink-0 ${getCategoryBadgeClasses(
              item.category,
              item.type,
            )}`}
          >
            {item.category}
          </span>
        </div>

        {/* Card Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-label={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            title={item.isFavorite ? 'Unfavorite' : 'Favorite'}
            className={`p-1.5 rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563] ${
              item.isFavorite
                ? 'text-[#EAB308] hover:bg-[#1D2026]'
                : 'text-[#6E7681] hover:text-[#D1D5DB] hover:bg-[#1D2026]'
            }`}
          >
            <Star
              className="w-4 h-4"
              fill={item.isFavorite ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.title}`}
            title="Edit"
            className="p-1.5 rounded-md text-[#6E7681] hover:text-[#E5E7EB] hover:bg-[#1D2026] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563]"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(item)}
            aria-label={`Delete ${item.title}`}
            title="Delete"
            className="p-1.5 rounded-md text-[#6E7681] hover:text-[#F87171] hover:bg-[#1D2026] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563]"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`ml-1 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563] ${
              copied
                ? 'bg-[#132A1F] border-[#22543D] text-[#6EE7B7]'
                : 'bg-[#181B20] hover:bg-[#20242B] border-[#282D36] text-[#E5E7EB]'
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
        </div>
      </div>

      {/* Description / Notes */}
      {item.notes && (
        <p className="text-[13px] text-[#9CA3AF] leading-relaxed line-clamp-2">
          {item.notes}
        </p>
      )}

      {/* Interactive Tag Filters */}
      {item.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {item.tags.map((tag) => {
            const isTagActive = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag(tag)}
                className={`px-2 py-0.5 rounded-md text-[11.5px] font-mono border transition-colors duration-150 whitespace-nowrap ${
                  isTagActive
                    ? 'bg-[#1E293B] border-[#38BDF8]/40 text-[#E0F2FE]'
                    : 'bg-[#171A1F] hover:bg-[#1E2229] border-[#252A33] text-[#9CA3AF] hover:text-[#E5E7EB]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}

      {/* Code / Prompt Block */}
      <div className="mt-auto rounded-lg bg-[#090A0C] border border-[#1D2128] overflow-hidden">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onExpand(item)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onExpand(item);
            }
          }}
          aria-label={`Expand ${item.title}`}
          className="cursor-pointer hover:bg-[#0D0F13] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4B5563]"
        >
          <HighlightedCodeBlock
            content={item.content}
            category={item.category}
            type={item.type}
            maxLines={PREVIEW_MAX_LINES}
          />
        </div>

        {/* Subtle bottom footer for Expand */}
        <div className="flex items-center justify-between px-3.5 py-2 border-t border-[#181B21] bg-[#0B0D10]">
          <span className="text-[11px] font-mono text-[#6E7681] tabular-nums">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            {isTruncated ? ` · showing first ${PREVIEW_MAX_LINES}` : ''}
          </span>
          <button
            type="button"
            onClick={() => onExpand(item)}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors whitespace-nowrap"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Expand</span>
          </button>
        </div>
      </div>
    </article>
  );
}
