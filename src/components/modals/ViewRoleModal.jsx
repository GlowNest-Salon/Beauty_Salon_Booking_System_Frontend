import { useMemo } from 'react';
import { Calendar, KeyRound, Pencil, Shield } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { formatDate } from '../../utils/normalizers';

export function ViewRoleModal({
  isOpen,
  role,
  allPermissions,
  onClose,
  onEdit,
  onAssignPermissions,
}) {
  const assignedPermissions = useMemo(() => {
    if (!role) return [];
    if (Array.isArray(role.permissions) && role.permissions.length > 0) {
      return role.permissions;
    }
    const idSet = new Set((role.permissionIds || []).map(String));
    return allPermissions.filter((perm) => idSet.has(String(perm.id)));
  }, [role, allPermissions]);

  const groupedPermissions = useMemo(() => {
    const groups = new Map();
    assignedPermissions.forEach((perm) => {
      const category = perm.category || 'General';
      if (!groups.has(category)) {
        groups.set(category, []);
      }
      groups.get(category).push(perm);
    });
    return Array.from(groups.entries()).sort(([a], [b]) =>
      a.localeCompare(b),
    );
  }, [assignedPermissions]);

  if (!role) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Role Details"
      subtitle="Inspect role metadata and currently assigned permissions."
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="subtle"
            size="md"
            onClick={() => {
              onClose();
              onEdit(role);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Role</span>
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              onClose();
              onAssignPermissions(role);
            }}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Assign Permissions</span>
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Role Summary Card */}
        <div className="rounded-[12px] border border-[#E9DED2] bg-[#FBF6F0] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-white text-[#252525]">
                <Shield className="h-4.5 w-4.5" />
              </div>
              <div>
                <h4 className="text-base font-semibold text-[#252525]">
                  {role.name}
                </h4>
                <code className="mt-1 inline-block rounded bg-white px-2 py-0.5 font-mono text-xs text-[#333333] border border-[#E9DED2]">
                  {role.slug}
                </code>
              </div>
            </div>
            <StatusBadge status={role.status} />
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#333333]">
            {role.description || 'No description provided for this role.'}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E9DED2] pt-3 text-xs sm:grid-cols-3">
            <div>
              <span className="text-[#85786E]">Guard</span>
              <p className="mt-0.5 font-medium text-[#252525]">
                {role.guardName || 'web'}
              </p>
            </div>
            <div>
              <span className="text-[#85786E]">Assigned Permissions</span>
              <p className="mt-0.5 font-medium text-[#252525]">
                {assignedPermissions.length}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[#85786E]">
                <Calendar className="h-3 w-3" /> Last Updated
              </span>
              <p className="mt-0.5 font-medium text-[#252525]">
                {formatDate(role.updatedAt || role.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Assigned Permissions List */}
        <div>
          <h5 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#85786E]">
            Assigned Permissions ({assignedPermissions.length})
          </h5>

          {groupedPermissions.length === 0 ? (
            <div className="mt-2.5 rounded-[12px] border border-dashed border-[#E9DED2] p-6 text-center text-xs text-[#85786E]">
              No permissions are currently assigned to this role.
            </div>
          ) : (
            <div className="mt-2.5 space-y-3">
              {groupedPermissions.map(([category, items]) => (
                <div
                  key={category}
                  className="rounded-[12px] border border-[#E9DED2] bg-white p-3.5"
                >
                  <p className="text-xs font-semibold text-[#252525]">
                    {category}{' '}
                    <span className="font-normal text-[#85786E]">
                      ({items.length})
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {items.map((item) => (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E9DED2] bg-[#FBF6F0] px-2.5 py-1 text-xs text-[#252525]"
                      >
                        <span>{item.name}</span>
                        <code className="font-mono text-[10px] text-[#85786E]">
                          {item.slug}
                        </code>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
