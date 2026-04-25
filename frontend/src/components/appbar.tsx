import { NavLink } from 'react-router-dom';

export default function Appbar() {
  return (
    <nav className="border-b border-gray-200 bg-white px-6 py-3 flex items-center justify-around">
      <span className="text-sm font-medium text-gray-900 tracking-tight">
        Bill Manager
      </span>

      <div className="flex items-center gap-1">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `text-sm px-4 py-1.5 rounded-lg transition-colors ${
              isActive
                ? 'bg-gray-100 text-gray-900 font-medium'
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`
          }
        >
          Add Bill
        </NavLink>

        <NavLink
          to="/summary"
          className={({ isActive }) =>
            `text-sm px-4 py-1.5 rounded-lg transition-colors ${
              isActive
                ? 'bg-gray-100 text-gray-900 font-medium'
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`
          }
        >
          Summary Report
        </NavLink>
      </div>
    </nav>
  );
}