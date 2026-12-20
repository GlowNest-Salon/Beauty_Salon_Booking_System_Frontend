import { useState, useEffect, useCallback } from "react";

import {
  Search,
  Plus,
  Menu,
  LayoutDashboard,
  FolderTree,
  CheckCircle,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  X,
  Save,
  RefreshCw,
} from "lucide-react";

import { menuService } from "../../services/menuService";

import "./MenuManagement.css";

// ============================================
// Empty Form
// ============================================

const emptyForm = {
  name: "",
  slug: "",
  path: "",
  icon: "",
  parent_id: "",
  sort_order: 0,
  is_active: true,
};

// ============================================
// Normalize API Response
// Supports:
// 1. { success: true, data: [...] }
// 2. { data: [...] }
// 3. [...]
// 4. Nested children
// ============================================

const getMenuData = (response) => {
  let data = response?.data ?? response;

  // Laravel pagination response
  if (!Array.isArray(data) && Array.isArray(data?.data)) {
    data = data.data;
  }

  if (!Array.isArray(data)) {
    return [];
  }

  // Convert nested menus into flat array
  const flattenMenus = (items, parentId = null) => {
    return items.flatMap((menu) => {
      const currentMenu = {
        ...menu,

        id: Number(menu.id),

        parent_id: menu.parent_id != null ? Number(menu.parent_id) : parentId,

        sort_order: Number(menu.sort_order ?? 0),

        is_active:
          menu.is_active === true ||
          menu.is_active === 1 ||
          menu.is_active === "1",
      };

      const children = flattenMenus(menu.children || [], menu.id);

      return [currentMenu, ...children];
    });
  };

  return flattenMenus(data);
};

// ============================================
// Main Component
// ============================================

export default function MenuManagement() {
  // ========================================
  // States
  // ========================================

  const [menus, setMenus] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [editingMenu, setEditingMenu] = useState(null);

  const [expandedMenus, setExpandedMenus] = useState([]);

  const [form, setForm] = useState(emptyForm);

  const [saving, setSaving] = useState(false);

  // ========================================
  // Load Menus From Database
  // ========================================

 const fetchMenus = useCallback(async () => {
   try {
     setLoading(true);
     setError(null);

     const response = await menuService.getAll();

     // Normalize API response
     const menuData = getMenuData(response);

     setMenus(menuData);
   } catch (error) {
     console.error("Load menus error:", error);

     setError(error.response?.data?.message || "Failed to load menus.");
   } finally {
     setLoading(false);
   }
 }, []);

  // Load when component opens

  useEffect(() => {
    fetchMenus();
  }, [fetchMenus]);

  // ========================================
  // Menu Statistics
  // ========================================

  const mainMenus = menus.filter((menu) => menu.parent_id === null);

  const subMenus = menus.filter((menu) => menu.parent_id !== null);

  const activeMenus = menus.filter((menu) => menu.is_active);

  // ========================================
  // Search Menus
  // ========================================

  const filteredMenus = menus.filter((menu) => {
    const keyword = search.toLowerCase();

    return (
      menu.name?.toLowerCase().includes(keyword) ||
      menu.slug?.toLowerCase().includes(keyword) ||
      menu.path?.toLowerCase().includes(keyword)
    );
  });

  // ========================================
  // Expand / Collapse
  // ========================================

  const toggleExpand = (id) => {
    setExpandedMenus((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // ========================================
  // Open Create Modal
  // ========================================

  const handleAdd = () => {
    setEditingMenu(null);

    setForm({ ...emptyForm });

    setShowModal(true);
  };

  // ========================================
  // Open Edit Modal
  // ========================================

  const handleEdit = (menu) => {
    setEditingMenu(menu);

    setForm({
      name: menu.name || "",

      slug: menu.slug || "",

      path: menu.path || "",

      icon: menu.icon || "",

      parent_id: menu.parent_id ?? "",

      sort_order: menu.sort_order ?? 0,

      is_active: Boolean(menu.is_active),
    });

    setShowModal(true);
  };

  // ========================================
  // Close Modal
  // ========================================

  const handleCloseModal = () => {
    setShowModal(false);

    setEditingMenu(null);

    setForm({ ...emptyForm });
  };

  // ========================================
  // Handle Form Input
  // ========================================

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,

      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ========================================
  // Create / Update Menu
  // ========================================

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter menu name.");

      return;
    }

    if (!form.slug.trim()) {
      alert("Please enter menu slug.");

      return;
    }

    // Check duplicate slug in current data

    const duplicateSlug = menus.some(
      (menu) =>
        menu.slug.toLowerCase() === form.slug.trim().toLowerCase() &&
        menu.id !== editingMenu?.id,
    );

    if (duplicateSlug) {
      alert("This menu slug already exists.");

      return;
    }

    // Prepare API data

    const menuData = {
      name: form.name.trim(),

      slug: form.slug.trim(),

      path: form.path.trim() || null,

      icon: form.icon.trim() || null,

      parent_id: form.parent_id === "" ? null : Number(form.parent_id),

      sort_order: Number(form.sort_order),

      is_active: form.is_active,
    };

    try {
      setSaving(true);

      if (editingMenu) {
        // Update existing menu

        await menuService.update(editingMenu.id, menuData);
      } else {
        // Create new menu

        await menuService.create(menuData);
      }

      // Reload from database

      await fetchMenus();

      handleCloseModal();
    } catch (error) {
      console.error("Save menu error:", error);

      const errors = error.response?.data?.errors;

      if (errors) {
        const firstError = Object.values(errors)[0]?.[0];

        alert(firstError || "Validation failed.");
      } else {
        alert(error.response?.data?.message || "Failed to save menu.");
      }
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // Delete Menu
  // ========================================

  const handleDelete = async (id) => {
    // Check if menu has children

    const hasChildren = menus.some((menu) => menu.parent_id === id);

    if (hasChildren) {
      alert(
        "This menu has submenus. Please delete or move its submenus first.",
      );

      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this menu?",
    );

    if (!confirmed) return;

    try {
      await menuService.delete(id);

      // Reload database

      await fetchMenus();
    } catch (error) {
      console.error("Delete menu error:", error);

      alert(error.response?.data?.message || "Failed to delete menu.");
    }
  };

  // ========================================
  // Toggle Menu Status
  // ========================================

  const toggleStatus = async (id) => {
    const menu = menus.find((item) => item.id === id);

    if (!menu) return;

    const menuData = {
      name: menu.name,

      slug: menu.slug,

      path: menu.path,

      icon: menu.icon,

      parent_id: menu.parent_id,

      sort_order: menu.sort_order,

      is_active: !menu.is_active,
    };

    try {
      await menuService.update(id, menuData);

      await fetchMenus();
    } catch (error) {
      console.error("Toggle status error:", error);

      alert(error.response?.data?.message || "Failed to update menu status.");
    }
  };

  // ========================================
  // Render Menu Row
  // ========================================

  const renderMenuRow = (menu) => {
    // Get children

    const children = filteredMenus.filter((item) => item.parent_id === menu.id);

    // Check whether menu has children

    const hasChildren = menus.some((item) => item.parent_id === menu.id);

    return (
      <div key={menu.id}>
        {/* Menu Row */}

        <div className="menu-table-row">
          {/* Menu Name */}

          <div className="menu-name-cell">
            <button
              className="expand-btn"
              onClick={() => toggleExpand(menu.id)}
              type="button"
            >
              {hasChildren &&
                (expandedMenus.includes(menu.id) ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                ))}
            </button>

            <div className="menu-icon">
              <Menu size={18} />
            </div>

            <div>
              <div className="menu-title">{menu.name}</div>

              <div className="menu-subtitle">
                {menu.parent_id ? "Submenu" : "Main Menu"}
              </div>
            </div>
          </div>

          {/* Slug */}

          <div className="menu-slug">{menu.slug}</div>

          {/* Path */}

          <div className="menu-path">{menu.path || "-"}</div>

          {/* Parent */}

          <div className="menu-parent">
            {menu.parent_id
              ? menus.find((m) => m.id === menu.parent_id)?.name || "-"
              : "Main Menu"}
          </div>

          {/* Sort Order */}

          <div className="menu-order">{menu.sort_order}</div>

          {/* Status */}

          <div>
            <button
              type="button"
              className={`status-badge ${
                menu.is_active ? "active" : "inactive"
              }`}
              onClick={() => toggleStatus(menu.id)}
            >
              {menu.is_active ? "Active" : "Inactive"}
            </button>
          </div>

          {/* Actions */}

          <div className="menu-actions">
            <button
              type="button"
              className="action-btn edit"
              onClick={() => handleEdit(menu)}
              title="Edit"
            >
              <Pencil size={16} />
            </button>

            <button
              type="button"
              className="action-btn delete"
              onClick={() => handleDelete(menu.id)}
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Submenus */}

        {hasChildren && expandedMenus.includes(menu.id) && (
          <div className="submenu-container">
            {children.map((child) => renderMenuRow(child))}
          </div>
        )}
      </div>
    );
  };

  // ========================================
  // Loading UI
  // ========================================

  if (loading) {
    return (
      <div className="menu-management-page">
        <div className="empty-state">
          <RefreshCw size={30} className="loading-icon" />

          <h3>Loading Menus...</h3>

          <p>Please wait while we load your menus.</p>
        </div>
      </div>
    );
  }

  // ========================================
  // Error UI
  // ========================================

  if (error) {
    return (
      <div className="menu-management-page">
        <div className="empty-state">
          <h3>Unable to Load Menus</h3>

          <p>{error}</p>

          <button className="add-menu-btn" onClick={fetchMenus}>
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // Main UI
  // ========================================

  return (
    <div className="menu-management-page">
      {/* ==================================
                Page Header
            ================================== */}

      <div className="page-header">
        <div>
          <h1>Menu Management</h1>

          <p>Manage your system menus and submenus.</p>
        </div>

        <button className="add-menu-btn" onClick={handleAdd}>
          <Plus size={18} />
          Add New Menu
        </button>
      </div>

      {/* ==================================
                Statistics
            ================================== */}

      <div className="menu-statistics">
        {/* Total Menus */}

        <div className="stat-card">
          <div className="stat-icon">
            <Menu size={22} />
          </div>

          <div>
            <h2>{menus.length}</h2>

            <p>Total Menus</p>
          </div>
        </div>

        {/* Main Menus */}

        <div className="stat-card">
          <div className="stat-icon">
            <LayoutDashboard size={22} />
          </div>

          <div>
            <h2>{mainMenus.length}</h2>

            <p>Main Menus</p>
          </div>
        </div>

        {/* Submenus */}

        <div className="stat-card">
          <div className="stat-icon">
            <FolderTree size={22} />
          </div>

          <div>
            <h2>{subMenus.length}</h2>

            <p>Submenus</p>
          </div>
        </div>

        {/* Active Menus */}

        <div className="stat-card">
          <div className="stat-icon success-icon">
            <CheckCircle size={22} />
          </div>

          <div>
            <h2>{activeMenus.length}</h2>

            <p>Active Menus</p>
          </div>
        </div>
      </div>

      {/* ==================================
                Menu Content
            ================================== */}

      <div className="menu-content-card">
        {/* Content Header */}

        <div className="menu-content-header">
          <div>
            <h3>System Menus</h3>

            <p>Manage your menu structure</p>
          </div>

          {/* Search */}

          <div className="menu-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search menus..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* ==================================
                    Table Header
                ================================== */}

        <div className="menu-table-header">
          <span>Menu Name</span>

          <span>Slug</span>

          <span>Path</span>

          <span>Parent</span>

          <span>Order</span>

          <span>Status</span>

          <span>Actions</span>
        </div>

        {/* ==================================
                    Table Body
                ================================== */}

        <div className="menu-table-body">
          {mainMenus

            .filter((menu) =>
              filteredMenus.some(
                (item) => item.id === menu.id || item.parent_id === menu.id,
              ),
            )

            .map((menu) => renderMenuRow(menu))}

          {/* Empty State */}

          {filteredMenus.length === 0 && (
            <div className="empty-state">
              <Menu size={35} />

              <h3>No Menus Found</h3>

              <p>
                {search
                  ? "Try another search keyword."
                  : "Start by creating your first menu."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ==================================
                Create / Edit Modal
            ================================== */}

      {showModal && (
        <div className="menu-modal-overlay">
          <div className="menu-modal">
            {/* Modal Header */}

            <div className="modal-header">
              <div>
                <h2>{editingMenu ? "Edit Menu" : "Create New Menu"}</h2>

                <p>Configure menu information and hierarchy.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={handleCloseModal}
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}

            <form onSubmit={handleSave}>
              {/* Menu Name */}

              <div className="form-group">
                <label>Menu Name *</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter menu name"
                  value={form.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Slug */}

              <div className="form-group">
                <label>Slug *</label>

                <input
                  type="text"
                  name="slug"
                  placeholder="e.g. user-management"
                  value={form.slug}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Frontend Path */}

              <div className="form-group">
                <label>Frontend Path</label>

                <input
                  type="text"
                  name="path"
                  placeholder="e.g. /users"
                  value={form.path}
                  onChange={handleInputChange}
                />
              </div>

              {/* Parent Menu */}

              <div className="form-group">
                <label>Parent Menu</label>

                <select
                  name="parent_id"
                  value={form.parent_id}
                  onChange={handleInputChange}
                >
                  <option value="">None (Main Menu)</option>

                  {mainMenus

                    .filter((menu) => menu.id !== editingMenu?.id)

                    .map((menu) => (
                      <option key={menu.id} value={menu.id}>
                        {menu.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Icon & Sort Order */}

              <div className="form-row">
                <div className="form-group">
                  <label>Icon Name</label>

                  <input
                    type="text"
                    name="icon"
                    placeholder="e.g. Users"
                    value={form.icon}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Sort Order</label>

                  <input
                    type="number"
                    name="sort_order"
                    min="0"
                    value={form.sort_order}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {/* Menu Status */}

              <div className="form-group status-form-group">
                <div>
                  <label>Menu Status</label>

                  <p>Enable or disable this menu.</p>
                </div>

                <label className="switch">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleInputChange}
                  />

                  <span className="slider"></span>
                </label>
              </div>

              {/* Modal Footer */}

              <div className="modal-footer">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button type="submit" className="save-btn" disabled={saving}>
                  <Save size={17} />

                  {saving
                    ? "Saving..."
                    : editingMenu
                      ? "Update Menu"
                      : "Create Menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
