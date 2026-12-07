import {STARTER_VAULT_ITEMS} from '../data/starterData';
import {ExportPayload, ItemType, UserProfile, VaultItem} from '../types/vault';

const STORAGE_KEY = 'devsnippet_vault_v1';
const PROFILE_STORAGE_KEY = 'devsnippet_profile_v1';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Developer',
  role: 'Software Engineer',
  email: 'local@devsnippet',
};

export function createItemId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeItemType(rawType: unknown): ItemType {
  return rawType === 'prompt' ? 'prompt' : 'code';
}

function normalizeTags(rawTags: unknown): string[] {
  if (!Array.isArray(rawTags)) {
    return [];
  }
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const tag of rawTags) {
    if (typeof tag === 'string') {
      const normalized = tag.trim().toLowerCase();
      if (normalized && !seen.has(normalized)) {
        seen.add(normalized);
        cleaned.push(normalized);
      }
    }
  }
  return cleaned;
}

export function sanitizeVaultItem(raw: unknown): VaultItem | null {
  if (!isRecord(raw)) {
    return null;
  }

  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const content = typeof raw.content === 'string' ? raw.content : '';
  if (!title || !content.trim()) {
    return null;
  }

  const type = normalizeItemType(raw.type);
  const rawCategory = typeof raw.category === 'string' ? raw.category.trim() : '';
  const category = rawCategory || (type === 'prompt' ? 'AI Prompt' : 'TypeScript');
  const notes = typeof raw.notes === 'string' && raw.notes.trim() ? raw.notes.trim() : undefined;
  const now = new Date().toISOString();

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : createItemId(),
    title,
    type,
    category,
    tags: normalizeTags(raw.tags),
    content,
    notes,
    isFavorite: Boolean(raw.isFavorite),
    createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : now,
  };
}

export function loadVaultItems(): VaultItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      saveVaultItems(STARTER_VAULT_ITEMS);
      return STARTER_VAULT_ITEMS;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return STARTER_VAULT_ITEMS;
    }

    const sanitized: VaultItem[] = [];
    for (const entry of parsed) {
      const item = sanitizeVaultItem(entry);
      if (item) {
        sanitized.push(item);
      }
    }
    return sanitized;
  } catch {
    return STARTER_VAULT_ITEMS;
  }
}

export function saveVaultItems(items: VaultItem[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function exportVaultToJson(items: VaultItem[]): void {
  const payload: ExportPayload = {
    app: 'DevSnippet',
    version: 1,
    exportedAt: new Date().toISOString(),
    items,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.download = `devsnippet-vault-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface ImportResult {
  items: VaultItem[];
  addedCount: number;
  updatedCount: number;
}

export function parseAndMergeImportJson(
  jsonText: string,
  existingItems: VaultItem[],
): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }

  let candidateList: unknown[] | null = null;
  if (Array.isArray(parsed)) {
    candidateList = parsed;
  } else if (isRecord(parsed) && Array.isArray(parsed.items)) {
    candidateList = parsed.items;
  }

  if (!candidateList) {
    throw new Error('Expected a JSON array or a DevSnippet export file with an "items" array.');
  }

  const validIncoming: VaultItem[] = [];
  for (const entry of candidateList) {
    const sanitized = sanitizeVaultItem(entry);
    if (sanitized) {
      validIncoming.push(sanitized);
    }
  }

  if (validIncoming.length === 0) {
    throw new Error('No valid snippets or prompts were found in the imported file.');
  }

  const byId = new Map<string, VaultItem>();
  for (const item of existingItems) {
    byId.set(item.id, item);
  }

  let addedCount = 0;
  let updatedCount = 0;

  for (const incoming of validIncoming) {
    if (byId.has(incoming.id)) {
      updatedCount += 1;
    } else {
      addedCount += 1;
    }
    byId.set(incoming.id, incoming);
  }

  const merged = Array.from(byId.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );

  return {
    items: merged,
    addedCount,
    updatedCount,
  };
}

export function loadUserProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_USER_PROFILE;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return DEFAULT_USER_PROFILE;
    }
    return {
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name.trim()
          : DEFAULT_USER_PROFILE.name,
      role:
        typeof parsed.role === 'string' && parsed.role.trim()
          ? parsed.role.trim()
          : DEFAULT_USER_PROFILE.role,
      email:
        typeof parsed.email === 'string' && parsed.email.trim()
          ? parsed.email.trim()
          : DEFAULT_USER_PROFILE.email,
    };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): boolean {
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

