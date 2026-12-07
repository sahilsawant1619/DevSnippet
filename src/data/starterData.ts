import {VaultItem} from '../types/vault';

export const STARTER_VAULT_ITEMS: VaultItem[] = [
  {
    id: 'starter-react-debounced-hook',
    title: 'React: useDebouncedValue Hook',
    type: 'code',
    category: 'React',
    tags: ['react', 'hooks', 'typescript'],
    notes: 'Debounces rapidly changing values such as search queries before firing API requests.',
    content: `import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}`,
    isFavorite: true,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'starter-postgres-top-users',
    title: 'PostgreSQL: Top Customers by Spend',
    type: 'code',
    category: 'SQL',
    tags: ['postgresql', 'aggregation', 'reporting'],
    notes: 'Aggregates completed orders per user over the last 90 days using safe NULL handling.',
    content: `SELECT
  u.id,
  u.email,
  COUNT(o.id) AS total_orders,
  COALESCE(SUM(o.total_cents), 0) / 100.0 AS revenue_usd
FROM users u
LEFT JOIN orders o
  ON o.user_id = u.id
  AND o.status = 'completed'
  AND o.created_at >= NOW() - INTERVAL '90 days'
GROUP BY u.id, u.email
ORDER BY revenue_usd DESC, total_orders DESC
LIMIT 10;`,
    isFavorite: false,
    createdAt: '2026-12-02T11:30:00.000Z',
    updatedAt: '2026-12-02T11:30:00.000Z',
  },
  {
    id: 'starter-prompt-code-review',
    title: 'AI Prompt: Code Review',
    type: 'prompt',
    category: 'AI Prompt',
    tags: ['prompt', 'code-review', 'security'],
    notes: 'Structured senior-engineer review checklist focusing on correctness, security, and maintainability.',
    content: `Review the following code as a staff software engineer. Organize your findings by severity (Critical, Major, Minor) and evaluate:

1. Correctness & Edge Cases:
   - Null/undefined handling, race conditions, and boundary inputs.
2. Security & Data Integrity:
   - Injection vectors, unsafe deserialization, auth/permission gaps.
3. Performance & Complexity:
   - Unnecessary re-renders, N+1 queries, memory leaks, or blocking I/O.
4. Maintainability:
   - Clearer naming, type safety improvements, and concrete refactored examples.

Code to review:
\`\`\`
{{PASTE_CODE_HERE}}
\`\`\``,
    isFavorite: true,
    createdAt: '2026-12-03T09:15:00.000Z',
    updatedAt: '2026-12-03T09:15:00.000Z',
  },
  {
    id: 'starter-prompt-sql-schema',
    title: 'AI Prompt: SQL Schema Generator',
    type: 'prompt',
    category: 'AI Prompt',
    tags: ['prompt', 'postgresql', 'schema'],
    notes: 'Generates production-ready PostgreSQL DDL with foreign keys, constraints, and composite indexes.',
    content: `Design a normalized PostgreSQL schema for the domain described below. Output valid SQL DDL and follow these rules:

- Use UUID primary keys (gen_random_uuid()) or BIGINT GENERATED ALWAYS AS IDENTITY.
- Enforce NOT NULL, CHECK constraints, and explicit ON DELETE foreign key rules.
- Include TIMESTAMPTZ created_at and updated_at audit columns.
- Add B-tree or partial indexes tailored to the main query patterns.
- Provide brief inline comments explaining trade-offs or denormalization choices.

Domain requirements:
{{DESCRIBE_ENTITIES_AND_QUERIES}}`,
    isFavorite: false,
    createdAt: '2026-12-04T14:45:00.000Z',
    updatedAt: '2026-12-04T14:45:00.000Z',
  },
];
