import { useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const Header = ({ dashboardType = "system" }) => {
  const { user } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  const userName = user?.name || "Administrator";
  const roleName = user?.role?.name || user?.role_slug || "User";

  const initials = userName
    .split(" ")
    .map((name) => name[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="h-20 bg-white border-b border-[#EAE8E3] px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Page Information */}
      <div>
        <h1 className="text-xl font-bold text-[#222222]">
          {dashboardType === "system" ? "System Dashboard" : "Branch Dashboard"}
        </h1>

        <p className="text-sm text-gray-400 mt-1">Welcome back, {userName}</p>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-5">
        {/* Search */}
        <div className="hidden md:flex items-center bg-[#F8F7F4] rounded-xl px-4 py-2.5 w-64">
          <Search size={18} className="text-gray-400" />

          <input
            type="text"
            placeholder="Search anything..."
            className="bg-transparent outline-none border-none ml-2 w-full text-sm text-gray-700 placeholder:text-gray-400"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl hover:bg-[#F8F7F4] transition">
          <Bell size={21} className="text-gray-600" />

          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        {/* Divider */}
        <div className="h-10 w-px bg-gray-200"></div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-3 hover:bg-[#F8F7F4] p-2 rounded-xl transition"
          >
            {/* Avatar */}
            <div className="w-10 h-10 rounded-xl bg-[#EDE9E1] flex items-center justify-center text-[#292929] font-bold">
              {initials}
            </div>

            {/* User Information */}
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-[#222222]">{userName}</p>

              <p className="text-xs text-gray-400 capitalize">
                {roleName.replaceAll("-", " ")}
              </p>
            </div>

            <ChevronDown size={16} className="text-gray-400" />
          </button>

          {/* Dropdown */}
          {showProfile && (
            <div className="absolute right-0 top-14 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800">
                  {userName}
                </p>

                <p className="text-xs text-gray-400 mt-1">{user?.email}</p>
              </div>

              <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:bg-[#F8F7F4]">
                <User size={17} />
                My Profile
              </button>

              <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:bg-[#F8F7F4]">
                <Settings size={17} />
                Settings
              </button>

              <div className="border-t border-gray-100 mt-1 pt-1">
                <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50">
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
