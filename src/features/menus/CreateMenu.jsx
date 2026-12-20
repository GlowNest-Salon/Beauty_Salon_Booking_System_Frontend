import { useState, useEffect } from "react";
import { X, Save } from "lucide-react";

const CreateMenu = ({
  isOpen,
  onClose,
  onSubmit,
  menus = [],
  editMenu = null,
}) => {
  const initialForm = {
    parent_id: "",
    name: "",
    slug: "",
    path: "",
    icon: "",
    sort_order: 0,
    is_active: true,
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (editMenu) {
      setForm({
        parent_id: editMenu.parent_id || "",
        name: editMenu.name || "",
        slug: editMenu.slug || "",
        path: editMenu.path || "",
        icon: editMenu.icon || "",
        sort_order: editMenu.sort_order ?? 0,
        is_active: editMenu.is_active ?? true,
      });
    } else {
      setForm(initialForm);
    }
  }, [editMenu, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleNameChange = (e) => {
    const name = e.target.value;

    setForm((prev) => ({
      ...prev,
      name,
      slug: prev.slug || name.toLowerCase().trim().replace(/\s+/g, "-"),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      ...form,
      parent_id: form.parent_id || null,
      sort_order: Number(form.sort_order),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {editMenu ? "Edit Menu" : "Create Menu"}
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Manage your system navigation menu.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Menu Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Menu Name *
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleNameChange}
                placeholder="Enter menu name"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-gray-500"
              />
            </div>

            {/* Slug */}
            <div>
              <label className="block text-sm font-medium mb-2">Slug *</label>

              <input
                type="text"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                placeholder="menu-slug"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-gray-500"
              />
            </div>

            {/* Parent Menu */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Parent Menu
              </label>

              <select
                name="parent_id"
                value={form.parent_id}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-gray-500"
              >
                <option value="">Main Menu</option>

                {menus
                  .filter((menu) => !menu.parent_id && menu.id !== editMenu?.id)
                  .map((menu) => (
                    <option key={menu.id} value={menu.id}>
                      {menu.name}
                    </option>
                  ))}
              </select>
            </div>

            {/* Path */}
            <div>
              <label className="block text-sm font-medium mb-2">URL Path</label>

              <input
                type="text"
                name="path"
                value={form.path}
                onChange={handleChange}
                placeholder="/system/users"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-gray-500"
              />
            </div>

            {/* Icon */}
            <div>
              <label className="block text-sm font-medium mb-2">Icon</label>

              <input
                type="text"
                name="icon"
                value={form.icon}
                onChange={handleChange}
                placeholder="LayoutDashboard"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-gray-500"
              />

              <p className="text-xs text-gray-400 mt-1">
                Use Lucide icon name.
              </p>
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Sort Order
              </label>

              <input
                type="number"
                name="sort_order"
                value={form.sort_order}
                onChange={handleChange}
                min="0"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-gray-500"
              />
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center justify-between bg-[#F8F7F4] p-4 rounded-xl">
            <div>
              <p className="text-sm font-semibold text-gray-800">Menu Status</p>

              <p className="text-xs text-gray-400 mt-1">
                Enable or disable this menu.
              </p>
            </div>

            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              className="w-5 h-5 accent-black cursor-pointer"
            />
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black text-white hover:bg-gray-800"
            >
              <Save size={17} />

              {editMenu ? "Update Menu" : "Create Menu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateMenu;
