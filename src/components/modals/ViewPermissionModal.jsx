import { useMemo } from 'react';
import { KeyRound, Pencil, Shield } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';

export function ViewPermissionModal({
  isOpen,
  permission,
  roles = [],
  onClose,
  onEdit,
}) {
  const assignedRoles = useMemo(() => {
    if (!permission) return [];
    return roles.filter((role) =>
      (role.permissionIds || []).some(
        (id) => String(id) === String(permission.id),
      ),
    );
  }, [permission, roles]);

  if (!permission) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title="Permission Details"
      subtitle="Inspect capability metadata and roles currently holding this permission."
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              onClose();
              onEdit(permission);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Permission</span>
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="rounded-[12px] border border-[#E9DED2] bg-[#FBF6F0] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-white text-[#252525]">
                <KeyRound className="h-4.5 w-4.5" />
              </div>
              <div>
                <h4 className="text-base font-semibold text-[#252525]">
                  {permission.name}
                </h4>
                <code className="mt-1 inline-block rounded border border-[#E9DED2] bg-white px-2 py-0.5 font-mono text-xs text-[#333333]">
                  {permission.slug}
                </code>
              </div>
            </div>

            <span className="inline-flex items-center rounded-full border border-[#E9DED2] bg-white px-2.5 py-0.5 text-xs font-medium text-[#333333]">
              {permission.category || 'General'}
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#333333]">
            {permission.description ||
              'No description provided for this permission.'}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E9DED2] pt-3 text-xs">
            <div>
              <span className="text-[#85786E]">Guard</span>
              <p className="mt-0.5 font-medium text-[#252525]">
                {permission.guardName || 'web'}
              </p>
            </div>
            <div>
              <span className="text-[#85786E]">Assigned To Roles</span>
              <p className="mt-0.5 font-medium text-[#252525]">
                {assignedRoles.length}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h5 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#85786E]">
            Roles With This Permission ({assignedRoles.length})
          </h5>

          {assignedRoles.length === 0 ? (
            <div className="mt-2.5 rounded-[12px] border border-dashed border-[#E9DED2] p-5 text-center text-xs text-[#85786E]">
              No roles currently include this permission.
            </div>
          ) : (
            <div className="mt-2.5 divide-y divide-[#E9DED2] rounded-[12px] border border-[#E9DED2] bg-white">
              {assignedRoles.map((role) => (
                <div
                  key={role.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Shield className="h-3.5 w-3.5 shrink-0 text-[#85786E]" />
                    <span className="truncate text-xs font-medium text-[#252525]">
                      {role.name}
                    </span>
                    <code className="hidden sm:inline rounded bg-[#FBF6F0] px-1.5 py-0.5 font-mono text-[10px] text-[#85786E]">
                      {role.slug}
                    </code>
                  </div>
                  <StatusBadge status={role.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
