import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/auth';

export default function Appbar() {
  const { user, logout } = useAuth();

  const isClerk = user?.role === "clerk";
  const isApprover = ["local", "district", "state"].includes(user?.role || "");

  return (
    <nav className="border-b border-gray-200 bg-white px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-8">
        {isClerk && (
          <span className="text-sm font-medium text-gray-900 tracking-tight">
            Bill Manager
          </span>
        )}

        <div className="flex items-center gap-1">
          {isClerk && (
            <>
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
            </>
          )}

          {isApprover && (
            <>
              <NavLink
                to="/approval"
                className={({ isActive }) =>
                  `text-sm px-4 py-1.5 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-gray-100 text-gray-900 font-medium'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                  }`
                }
              >
                Approvals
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
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-sm font-medium text-gray-900">{user?.name}</div>
          <div className="text-xs text-gray-500 capitalize">{user?.role}</div>
        </div>
        <button
          onClick={logout}
          className="text-sm px-3 py-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}