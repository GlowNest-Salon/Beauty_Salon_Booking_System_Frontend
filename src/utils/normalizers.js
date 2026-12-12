/**
 * Convert a display name into a URL/API-safe slug.
 */
export function slugify(value = '', separator = '-') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._\s-]+/g, '')
    .replace(/[\s_-]+/g, separator)
    .replace(new RegExp(`^\\${separator}+|\\${separator}+$`, 'g'), '');
}

/**
 * Derive a readable category label when a permission uses dot/colon notation.
 */
function inferCategoryFromSlug(slugOrName) {
  if (!slugOrName || typeof slugOrName !== 'string') return 'General';
  const separatorMatch = slugOrName.match(/^([a-zA-Z0-9_-]+)[.:/]/);
  if (!separatorMatch) return 'General';
  const raw = separatorMatch[1].replace(/[-_]/g, ' ');
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

/**
 * Normalize a Laravel Permission payload into a consistent UI shape.
 */
export function normalizePermission(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const slug = raw.slug || raw.key || raw.name || '';
  const name = raw.display_name || raw.label || raw.name || slug;
  const category =
    raw.category ||
    raw.group ||
    raw.module ||
    inferCategoryFromSlug(slug || name);

  return {
    id: raw.id,
    name: String(name),
    slug: String(slug),
    category: String(category),
    description: raw.description || '',
    guardName: raw.guard_name || 'web',
    createdAt: raw.created_at || null,
    updatedAt: raw.updated_at || null,
  };
}

/**
 * Normalize a Laravel Role payload into a consistent UI shape.
 */
export function normalizeRole(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const normalizedPermissions = Array.isArray(raw.permissions)
    ? raw.permissions.map(normalizePermission).filter(Boolean)
    : [];

  const permissionIds = Array.isArray(raw.permission_ids)
    ? raw.permission_ids
    : normalizedPermissions.map((perm) => perm.id);

  let status = 'active';
  if (typeof raw.status === 'string') {
    status = raw.status.toLowerCase() === 'inactive' ? 'inactive' : 'active';
  } else if (typeof raw.is_active === 'boolean') {
    status = raw.is_active ? 'active' : 'inactive';
  }

  return {
    id: raw.id,
    name: raw.name || '',
    slug: raw.slug || slugify(raw.name || ''),
    description: raw.description || '',
    status,
    guardName: raw.guard_name || 'web',
    usersCount:
      typeof raw.users_count === 'number'
        ? raw.users_count
        : typeof raw.usersCount === 'number'
          ? raw.usersCount
          : null,
    permissionsCount:
      typeof raw.permissions_count === 'number'
        ? raw.permissions_count
        : permissionIds.length,
    permissions: normalizedPermissions,
    permissionIds,
    createdAt: raw.created_at || null,
    updatedAt: raw.updated_at || null,
  };
}

/**
 * Extract an array + Laravel pagination metadata from varying response envelopes.
 */
export function extractCollection(response, resourceKey) {
  if (!response) {
    return { items: [], meta: null };
  }

  if (Array.isArray(response)) {
    return { items: response, meta: null };
  }

  const items = Array.isArray(response.data)
    ? response.data
    : resourceKey && Array.isArray(response[resourceKey])
      ? response[resourceKey]
      : Array.isArray(response.items)
        ? response.items
        : [];

  const metaSource = response.meta || response;
  const hasPagination =
    typeof metaSource.current_page === 'number' ||
    typeof metaSource.last_page === 'number' ||
    typeof metaSource.total === 'number';

  const meta = hasPagination
    ? {
        currentPage: metaSource.current_page ?? 1,
        lastPage: metaSource.last_page ?? 1,
        perPage: metaSource.per_page ?? (items.length || 10),
        total: metaSource.total ?? items.length,
        from: metaSource.from ?? (items.length > 0 ? 1 : 0),
        to: metaSource.to ?? items.length,
      }
    : null;

  return { items, meta };
}

/**
 * Extract a single resource item from a Laravel API Resource envelope.
 */
export function extractItem(response, resourceKey) {
  if (!response) return null;
  if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
    return response.data;
  }
  if (resourceKey && response[resourceKey] && typeof response[resourceKey] === 'object') {
    return response[resourceKey];
  }
  return response;
}

/**
 * Format ISO date strings cleanly for tables and detail modals.
 */
export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
