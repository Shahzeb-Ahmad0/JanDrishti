import { useContext, useState } from "react";
import { CensusContext } from "../../context/CensusContext";

import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  MapPin,
  BookOpen,
  Users,
  GraduationCap,
  ArrowLeftRight,
  History,
  CalendarDays,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { trackerData, loading, error } =
  useContext(CensusContext);

  const availableCount = trackerData.filter(
    (item) => item.status === "Available"
  ).length;

  const hasPublished = trackerData.some(
    (item) => item.status === "Published"
  );

  let censusStatus = "Awaiting Results";
  let statusColor = "bg-orange-400";

  if (loading) {
    censusStatus = "Checking Status";
    statusColor = "bg-gray-400";
  } else if (error) {
    censusStatus = "Status Unavailable";
    statusColor = "bg-red-400";
  } else if (
    trackerData.length > 0 &&
    availableCount === trackerData.length
  ) {
    censusStatus = "Results Available";
    statusColor = "bg-emerald-400";
  } else if (availableCount > 0) {
    censusStatus = "Partial Results";
    statusColor = "bg-emerald-400";
  } else if (hasPublished) {
    censusStatus = "Updates in Progress";
    statusColor = "bg-blue-400";
  }

  const menuItems = [
    {
      name: "Overview",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "States & Districts",
      path: "/states",
      icon: MapPin,
    },
    {
      name: "Religion",
      path: "/religion",
      icon: BookOpen,
    },
    {
      name: "Caste",
      path: "/caste",
      icon: Users,
    },
    {
      name: "Education",
      path: "/education",
      icon: GraduationCap,
    },
    {
      name: "Compare",
      path: "/compare",
      icon: ArrowLeftRight,
    },
    {
      name: "Historical Census",
      path: "/history",
      icon: History,
    },
    {
      name: "Census 2027 Tracker",
      path: "/tracker",
      icon: CalendarDays,
    },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-30 rounded-lg bg-[#075E59] p-2 text-white lg:hidden"
        aria-label="Open sidebar"
      >
        <Menu size={24} />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 flex h-dvh w-64 shrink-0
          flex-col bg-[#075E59] text-white
          transition-all duration-300
          lg:sticky lg:translate-x-0
          ${collapsed ? "lg:w-20" : "lg:w-64"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo Section */}
        <div className="flex h-20 items-center justify-between px-5">
          <div
            className={`flex items-center gap-3 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
              <span className="text-3xl font-extrabold text-[#075E59]">
                J
              </span>
            </div>

            <h1 className="text-2xl font-bold">
              JanDrishti
            </h1>
          </div>

          {/* Desktop Collapse Button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-lg p-2 transition-colors hover:bg-white/10 lg:block"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen size={22} />
            ) : (
              <PanelLeftClose size={22} />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="mt-4 flex-1 space-y-2 overflow-y-auto px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setMobileOpen(false)}
                title={item.name}
                aria-label={item.name}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg border-l-4
                  py-3.5 text-sm font-medium transition-all duration-200
                  ${
                    collapsed
                      ? "px-4 lg:justify-center lg:px-0"
                      : "px-4"
                  }
                  ${
                    isActive
                      ? "border-orange-400 bg-[#008F83] text-white"
                      : "border-transparent text-white/90 hover:bg-white/10"
                  }`
                }
              >
                <Icon size={21} className="shrink-0" />

                <span
                  className={`whitespace-nowrap ${
                    collapsed ? "lg:hidden" : ""
                  }`}
                >
                  {item.name}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Census Status */}
        <div className="mx-4 border-t border-white/25 py-6">
          <div
            className={`flex items-center gap-3 ${
              collapsed ? "lg:justify-center" : ""
            }`}
            title={`2027 · ${censusStatus}`}
          >
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusColor}`}
            />

            <p
              className={`text-sm text-white/90 ${
                collapsed ? "lg:hidden" : ""
              }`}
            >
              2027 · {censusStatus}
            </p>
          </div>
</div>
      </aside>
    </>
  );
}

export default Sidebar;