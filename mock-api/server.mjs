import http from 'node:http';

const PORT = Number(process.env.MOCK_API_PORT || 8000);

let nextPermissionId = 17;
let nextRoleId = 9;

let permissions = [
  { id: 1, name: 'View Appointments', slug: 'appointments.view', category: 'Appointments', description: 'View salon booking calendar and appointment details.', guard_name: 'web' },
  { id: 2, name: 'Create Appointments', slug: 'appointments.create', category: 'Appointments', description: 'Book new client appointments and assign stylists.', guard_name: 'web' },
  { id: 3, name: 'Reschedule Appointments', slug: 'appointments.update', category: 'Appointments', description: 'Modify appointment times, services, or assigned staff.', guard_name: 'web' },
  { id: 4, name: 'Cancel Appointments', slug: 'appointments.cancel', category: 'Appointments', description: 'Cancel bookings and release stylist time slots.', guard_name: 'web' },

  { id: 5, name: 'View Services', slug: 'services.view', category: 'Salon Services', description: 'Browse treatment catalog, durations, and pricing.', guard_name: 'web' },
  { id: 6, name: 'Manage Services', slug: 'services.manage', category: 'Salon Services', description: 'Create, edit, and archive salon service offerings.', guard_name: 'web' },

  { id: 7, name: 'View Staff Profiles', slug: 'staff.view', category: 'Staff & Stylists', description: 'Access stylist rosters, specialties, and schedules.', guard_name: 'web' },
  { id: 8, name: 'Manage Staff Schedules', slug: 'staff.schedules', category: 'Staff & Stylists', description: 'Set working shifts, time off, and chair availability.', guard_name: 'web' },
  { id: 9, name: 'Manage Staff Accounts', slug: 'staff.manage', category: 'Staff & Stylists', description: 'Invite, edit, or deactivate salon team members.', guard_name: 'web' },

  { id: 10, name: 'View Clients', slug: 'clients.view', category: 'Clients & CRM', description: 'View client profiles, visit history, and notes.', guard_name: 'web' },
  { id: 11, name: 'Manage Clients', slug: 'clients.manage', category: 'Clients & CRM', description: 'Create and update client preferences and loyalty records.', guard_name: 'web' },

  { id: 12, name: 'Process Checkout', slug: 'billing.checkout', category: 'Billing & POS', description: 'Collect payments, apply discounts, and issue receipts.', guard_name: 'web' },
  { id: 13, name: 'View Revenue Reports', slug: 'billing.reports', category: 'Billing & POS', description: 'Inspect daily sales summaries and stylist commissions.', guard_name: 'web' },

  { id: 14, name: 'View Roles & Permissions', slug: 'rbac.view', category: 'Access Control', description: 'Inspect role definitions and assigned capabilities.', guard_name: 'web' },
  { id: 15, name: 'Manage Roles', slug: 'rbac.roles', category: 'Access Control', description: 'Create, edit, activate, or remove access roles.', guard_name: 'web' },
  { id: 16, name: 'Manage Permissions', slug: 'rbac.permissions', category: 'Access Control', description: 'Create permissions and assign capabilities to roles.', guard_name: 'web' },
];

let roles = [
  {
    id: 1,
    name: 'Super Admin',
    slug: 'super-admin',
    description: 'Unrestricted governance across all salon locations, billing, and access control.',
    status: 'active',
    guard_name: 'web',
    permissionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    updated_at: '2026-12-01T09:00:00Z',
  },
  {
    id: 2,
    name: 'Salon Manager',
    slug: 'salon-manager',
    description: 'Oversees daily appointments, service catalog, staff scheduling, and revenue reports.',
    status: 'active',
    guard_name: 'web',
    permissionIds: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14],
    updated_at: '2026-12-02T14:30:00Z',
  },
  {
    id: 3,
    name: 'Front Desk Receptionist',
    slug: 'front-desk-receptionist',
    description: 'Handles client check-in, appointment booking, rescheduling, and POS checkout.',
    status: 'active',
    guard_name: 'web',
    permissionIds: [1, 2, 3, 4, 5, 7, 10, 11, 12],
    updated_at: '2026-12-03T11:15:00Z',
  },
  {
    id: 4,
    name: 'Senior Stylist',
    slug: 'senior-stylist',
    description: 'Views personal bookings, client formula notes, and treatment menu.',
    status: 'active',
    guard_name: 'web',
    permissionIds: [1, 3, 5, 7, 10],
    updated_at: '2026-12-04T08:45:00Z',
  },
  {
    id: 5,
    name: 'Esthetician',
    slug: 'esthetician',
    description: 'Accesses skincare appointments, service durations, and client consultation notes.',
    status: 'active',
    guard_name: 'web',
    permissionIds: [1, 5, 10],
    updated_at: '2026-12-04T16:10:00Z',
  },
  {
    id: 6,
    name: 'Nail Specialist',
    slug: 'nail-specialist',
    description: 'Views assigned manicure/pedicure bookings and service details.',
    status: 'active',
    guard_name: 'web',
    permissionIds: [1, 5, 10],
    updated_at: '2026-12-05T10:20:00Z',
  },
  {
    id: 7,
    name: 'Seasonal Intern',
    slug: 'seasonal-intern',
    description: 'Temporary read-only training role with limited schedule visibility.',
    status: 'inactive',
    guard_name: 'web',
    permissionIds: [1, 5],
    updated_at: '2026-11-22T12:00:00Z',
  },
  {
    id: 8,
    name: 'External Auditor',
    slug: 'external-auditor',
    description: 'Suspended external finance review profile.',
    status: 'inactive',
    guard_name: 'web',
    permissionIds: [13, 14],
    updated_at: '2026-11-18T17:40:00Z',
  },
];

function formatRole(role) {
  const validIds = role.permissionIds.filter((id) =>
    permissions.some((perm) => perm.id === id),
  );
  const rolePermissions = permissions.filter((perm) =>
    validIds.includes(perm.id),
  );
  return {
    id: role.id,
    name: role.name,
    slug: role.slug,
    description: role.description,
    status: role.status,
    is_active: role.status === 'active',
    guard_name: role.guard_name,
    permissions_count: rolePermissions.length,
    permission_ids: validIds,
    permissions: rolePermissions,
    updated_at: role.updated_at,
  };
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Accept',
  });
  if (status === 204) {
    res.end();
    return;
  }
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, null);
    return;
  }

  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname.replace(/\/+$/, '');

  // GET /api/roles
  if (req.method === 'GET' && pathname === '/api/roles') {
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const status = (url.searchParams.get('status') || '').trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const perPageParam = url.searchParams.get('per_page');
    const perPage = perPageParam === 'all' ? roles.length || 10 : Math.max(1, Number(perPageParam || 6));

    const filtered = roles.filter((role) => {
      const matchesStatus = !status || role.status === status;
      const matchesSearch =
        !search ||
        role.name.toLowerCase().includes(search) ||
        role.slug.toLowerCase().includes(search);
      return matchesStatus && matchesSearch;
    });

    const total = filtered.length;
    const lastPage = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(page, lastPage);
    const start = (safePage - 1) * perPage;
    const paged = filtered.slice(start, start + perPage).map(formatRole);

    sendJson(res, 200, {
      data: paged,
      meta: {
        current_page: safePage,
        last_page: lastPage,
        per_page: perPage,
        total,
        from: total === 0 ? 0 : start + 1,
        to: Math.min(start + perPage, total),
      },
      stats: {
        total_roles: roles.length,
        active_roles: roles.filter((r) => r.status === 'active').length,
        inactive_roles: roles.filter((r) => r.status === 'inactive').length,
        total_permissions: permissions.length,
      },
    });
    return;
  }

  // GET /api/roles/:id
  const roleDetailMatch = pathname.match(/^\/api\/roles\/(\d+)$/);
  if (req.method === 'GET' && roleDetailMatch) {
    const roleId = Number(roleDetailMatch[1]);
    const found = roles.find((r) => r.id === roleId);
    if (!found) {
      sendJson(res, 404, { message: 'Role not found.' });
      return;
    }
    sendJson(res, 200, { data: formatRole(found) });
    return;
  }

  // POST /api/roles
  if (req.method === 'POST' && pathname === '/api/roles') {
    const body = await parseBody(req);
    const errors = {};
    if (!body.name?.trim()) errors.name = ['The role name field is required.'];
    if (!body.slug?.trim()) errors.slug = ['The slug field is required.'];
    if (roles.some((r) => r.slug === body.slug?.trim())) {
      errors.slug = ['This role slug already exists.'];
    }
    if (Object.keys(errors).length > 0) {
      sendJson(res, 422, { message: 'Validation failed.', errors });
      return;
    }

    const created = {
      id: nextRoleId++,
      name: body.name.trim(),
      slug: body.slug.trim(),
      description: body.description?.trim() || '',
      status: body.status === 'inactive' ? 'inactive' : 'active',
      guard_name: body.guard_name || 'web',
      permissionIds: [],
      updated_at: new Date().toISOString(),
    };
    roles = [created, ...roles];
    sendJson(res, 201, { data: formatRole(created) });
    return;
  }

  // PUT /api/roles/:id
  if ((req.method === 'PUT' || req.method === 'PATCH') && roleDetailMatch) {
    const roleId = Number(roleDetailMatch[1]);
    const index = roles.findIndex((r) => r.id === roleId);
    if (index === -1) {
      sendJson(res, 404, { message: 'Role not found.' });
      return;
    }

    const body = await parseBody(req);
    const errors = {};
    if (!body.name?.trim()) errors.name = ['The role name field is required.'];
    if (!body.slug?.trim()) errors.slug = ['The slug field is required.'];
    if (roles.some((r) => r.id !== roleId && r.slug === body.slug?.trim())) {
      errors.slug = ['This role slug is already taken.'];
    }
    if (Object.keys(errors).length > 0) {
      sendJson(res, 422, { message: 'Validation failed.', errors });
      return;
    }

    roles[index] = {
      ...roles[index],
      name: body.name.trim(),
      slug: body.slug.trim(),
      description: body.description?.trim() || '',
      status: body.status === 'inactive' ? 'inactive' : 'active',
      updated_at: new Date().toISOString(),
    };
    sendJson(res, 200, { data: formatRole(roles[index]) });
    return;
  }

  // DELETE /api/roles/:id
  if (req.method === 'DELETE' && roleDetailMatch) {
    const roleId = Number(roleDetailMatch[1]);
    roles = roles.filter((r) => r.id !== roleId);
    sendJson(res, 204, null);
    return;
  }

  // PUT /api/roles/:id/permissions
  const rolePermsMatch = pathname.match(/^\/api\/roles\/(\d+)\/permissions$/);
  if (
    (req.method === 'PUT' || req.method === 'POST') &&
    rolePermsMatch
  ) {
    const roleId = Number(rolePermsMatch[1]);
    const index = roles.findIndex((r) => r.id === roleId);
    if (index === -1) {
      sendJson(res, 404, { message: 'Role not found.' });
      return;
    }
    const body = await parseBody(req);
    const ids = Array.isArray(body.permission_ids)
      ? body.permission_ids.map(Number)
      : Array.isArray(body.permissions)
        ? body.permissions.map(Number)
        : [];
    roles[index] = {
      ...roles[index],
      permissionIds: ids,
      updated_at: new Date().toISOString(),
    };
    sendJson(res, 200, { data: formatRole(roles[index]) });
    return;
  }

  // GET /api/permissions
  if (req.method === 'GET' && pathname === '/api/permissions') {
    sendJson(res, 200, { data: permissions });
    return;
  }

  // POST /api/permissions
  if (req.method === 'POST' && pathname === '/api/permissions') {
    const body = await parseBody(req);
    const errors = {};
    if (!body.name?.trim()) errors.name = ['The permission name is required.'];
    if (!body.slug?.trim()) errors.slug = ['The permission slug is required.'];
    if (!body.category?.trim()) errors.category = ['The category is required.'];
    if (permissions.some((p) => p.slug === body.slug?.trim())) {
      errors.slug = ['This permission key already exists.'];
    }
    if (Object.keys(errors).length > 0) {
      sendJson(res, 422, { message: 'Validation failed.', errors });
      return;
    }

    const created = {
      id: nextPermissionId++,
      name: body.name.trim(),
      slug: body.slug.trim(),
      category: body.category.trim(),
      description: body.description?.trim() || '',
      guard_name: body.guard_name || 'web',
    };
    permissions = [...permissions, created];
    sendJson(res, 201, { data: created });
    return;
  }

  // PUT /api/permissions/:id
  const permDetailMatch = pathname.match(/^\/api\/permissions\/(\d+)$/);
  if ((req.method === 'PUT' || req.method === 'PATCH') && permDetailMatch) {
    const permId = Number(permDetailMatch[1]);
    const index = permissions.findIndex((p) => p.id === permId);
    if (index === -1) {
      sendJson(res, 404, { message: 'Permission not found.' });
      return;
    }
    const body = await parseBody(req);
    const errors = {};
    if (!body.name?.trim()) errors.name = ['The permission name is required.'];
    if (!body.slug?.trim()) errors.slug = ['The permission slug is required.'];
    if (!body.category?.trim()) errors.category = ['The category is required.'];
    if (permissions.some((p) => p.id !== permId && p.slug === body.slug?.trim())) {
      errors.slug = ['This permission key already exists.'];
    }
    if (Object.keys(errors).length > 0) {
      sendJson(res, 422, { message: 'Validation failed.', errors });
      return;
    }

    permissions[index] = {
      ...permissions[index],
      name: body.name.trim(),
      slug: body.slug.trim(),
      category: body.category.trim(),
      description: body.description?.trim() || '',
    };
    sendJson(res, 200, { data: permissions[index] });
    return;
  }

  // DELETE /api/permissions/:id
  if (req.method === 'DELETE' && permDetailMatch) {
    const permId = Number(permDetailMatch[1]);
    permissions = permissions.filter((p) => p.id !== permId);
    roles = roles.map((r) => ({
      ...r,
      permissionIds: r.permissionIds.filter((id) => id !== permId),
    }));
    sendJson(res, 204, null);
    return;
  }

  sendJson(res, 404, { message: 'Endpoint not found.' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mock Laravel RBAC API listening at http://127.0.0.1:${PORT}/api`);
});
