import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { slugify } from '../../utils/normalizers';

function RoleFormBody({
  mode,
  role,
  onSubmit,
  serverErrors,
}) {
  const isEdit = mode === 'edit';

  const [name, setName] = useState(isEdit && role ? role.name || '' : '');
  const [slug, setSlug] = useState(isEdit && role ? role.slug || '' : '');
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(
    isEdit && role ? role.description || '' : '',
  );
  const [status, setStatus] = useState(
    isEdit && role && role.status === 'inactive' ? 'inactive' : 'active',
  );
  const [localError, setLocalError] = useState('');

  const handleNameChange = (value) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setLocalError('Role name is required.');
      return;
    }
    const finalSlug = (slug || slugify(name)).trim();
    if (!finalSlug) {
      setLocalError('Role slug is required.');
      return;
    }
    setLocalError('');

    await onSubmit({
      name: name.trim(),
      slug: finalSlug,
      description: description.trim(),
      status,
    });
  };

  return (
    <form id="role-form" onSubmit={handleSubmit} className="space-y-4">
      {localError && (
        <div className="rounded-[10px] border border-[#E6C7C7] bg-[#FFF5F5] px-3.5 py-2.5 text-xs text-[#9B2C2C]">
          {localError}
        </div>
      )}

      <div>
        <label
          htmlFor="role-name-input"
          className="block text-xs font-medium text-[#252525]"
        >
          Role Name <span className="text-[#9B2C2C]">*</span>
        </label>
        <input
          id="role-name-input"
          type="text"
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="e.g. Senior Stylist"
          className="mt-1.5 h-10 w-full rounded-[10px] border border-[#E9DED2] bg-white px-3 text-sm text-[#252525] placeholder:text-[#85786E] focus:border-[#252525] focus:outline-none"
        />
        {serverErrors?.name && (
          <p className="mt-1 text-xs text-[#9B2C2C]">{serverErrors.name[0]}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="role-slug-input"
          className="block text-xs font-medium text-[#252525]"
        >
          Slug <span className="text-[#9B2C2C]">*</span>
        </label>
        <input
          id="role-slug-input"
          type="text"
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(slugify(event.target.value));
          }}
          placeholder="e.g. senior-stylist"
          className="mt-1.5 h-10 w-full rounded-[10px] border border-[#E9DED2] bg-[#FBF6F0]/60 px-3 font-mono text-sm text-[#252525] placeholder:text-[#85786E] focus:border-[#252525] focus:bg-white focus:outline-none"
        />
        {serverErrors?.slug && (
          <p className="mt-1 text-xs text-[#9B2C2C]">{serverErrors.slug[0]}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="role-status-select"
          className="block text-xs font-medium text-[#252525]"
        >
          Status
        </label>
        <div className="relative mt-1.5">
          <select
            id="role-status-select"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 w-full appearance-none rounded-[10px] border border-[#E9DED2] bg-white pl-3 pr-9 text-sm text-[#252525] focus:border-[#252525] focus:outline-none cursor-pointer"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85786E]" />
        </div>
        {serverErrors?.status && (
          <p className="mt-1 text-xs text-[#9B2C2C]">
            {serverErrors.status[0]}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="role-description-input"
          className="block text-xs font-medium text-[#252525]"
        >
          Description
        </label>
        <textarea
          id="role-description-input"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Summarize the responsibilities and access scope for this role..."
          className="mt-1.5 w-full rounded-[10px] border border-[#E9DED2] bg-white px-3 py-2.5 text-sm text-[#252525] placeholder:text-[#85786E] focus:border-[#252525] focus:outline-none resize-none"
        />
        {serverErrors?.description && (
          <p className="mt-1 text-xs text-[#9B2C2C]">
            {serverErrors.description[0]}
          </p>
        )}
      </div>
    </form>
  );
}

export function RoleFormModal({
  isOpen,
  mode = 'add',
  role = null,
  onClose,
  onSubmit,
  isSubmitting,
  serverErrors = null,
}) {
  const isEdit = mode === 'edit';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Role' : 'Add New Role'}
      subtitle={
        isEdit
          ? 'Update role details, slug identifier, and activation status.'
          : 'Define a new role profile to organize staff permissions.'
      }
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="role-form"
            variant="primary"
            size="md"
            loading={isSubmitting}
          >
            {isEdit ? 'Save Changes' : 'Create Role'}
          </Button>
        </>
      }
    >
      {isOpen && (
        <RoleFormBody
          key={`${mode}-${role?.id ?? 'new'}`}
          mode={mode}
          role={role}
          onSubmit={onSubmit}
          serverErrors={serverErrors}
        />
      )}
    </Modal>
  );
}
