import {Code2, Database, FileText, Sparkles, Terminal} from 'lucide-react';
import {ItemType} from '../types/vault';

interface LanguageIconProps {
  category: string;
  type: ItemType;
  className?: string;
}

export function LanguageIcon({category, type, className = 'w-5 h-5'}: LanguageIconProps) {
  const normalized = category.trim().toLowerCase();

  if (type === 'prompt' || normalized.includes('prompt')) {
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#1A1D24] border border-[#282D37] text-[#C4B5FD] shrink-0">
        <Sparkles className={className} />
      </span>
    );
  }

  if (normalized.includes('react')) {
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#112233] border border-[#1E3A5F] text-[#61DAFB] shrink-0">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
        </svg>
      </span>
    );
  }

  if (normalized.includes('sql') || normalized.includes('postgres')) {
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#141D2E] border border-[#243452] text-[#60A5FA] shrink-0">
        <Database className={className} />
      </span>
    );
  }

  if (normalized.includes('python') || normalized === 'py') {
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#14261E] border border-[#214031] text-[#4ADE80] shrink-0">
        <Code2 className={className} />
      </span>
    );
  }

  if (normalized.includes('bash') || normalized.includes('shell') || normalized === 'sh') {
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#1B1E23] border border-[#2C313A] text-[#D1D5DB] shrink-0">
        <Terminal className={className} />
      </span>
    );
  }

  if (normalized.includes('markdown') || normalized === 'md') {
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#1B1E23] border border-[#2C313A] text-[#9CA3AF] shrink-0">
        <FileText className={className} />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#152030] border border-[#24364F] text-[#79C0FF] shrink-0">
      <Code2 className={className} />
    </span>
  );
}

export function getCategoryBadgeClasses(category: string, type: ItemType): string {
  const normalized = category.trim().toLowerCase();

  if (type === 'prompt' || normalized.includes('prompt')) {
    return 'bg-[#201D33] text-[#C4B5FD] border-[#322C52]';
  }
  if (normalized.includes('react') || normalized.includes('typescript')) {
    return 'bg-[#13253B] text-[#79C0FF] border-[#1F3A5C]';
  }
  if (normalized.includes('python')) {
    return 'bg-[#132A1F] text-[#6EE7B7] border-[#1E4332]';
  }
  if (normalized.includes('sql') || normalized.includes('postgres')) {
    return 'bg-[#192138] text-[#93C5FD] border-[#273558]';
  }
  if (normalized.includes('javascript') || normalized === 'js') {
    return 'bg-[#2B2412] text-[#FCD34D] border-[#45391B]';
  }
  return 'bg-[#1A1D23] text-[#D1D5DB] border-[#2A2F38]';
}
