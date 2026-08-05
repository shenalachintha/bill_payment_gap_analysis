import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, FileText, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Shield, Sparkles, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navigationItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/reports', label: 'Reports', icon: FileText },
];

const dashboardQuickLinks = [
  { href: '#kpi-overview', label: 'KPI Overview' },
  { href: '#weekly-summary', label: 'Category Breakdown' },
  { href: '#transaction-analysis', label: 'Transactions' },
];

const pageMeta = {
  '/dashboard': {
    title: 'Operations Dashboard',
    subtitle: 'Live KPI cards, weekly analytics, customer search, and transaction analysis.',
  },
  '/reports': {
    title: 'Reports & Exports',
    subtitle: 'Filtered reporting, export controls, and customer-level payment review.',
  },
};

const PortalShell = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const currentSection = useMemo(() => {
    const activeItem = navigationItems.find((item) => location.pathname.startsWith(item.to));
    return activeItem?.label || 'Portal';
  }, [location.pathname]);

  const currentPageMeta = useMemo(() => {
    const activeItem = navigationItems.find((item) => location.pathname.startsWith(item.to));
    return pageMeta[activeItem?.to] || {
      title: 'Portal Overview',
      subtitle: 'A secure workspace for bill payment gap analytics and operational reporting.',
    };
  }, [location.pathname]);

  const showDashboardQuickLinks = location.pathname.startsWith('/dashboard');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const shellNavigation = (
    <nav className="space-y-1">
      {navigationItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) => `group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white shadow-lg shadow-slate-950/20' : 'text-slate-300 hover:bg-white/5 hover:text-white'} ${sidebarCollapsed ? 'justify-center' : ''}`}
        >
          <Icon size={18} className="shrink-0 opacity-90" />
          <span className={`${sidebarCollapsed ? 'hidden' : 'inline'} lg:inline`}>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.12),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(15,118,110,0.10),_transparent_30%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] text-slate-900">
      <div className="flex min-h-screen">
        <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-40 w-72 transform border-r border-white/10 bg-slate-950/95 px-4 py-5 text-white shadow-2xl shadow-slate-950/30 transition-transform duration-300 lg:static lg:translate-x-0 lg:flex lg:flex-col ${sidebarCollapsed ? 'lg:w-24' : 'lg:w-72'}`}>
          <div className={`mb-6 flex items-center justify-between gap-3 ${sidebarCollapsed ? 'lg:justify-center' : 'lg:justify-start'}`}>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-500/30">
                <BarChart3 size={20} />
              </div>
              <div className={`${sidebarCollapsed ? 'hidden' : 'block'} lg:block`}>
                <p className="text-sm font-semibold tracking-[0.24em] text-blue-200">LECO</p>
                <p className="text-xs text-slate-400">Payment Gap Analytics</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarCollapsed((value) => !value)}
                className="hidden rounded-xl border border-white/10 p-2 text-slate-300 transition hover:bg-white/5 lg:inline-flex"
                aria-label="Toggle sidebar width"
              >
                {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-xl border border-white/10 p-2 text-slate-300 transition hover:bg-white/5 lg:hidden"
                aria-label="Close menu"
              >
                <PanelLeftClose size={18} />
              </button>
            </div>
          </div>

          <div className={`mb-6 rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur ${sidebarCollapsed ? 'lg:px-3' : ''}`}>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-200">
                <Shield size={18} />
              </div>
              <div className={`${sidebarCollapsed ? 'hidden' : 'block'} lg:block`}>
                <p className="text-sm font-semibold text-white">Secure Portal</p>
                <p className="text-xs text-slate-400">JWT protected session</p>
              </div>
            </div>
            <div className={`grid gap-3 text-xs text-slate-300 ${sidebarCollapsed ? 'lg:grid-cols-1' : 'grid-cols-2'}`}>
              <div className="rounded-2xl bg-white/5 p-3">
                <p className="text-slate-500">Current View</p>
                <p className={`mt-1 font-semibold text-white ${sidebarCollapsed ? 'lg:hidden' : ''}`}>{currentSection}</p>
              </div>
              <div className={`${sidebarCollapsed ? 'lg:hidden' : ''} rounded-2xl bg-white/5 p-3`}>
                <p className="text-slate-500">Role</p>
                <p className="mt-1 font-semibold text-white">{user?.role || 'User'}</p>
              </div>
            </div>
          </div>

          {shellNavigation}

          {showDashboardQuickLinks && (
            <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
              <div className="mb-3 flex items-center gap-2 text-white">
                <Sparkles size={16} className="text-cyan-300" />
                <span className="font-semibold">Dashboard sections</span>
              </div>
              <div className="space-y-2">
                {dashboardQuickLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <span>{item.label}</span>
                    <span className="text-xs text-slate-500">Jump</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className={`mt-6 rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300 ${sidebarCollapsed ? 'lg:px-3' : ''}`}>
            <div className="flex items-center gap-3 text-white">
              <Users size={18} className="text-blue-300" />
              <span className={`${sidebarCollapsed ? 'hidden' : 'font-semibold'} lg:font-semibold lg:inline`}>{user?.username || 'Operator'}</span>
            </div>
            <p className={`${sidebarCollapsed ? 'hidden' : 'mt-2'} text-xs leading-5 text-slate-400 lg:mt-2 lg:block`}>
              Dashboard, reports, customer analytics, and exports in one controlled workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className={`mt-4 inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 ${sidebarCollapsed ? 'lg:px-3' : ''}`}
          >
            <LogOut size={16} />
            <span className={`${sidebarCollapsed ? 'hidden' : 'inline'} lg:inline`}>Sign Out</span>
          </button>
        </aside>

        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-white/70 bg-white/80 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950 lg:hidden"
                  aria-label="Open sidebar"
                >
                  <Menu size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((value) => !value)}
                  className="hidden items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950 lg:inline-flex"
                  aria-label="Toggle sidebar width"
                >
                  <PanelLeftOpen size={18} />
                </button>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Enterprise Dashboard</p>
                  <h1 className="text-xl font-bold text-slate-950">LECO Customer Bill Payment Gap Analytics</h1>
                </div>
              </div>

              <div className="hidden items-center gap-3 md:flex">
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
                  <p className="text-xs text-slate-400">Signed in as</p>
                  <p className="text-sm font-semibold text-slate-900">{user?.username || 'Operator'}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/20 transition hover:bg-slate-800"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <section className="mb-6 overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/80 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                <div className="flex flex-col gap-4 border-b border-slate-200/70 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
                  <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                      <Sparkles size={12} />
                      Live workspace
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{currentPageMeta.title}</h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{currentPageMeta.subtitle}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:min-w-[300px]">
                    <div className="rounded-2xl bg-slate-50 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Signed in</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{user?.username || 'Operator'}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Access level</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{user?.role || 'User'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 px-5 py-4 text-xs font-medium text-slate-500 sm:px-6">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Session active
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    {currentSection}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                    <span className="h-2 w-2 rounded-full bg-cyan-500" />
                    Dashboard analytics ready
                  </span>
                </div>
              </section>
              <Outlet />
            </div>
          </main>

          <footer className="border-t border-slate-200/80 bg-white/70 px-4 py-4 backdrop-blur-sm sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
              <p>LECO Customer Bill Payment Gap Analytics Portal</p>
              <p>Operational reporting and customer payment intelligence</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default PortalShell;