import { useEffect, useState, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";

import { menuService } from "../../services/menuService";
import { useAuth } from "../../context/AuthContext";

// Cache menus outside component
let cachedMenus = null;

export default function Sidebar() {
  const { isSuperAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Sidebar states
  const [menus, setMenus] = useState(cachedMenus || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedMenus, setExpandedMenus] = useState({});

  // Fetch menus
  const fetchMenus = useCallback(async (forceRefresh = false) => {
    // Use cache if available
    if (cachedMenus !== null && !forceRefresh) {
      setMenus(cachedMenus);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await menuService.getSidebar();

      console.log("Sidebar API Response:", response);

      if (response?.success) {
        cachedMenus = response.data || [];
        setMenus(cachedMenus);
      } else {
        setMenus([]);
        setError(response?.message || "Unable to load sidebar menus.");
      }
    } catch (error) {
      console.error("Sidebar Error:", error.response?.data || error);

      setError(error.response?.data?.message || "Failed to load sidebar.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch only after authentication is restored
  useEffect(() => {
    if (authLoading) return;

    fetchMenus();
  }, [authLoading, fetchMenus]);

  // Toggle parent menu
  const toggleMenu = (menuId) => {
    setExpandedMenus((previous) => ({
      ...previous,
      [menuId]: !previous[menuId],
    }));
  };

  // Dynamic Lucide icon
  const getIcon = (iconName, size = 20) => {
    const Icon = Icons[iconName] || Icons.Circle;

    return <Icon size={size} strokeWidth={1.8} />;
  };

  return (
    <aside className="fixed left-0 top-0 z-40 w-64 h-screen bg-[#17191F] text-gray-300 flex flex-col border-r border-white/5 shadow-xl overflow-hidden">
      {/* LOGO */}
      <div className="h-20 shrink-0 flex items-center gap-3 px-6 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
          <Icons.Sparkles size={23} className="text-white" />
        </div>

        <div>
          <h1 className="text-lg font-bold text-white tracking-wide">
            My Beauty
          </h1>

          <p className="text-xs text-gray-500 tracking-widest uppercase">
            Salon Management
          </p>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 min-h-0 p-4 space-y-3 overflow-y-auto overflow-x-hidden">
        <p className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[2px] text-gray-500">
          Navigation
        </p>

        {/* SUPER ADMIN MENU BUTTON */}
        {isSuperAdmin && (
          <button
            onClick={() => navigate("/system/menu-management")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <Icons.Menu size={20} />

            <span className="font-semibold text-sm">Menu</span>
          </button>
        )}

        {/* BRANCH MANAGEMENT */}
        <NavLink
          to="/system/branches"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              isActive
                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`
          }
        >
          <Icons.Store size={20} />
          <span className="font-semibold text-sm">Branches</span>
        </NavLink>

        {/* DATABASE MENUS */}
        <div className="space-y-2">
          {/* ERROR */}
          {!loading && error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
              <p className="text-sm text-red-400">{error}</p>

              <button
                onClick={() => fetchMenus(true)}
                className="mt-3 text-xs font-semibold text-rose-400 hover:text-rose-300"
              >
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && menus.length === 0 && (
            <div className="px-4 py-5 text-center">
              <Icons.MenuSquare
                size={28}
                className="mx-auto mb-2 text-gray-600"
              />

              <p className="text-sm text-gray-500">No menus available.</p>
            </div>
          )}

          {/* MENU LIST */}
          {menus.map((menu) => {
            const hasChildren = menu.children?.length > 0;

            const isExpanded = expandedMenus[menu.id];

            return (
              <div key={menu.id}>
                {/* PARENT MENU */}
                {hasChildren ? (
                  <button
                    onClick={() => toggleMenu(menu.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                      isExpanded
                        ? "bg-white/10 text-white"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {getIcon(menu.icon)}

                      <span className="text-sm font-medium">{menu.name}</span>
                    </div>

                    {isExpanded ? (
                      <Icons.ChevronDown size={16} />
                    ) : (
                      <Icons.ChevronRight size={16} />
                    )}
                  </button>
                ) : (
                  <NavLink
                    to={menu.path || "#"}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                        isActive
                          ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`
                    }
                  >
                    {getIcon(menu.icon)}

                    <span className="text-sm font-medium">{menu.name}</span>
                  </NavLink>
                )}

                {/* SUBMENUS */}
                {hasChildren && isExpanded && (
                  <div className="ml-5 mt-2 mb-2 pl-4 border-l border-white/10 space-y-1">
                    {menu.children.map((child) => (
                      <NavLink
                        key={child.id}
                        to={child.path || "#"}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                            isActive
                              ? "bg-rose-500/15 text-rose-400 border-l-2 border-rose-500"
                              : "text-gray-500 hover:text-white hover:bg-white/5"
                          }`
                        }
                      >
                        {getIcon(child.icon, 17)}

                        <span>{child.name}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {/* FOOTER */}
      <div className="shrink-0 p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center">
            <Icons.Sparkles size={18} className="text-white" />
          </div>

          <div>
            <p className="text-sm font-semibold text-white">My Beauty Salon</p>

            <p className="text-xs text-gray-500">Management System</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
