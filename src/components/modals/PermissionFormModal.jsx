import { useState } from 'react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { slugify } from '../../utils/normalizers';

function PermissionFormBody({
  mode,
  permission,
  existingCategories,
  onSubmit,
  serverErrors,
}) {
  const isEdit = mode === 'edit';

  const [name, setName] = useState(
    isEdit && permission ? permission.name || '' : '',
  );
  const [slug, setSlug] = useState(
    isEdit && permission ? permission.slug || '' : '',
  );
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [category, setCategory] = useState(
    isEdit && permission ? permission.category || '' : '',
  );
  const [description, setDescription] = useState(
    isEdit && permission ? permission.description || '' : '',
  );
  const [localError, setLocalError] = useState('');

  const handleNameChange = (value) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value, '.'));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setLocalError('Permission name is required.');
      return;
    }
    const finalSlug = (slug || slugify(name, '.')).trim();
    if (!finalSlug) {
      setLocalError('Permission slug is required.');
      return;
    }
    if (!category.trim()) {
      setLocalError('Category is required to group this permission.');
      return;
    }

    setLocalError('');
    await onSubmit({
      name: name.trim(),
      slug: finalSlug,
      category: category.trim(),
      description: description.trim(),
    });
  };

  return (
    <form id="permission-form" onSubmit={handleSubmit} className="space-y-4">
      {localError && (
        <div className="rounded-[10px] border border-[#E6C7C7] bg-[#FFF5F5] px-3.5 py-2.5 text-xs text-[#9B2C2C]">
          {localError}
        </div>
      )}

      <div>
        <label
          htmlFor="permission-name-input"
          className="block text-xs font-medium text-[#252525]"
        >
          Permission Name <span className="text-[#9B2C2C]">*</span>
        </label>
        <input
          id="permission-name-input"
          type="text"
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="e.g. Create Appointments"
          className="mt-1.5 h-10 w-full rounded-[10px] border border-[#E9DED2] bg-white px-3 text-sm text-[#252525] placeholder:text-[#85786E] focus:border-[#252525] focus:outline-none"
        />
        {serverErrors?.name && (
          <p className="mt-1 text-xs text-[#9B2C2C]">{serverErrors.name[0]}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="permission-slug-input"
          className="block text-xs font-medium text-[#252525]"
        >
          Permission Key / Slug <span className="text-[#9B2C2C]">*</span>
        </label>
        <input
          id="permission-slug-input"
          type="text"
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value.toLowerCase().replace(/\s+/g, '.'));
          }}
          placeholder="e.g. appointments.create"
          className="mt-1.5 h-10 w-full rounded-[10px] border border-[#E9DED2] bg-[#FBF6F0]/60 px-3 font-mono text-sm text-[#252525] placeholder:text-[#85786E] focus:border-[#252525] focus:bg-white focus:outline-none"
        />
        {serverErrors?.slug && (
          <p className="mt-1 text-xs text-[#9B2C2C]">{serverErrors.slug[0]}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="permission-category-input"
          className="block text-xs font-medium text-[#252525]"
        >
          Category / Module <span className="text-[#9B2C2C]">*</span>
        </label>
        <input
          id="permission-category-input"
          type="text"
          list="permission-category-suggestions"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="e.g. Appointments"
          className="mt-1.5 h-10 w-full rounded-[10px] border border-[#E9DED2] bg-white px-3 text-sm text-[#252525] placeholder:text-[#85786E] focus:border-[#252525] focus:outline-none"
        />
        <datalist id="permission-category-suggestions">
          {existingCategories.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
        {serverErrors?.category && (
          <p className="mt-1 text-xs text-[#9B2C2C]">
            {serverErrors.category[0]}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="permission-description-input"
          className="block text-xs font-medium text-[#252525]"
        >
          Description
        </label>
        <textarea
          id="permission-description-input"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe what action this permission authorizes..."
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

export function PermissionFormModal({
  isOpen,
  mode = 'add',
  permission = null,
  existingCategories = [],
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
      title={isEdit ? 'Edit Permission' : 'Add Permission'}
      subtitle={
        isEdit
          ? 'Modify permission metadata, slug key, or module category.'
          : 'Register a new permission capability in your Laravel access control registry.'
      }
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="permission-form"
            variant="primary"
            size="md"
            loading={isSubmitting}
          >
            {isEdit ? 'Save Changes' : 'Create Permission'}
          </Button>
        </>
      }
    >
      {isOpen && (
        <PermissionFormBody
          key={`${mode}-${permission?.id ?? 'new'}`}
          mode={mode}
          permission={permission}
          existingCategories={existingCategories}
          onSubmit={onSubmit}
          serverErrors={serverErrors}
        />
      )}
    </Modal>
  );
}
