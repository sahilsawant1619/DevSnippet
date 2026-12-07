import React, {useEffect, useState} from 'react';
import {Code2, HardDrive, Keyboard, User, X} from 'lucide-react';
import {UserProfile} from '../types/vault';

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  counts: {
    all: number;
    code: number;
    prompt: number;
    favorites: number;
  };
  onClose: () => void;
  onSaveProfile: (next: UserProfile) => void;
}

export function getProfileInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'DV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileModal({
  isOpen,
  profile,
  counts,
  onClose,
  onSaveProfile,
}: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [email, setEmail] = useState(profile.email);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(profile.name);
    setRole(profile.role);
    setEmail(profile.email);
    setError(null);
  }, [isOpen, profile]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a display name.');
      return;
    }

    onSaveProfile({
      name: trimmedName,
      role: role.trim() || 'Developer',
      email: email.trim() || 'local@devsnippet',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="w-full max-w-lg bg-[#121417] border border-[#22262C] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2229]">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-[#9CA3AF]" />
            <h2 id="profile-modal-title" className="text-[16px] font-semibold text-[#F3F4F6]">
              Profile &amp; App Info
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#6E7681] hover:text-[#F3F4F6] hover:bg-[#1A1D23] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* App Information Section */}
          <section aria-label="About DevSnippet" className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#171A20] border border-[#262B34] text-[#F3F4F6] shrink-0">
                <Code2 className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-[14px] font-semibold text-[#F3F4F6]">DevSnippet</h3>
                <p className="text-[12px] text-[#8B949E]">
                  Minimalist developer vault for code snippets and AI prompts
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-lg bg-[#0E1013] border border-[#1E2229] space-y-1">
                <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#8B949E]">
                  <HardDrive className="w-3.5 h-3.5 text-[#6E7681]" />
                  <span>Local Storage</span>
                </div>
                <p className="text-[12.5px] text-[#E5E7EB] tabular-nums">
                  {counts.all} items · {counts.code} code · {counts.prompt} prompts
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#0E1013] border border-[#1E2229] space-y-1">
                <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#8B949E]">
                  <Keyboard className="w-3.5 h-3.5 text-[#6E7681]" />
                  <span>Shortcuts</span>
                </div>
                <p className="text-[12.5px] text-[#E5E7EB]">
                  Cmd/Ctrl+K search · Tab indent
                </p>
              </div>
            </div>
          </section>

          <div className="border-t border-[#1E2229]" />

          {/* User Profile Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#1B1F25] border border-[#2A303A] flex items-center justify-center text-[13px] font-semibold font-mono text-[#F3F4F6] shrink-0">
                {getProfileInitials(name)}
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-[#F3F4F6]">User Profile</h3>
                <p className="text-[12px] text-[#8B949E]">
                  Stored locally in your browser
                </p>
              </div>
            </div>

            {error && (
              <div className="px-3.5 py-2 rounded-lg bg-[#2A1519] border border-[#5B2229] text-[12.5px] text-[#FCA5A5]">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="profile-name"
                className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5"
              >
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sahil Sawant"
                className="w-full h-10 px-3 rounded-lg bg-[#0B0C0E] border border-[#22262C] text-[13.5px] text-[#F3F4F6] placeholder-[#6E7681] focus:outline-none focus:border-[#3A414D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="profile-role"
                  className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5"
                >
                  Role / Title
                </label>
                <input
                  id="profile-role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Software Engineer"
                  className="w-full h-10 px-3 rounded-lg bg-[#0B0C0E] border border-[#22262C] text-[13.5px] text-[#F3F4F6] placeholder-[#6E7681] focus:outline-none focus:border-[#3A414D]"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="block text-[12px] font-medium text-[#9CA3AF] mb-1.5"
                >
                  Email or Handle
                </label>
                <input
                  id="profile-email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full h-10 px-3 rounded-lg bg-[#0B0C0E] border border-[#22262C] text-[13.5px] text-[#F3F4F6] placeholder-[#6E7681] focus:outline-none focus:border-[#3A414D]"
                />
              </div>
            </div>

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
                Save Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
