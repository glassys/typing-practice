import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: '仪表盘', icon: '⌘' },
  { to: '/lesson', label: '教程', icon: '📚' },
  { to: '/challenge', label: '挑战', icon: '⚡' },
  { to: '/import', label: '导入', icon: '📋' },
  { to: '/analytics', label: '分析', icon: '📊' },
  { to: '/settings', label: '设置', icon: '⚙' },
];

export function Sidebar() {
  return (
    <nav className="flex h-full w-48 flex-col border-r border-gray-200 bg-white px-3 py-6 dark:border-gray-800 dark:bg-surface-dark">
      <div className="mb-8 px-3">
        <h1 className="font-mono text-lg font-medium tracking-tight">TypePractice</h1>
      </div>
      <ul className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-gray-100 text-text-light dark:bg-gray-800 dark:text-text-dark font-medium'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-text-light dark:text-gray-400 dark:hover:bg-gray-800/50 dark:hover:text-text-dark'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
