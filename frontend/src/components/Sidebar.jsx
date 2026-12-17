
import React from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileSearch,
  Bookmark,
  UserRound,
} from "lucide-react";

function Sidebar() {
  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Resume Analyzer", path: "/resume-analyzer", icon: FileSearch },
    { name: "Job Recommendations", path: "/recommendations", icon: BriefcaseBusiness },
  ];

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto bg-slate-950 p-6 text-white md:flex">

      <div className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight">
          JobScope <span className="text-blue-400">AI</span>
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Smart Job Market Intelligence
        </p>
      </div>

      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Main Menu
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl bg-slate-900 p-4">
        <p className="text-sm font-semibold">JobScope AI</p>
        {/* <p className="mt-1 text-xs text-slate-400">
          College Mini Project
        </p> */}
      </div>

    </aside>
  );
}

export default Sidebar;
