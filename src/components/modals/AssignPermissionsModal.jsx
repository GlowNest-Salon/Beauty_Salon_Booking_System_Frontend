import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  KeyRound,
  Save,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';

function setsAreEqual(setA, setB) {
  if (setA.size !== setB.size) return false;
  for (const item of setA) {
    if (!setB.has(item)) return false;
  }
  return true;
}

function AssignGroupSection({
  category,
  permissions,
  selectedIds,
  isExpanded,
  onToggleExpand,
  onTogglePermission,
  onToggleGroup,
}) {
  const groupCheckboxRef = useRef(null);

  const selectedInGroup = permissions.filter((perm) =>
    selectedIds.has(String(perm.id)),
  ).length;
  const allSelected =
    permissions.length > 0 && selectedInGroup === permissions.length;
  const isIndeterminate =
    selectedInGroup > 0 && selectedInGroup < permissions.length;

  useEffect(() => {
    if (groupCheckboxRef.current) {
      groupCheckboxRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  return (
    <div className="overflow-hidden rounded-[12px] border border-[#E9DED2] bg-white">
      <div className="flex items-center justify-between gap-3 bg-[#FBF6F0]/80 px-4 py-2.5">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex flex-1 items-center gap-2 text-left cursor-pointer"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-[8px] border border-[#E9DED2] bg-white text-[#333333]">
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </span>
          <span className="text-xs font-semibold text-[#252525]">
            {category}
          </span>
          <span className="rounded-full border border-[#E9DED2] bg-white px-2 py-0.5 text-[11px] font-medium text-[#85786E]">
            {selectedInGroup} / {permissions.length}
          </span>
        </button>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#333333] select-none cursor-pointer">
          <input
            ref={groupCheckboxRef}
            type="checkbox"
            checked={allSelected}
            onChange={(event) => onToggleGroup(permissions, event.target.checked)}
            className="h-4 w-4 rounded border-[#85786E] accent-[#252525] cursor-pointer"
          />
          <span>Select All</span>
        </label>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-1 gap-2.5 border-t border-[#E9DED2] p-3.5 sm:grid-cols-2">
          {permissions.map((permission) => {
            const isChecked = selectedIds.has(String(permission.id));
            return (
              <label
                key={permission.id}
                className={`flex items-start gap-2.5 rounded-[10px] border p-2.5 transition-colors cursor-pointer ${
                  isChecked
                    ? 'border-[#252525]/35 bg-[#FBF6F0]/70'
                    : 'border-[#E9DED2] bg-white hover:border-[#D6C7B8]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onTogglePermission(permission.id)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#85786E] accent-[#252525] cursor-pointer"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#252525]">
                    {permission.name}
                  </p>
                  <code className="mt-0.5 inline-block rounded bg-[#FBF6F0] px-1.5 py-0.5 font-mono text-[10px] text-[#85786E]">
                    {permission.slug}
                  </code>
                </div>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AssignPermissionsBody({
  role,
  permissions,
  onSave,
  onClose,
  isSaving,
}) {
  const initialSet = useMemo(
    () => new Set((role.permissionIds || []).map((id) => String(id))),
    [role.permissionIds],
  );

  const [userDraftIds, setUserDraftIds] = useState(null);
  const [expandedGroups, setExpandedGroups] = useState({});
  const selectAllRef = useRef(null);

  const draftIds = userDraftIds ?? initialSet;

  const groupedPermissions = useMemo(() => {
    const groups = new Map();
    permissions.forEach((permission) => {
      const category = permission.category || 'General';
      if (!groups.has(category)) {
        groups.set(category, []);
      }
      groups.get(category).push(permission);
    });
    return Array.from(groups.entries()).sort(([a], [b]) =>
      a.localeCompare(b),
    );
  }, [permissions]);

  const totalCount = permissions.length;
  const selectedCount = useMemo(
    () => permissions.filter((p) => draftIds.has(String(p.id))).length,
    [permissions, draftIds],
  );
  const allSelected = totalCount > 0 && selectedCount === totalCount;
  const isIndeterminate = selectedCount > 0 && selectedCount < totalCount;
  const hasUnsavedChanges = useMemo(
    () => !setsAreEqual(draftIds, initialSet),
    [draftIds, initialSet],
  );

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  const allExpanded =
    groupedPermissions.length > 0 &&
    groupedPermissions.every(([cat]) => expandedGroups[cat] !== false);

  const handleToggleAllGroups = () => {
    const nextState = !allExpanded;
    const updated = {};
    groupedPermissions.forEach(([cat]) => {
      updated[cat] = nextState;
    });
    setExpandedGroups(updated);
  };

  const handleTogglePermission = (permissionId) => {
    const key = String(permissionId);
    setUserDraftIds((prev) => {
      const next = new Set(prev ?? initialSet);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleToggleGroup = (groupPermissions, shouldSelect) => {
    setUserDraftIds((prev) => {
      const next = new Set(prev ?? initialSet);
      groupPermissions.forEach((perm) => {
        const key = String(perm.id);
        if (shouldSelect) next.add(key);
        else next.delete(key);
      });
      return next;
    });
  };

  const handleToggleSelectAll = (shouldSelect) => {
    if (!shouldSelect) {
      setUserDraftIds(new Set());
      return;
    }
    setUserDraftIds(new Set(permissions.map((p) => String(p.id))));
  };

  const handleSave = () => {
    const idPayload = Array.from(draftIds).map((id) => {
      const matched = permissions.find((p) => String(p.id) === id);
      return matched ? matched.id : id;
    });
    onSave(role, idPayload);
  };

  return (
    <div className="space-y-4">
      {/* Role Summary */}
      <div className="flex flex-col gap-3 rounded-[12px] border border-[#E9DED2] bg-[#FBF6F0] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[#252525]">
              {role.name}
            </span>
            <code className="rounded-[6px] border border-[#E9DED2] bg-white px-2 py-0.5 font-mono text-xs text-[#333333]">
              {role.slug}
            </code>
            <StatusBadge status={role.status} />
          </div>
          {role.description && (
            <p className="text-xs text-[#85786E]">{role.description}</p>
          )}
        </div>
        <div className="shrink-0 rounded-[10px] border border-[#E9DED2] bg-white px-3 py-1.5 text-xs">
          <span className="text-[#85786E]">Assigned: </span>
          <span className="font-semibold text-[#252525]">
            {selectedCount} / {totalCount}
          </span>
        </div>
      </div>

      {/* Controls */}
      {groupedPermissions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <label className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-[#E9DED2] bg-white px-3 text-xs font-medium text-[#252525] cursor-pointer select-none hover:bg-[#FBF6F0]">
            <input
              ref={selectAllRef}
              type="checkbox"
              checked={allSelected}
              onChange={(event) => handleToggleSelectAll(event.target.checked)}
              className="h-4 w-4 rounded border-[#85786E] accent-[#252525] cursor-pointer"
            />
            <span>Select All Permissions</span>
          </label>

          <Button variant="subtle" size="sm" onClick={handleToggleAllGroups}>
            {allExpanded ? (
              <>
                <ChevronsDownUp className="h-3.5 w-3.5" />
                <span>Collapse All</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-3.5 w-3.5" />
                <span>Expand All</span>
              </>
            )}
          </Button>
        </div>
      )}

      {/* Groups */}
      {groupedPermissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#E9DED2] py-10 text-center">
          <KeyRound className="h-5 w-5 text-[#85786E]" />
          <p className="mt-2 text-xs text-[#85786E]">
            No permissions available to assign.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {groupedPermissions.map(([category, items]) => (
            <AssignGroupSection
              key={category}
              category={category}
              permissions={items}
              selectedIds={draftIds}
              isExpanded={expandedGroups[category] !== false}
              onToggleExpand={() =>
                setExpandedGroups((prev) => ({
                  ...prev,
                  [category]: prev[category] === false,
                }))
              }
              onTogglePermission={handleTogglePermission}
              onToggleGroup={handleToggleGroup}
            />
          ))}
        </div>
      )}

      {/* Action Footer inside body? No, keep footer buttons synced cleanly */}
      <div className="flex items-center justify-end gap-2.5 border-t border-[#E9DED2] pt-4">
        <Button variant="secondary" size="md" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          size="md"
          disabled={!hasUnsavedChanges}
          loading={isSaving}
          onClick={handleSave}
        >
          {!isSaving && <Save className="h-4 w-4" />}
          <span>Save Permissions</span>
        </Button>
      </div>
    </div>
  );
}

export function AssignPermissionsModal({
  isOpen,
  role,
  permissions,
  onClose,
  onSave,
  isSaving,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Assign Role Permissions"
      subtitle="Select the capabilities this role is authorized to perform."
    >
      {isOpen && role && (
        <AssignPermissionsBody
          key={role.id}
          role={role}
          permissions={permissions}
          onSave={onSave}
          onClose={onClose}
          isSaving={isSaving}
        />
      )}
    </Modal>
  );
}
