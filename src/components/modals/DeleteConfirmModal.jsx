import { AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function DeleteConfirmModal({
  isOpen,
  entityType = 'role',
  itemName = '',
  itemSlug = '',
  onClose,
  onConfirm,
  isDeleting,
}) {
  const isPermission = entityType === 'permission';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title={isPermission ? 'Delete Permission' : 'Delete Role'}
      subtitle="This action removes the record permanently from the system."
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="md"
            loading={isDeleting}
            onClick={onConfirm}
          >
            {isPermission ? 'Delete Permission' : 'Delete Role'}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E6C7C7] bg-[#FFF5F5] text-[#9B2C2C]">
          <AlertTriangle className="h-5 w-5" />
        </div>

        <div className="space-y-2 text-xs leading-relaxed text-[#333333]">
          <p>
            Are you sure you want to delete{' '}
            <span className="font-semibold text-[#252525]">{itemName}</span>
            {itemSlug ? (
              <>
                {' '}
                (
                <code className="rounded bg-[#FBF6F0] px-1.5 py-0.5 font-mono text-[11px] text-[#252525]">
                  {itemSlug}
                </code>
                )
              </>
            ) : null}
            ?
          </p>
          <p className="text-[#85786E]">
            {isPermission
              ? 'All roles currently referencing this permission will lose this capability once deleted.'
              : 'Staff members assigned to this role will no longer inherit its permissions.'}
          </p>
        </div>
      </div>
    </Modal>
  );
}
