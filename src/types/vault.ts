export type ItemType = 'code' | 'prompt';

export type FilterView = 'all' | 'code' | 'prompt' | 'favorites';

export interface VaultItem {
  id: string;
  title: string;
  type: ItemType;
  category: string;
  tags: string[];
  content: string;
  notes?: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VaultItemInput {
  title: string;
  type: ItemType;
  category: string;
  tags: string[];
  content: string;
  notes?: string;
}

export interface ExportPayload {
  app: 'DevSnippet';
  version: 1;
  exportedAt: string;
  items: VaultItem[];
}

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error' | 'info';
  text: string;
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
}

