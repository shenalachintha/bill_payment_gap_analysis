import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, DollarSign, FileText, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, PieChart, Shield, Sparkles, TrendingUp, Users, Activity, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navigationItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/reports', label: 'Reports', icon: FileText },
];

const dashboardOverviewLinks = [
  { href: '/dashboard#kpi-overview', hash: 'kpi-overview', label: 'KPI Overview', badge: '5 Metrics', icon: LayoutDashboard },
  { href: '/dashboard#category-cards', hash: 'category-cards', label: 'Category Summary Cards', badge: '5 Categories', icon: Users },
  { href: '/dashboard#transaction-analysis', hash: 'transaction-analysis', label: 'Transaction Search', badge: 'Lookup', icon: Users },
];

const categorySubcategories = [
  {
    href: '/dashboard#category-count',
    hash: 'category-count',
    label: 'Customer Count',
    sublabel: 'Volume by Gap',
    badge: 'Chart 1',
    icon: BarChart3,
    activeGradient: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/40 text-emerald-300',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  },
  {
    href: '/dashboard#category-revenue',
    hash: 'category-revenue',
    label: 'Revenue Analysis',
    sublabel: 'Collected Income',
    badge: 'Chart 2',
    icon: DollarSign,
    activeGradient: 'from-blue-500/20 to-indigo-500/10 border-blue-500/40 text-blue-300',
    badgeBg: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  },
  {
    href: '/dashboard#category-share',
    hash: 'category-share',
    label: 'Market Share Mix',
    sublabel: '% Category Mix',
    badge: 'Chart 3',
    icon: PieChart,
    activeGradient: 'from-purple-500/20 to-pink-500/10 border-purple-500/40 text-purple-300',
    badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  },
];

const pageMeta = {
  '/dashboard': {
    title: 'Operations Dashboard',
    subtitle: 'Live KPI metrics, weekly category breakdown analytics, customer search, and transaction intelligence.',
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

  const showDashboardSubcategories = location.pathname.startsWith('/dashboard');
  const activeDashboardHash = location.hash?.replace('#', '') || 'category-count';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const shellNavigation = (
    <nav className="space-y-1.5">
      {navigationItems.map(({ to, label, icon: Icon }) => {
        const isDashboard = to === '/dashboard';

        return (
          <div key={to} className="space-y-1.5">
            <NavLink
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all duration-200 ${isActive ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/25 ring-1 ring-white/20' : 'text-slate-300 hover:bg-white/10 hover:text-white'} ${sidebarCollapsed ? 'justify-center' : ''}`}
            >
              <Icon size={19} className="shrink-0 opacity-95" />
              <span className={`${sidebarCollapsed ? 'hidden' : 'inline'} lg:inline`}>{label}</span>
            </NavLink>

            {isDashboard && showDashboardSubcategories && !sidebarCollapsed && (
              <div className="ml-3 space-y-4 border-l-2 border-slate-800/80 pl-3.5 pt-1">
                {/* General Overview Section */}
                <div className="space-y-1">
                  <p className="px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400/80">Navigation Jump</p>
                  {dashboardOverviewLinks.map((item) => {
                    const isActive = activeDashboardHash === item.href.replace('/dashboard#', '');
                    const ItemIcon = item.icon;

                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-all ${isActive ? 'bg-white/10 text-cyan-300 font-semibold ring-1 ring-cyan-400/30' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
                      >
                        <span className="flex items-center gap-2">
                          <ItemIcon size={14} className={isActive ? 'text-cyan-400' : 'text-slate-400'} />
                          <span>{item.label}</span>
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${isActive ? 'bg-cyan-400/20 text-cyan-200' : 'bg-white/5 text-slate-400'}`}>
                          {item.badge}
                        </span>
                      </a>
                    );
                  })}
                </div>

                {/* Subcategories under Category Breakdown */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-400">Category Breakdown</p>
                    <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                  </div>

                  {categorySubcategories.map((sub) => {
                    const isActive = activeDashboardHash === sub.hash;
                    const SubIcon = sub.icon;

                    return (
                      <a
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`group relative flex items-center justify-between rounded-xl px-2.5 py-2.5 text-xs transition-all duration-200 border ${isActive ? `bg-gradient-to-r ${sub.activeGradient} shadow-md` : 'border-transparent text-slate-300 hover:bg-white/5 hover:border-slate-800'}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${isActive ? 'bg-white/20 text-white' : 'bg-slate-800/80 text-slate-400 group-hover:text-slate-200'}`}>
                            <SubIcon size={14} />
                          </div>
                          <div className="truncate">
                            <p className={`font-semibold truncate ${isActive ? 'text-white' : 'text-slate-200 group-hover:text-white'}`}>{sub.label}</p>
                            <p className="text-[10px] text-slate-400 truncate">{sub.sublabel}</p>
                          </div>
                        </div>

                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold border ${isActive ? sub.badgeBg : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                          {sub.badge}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.12),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(15,118,110,0.10),_transparent_30%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] text-slate-900">
      <div className="flex min-h-screen">
        <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-40 w-72 transform border-r border-white/10 bg-slate-950/95 px-4 py-5 text-white shadow-2xl shadow-slate-950/30 transition-transform duration-300 lg:static lg:translate-x-0 lg:flex lg:flex-col ${sidebarCollapsed ? 'lg:w-24' : 'lg:w-72'}`}>
          {/* Brand Header */}
          <div className={`mb-6 flex items-center justify-between gap-3 ${sidebarCollapsed ? 'lg:justify-center' : 'lg:justify-start'}`}>
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-500/30">
                <BarChart3 size={20} />
                <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-950 bg-emerald-400 animate-pulse" />
              </div>
              <div className={`${sidebarCollapsed ? 'hidden' : 'block'} lg:block`}>
                <p className="text-sm font-bold tracking-[0.24em] text-blue-200">LECO</p>
                <p className="text-[10px] font-medium text-slate-400">Payment Gap Analytics</p>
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

          {/* System Status Card */}
          <div className={`mb-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-transparent p-4 ${sidebarCollapsed ? 'lg:px-3' : ''}`}>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
                <Shield size={17} />
              </div>
              <div className={`${sidebarCollapsed ? 'hidden' : 'block'} lg:block`}>
                <p className="text-xs font-bold text-white">Secure Portal</p>
                <p className="text-[10px] text-slate-400">JWT Protected Session</p>
              </div>
            </div>
            <div className={`grid gap-2 text-xs ${sidebarCollapsed ? 'lg:grid-cols-1' : 'grid-cols-2'}`}>
              <div className="rounded-xl bg-white/[0.05] p-2.5 border border-white/[0.06]">
                <p className="text-[10px] text-slate-500 font-medium">View</p>
                <p className={`mt-0.5 font-bold text-white ${sidebarCollapsed ? 'lg:hidden' : ''}`}>{currentSection}</p>
              </div>
              <div className={`${sidebarCollapsed ? 'lg:hidden' : ''} rounded-xl bg-white/[0.05] p-2.5 border border-white/[0.06]`}>
                <p className="text-[10px] text-slate-500 font-medium">Role</p>
                <p className="mt-0.5 font-bold text-white">{user?.role || 'User'}</p>
              </div>
            </div>
          </div>

          {shellNavigation}

          {/* User Profile Section */}
          <div className={`mt-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-4 ${sidebarCollapsed ? 'lg:px-3' : ''}`}>
            <div className="flex items-center gap-3 text-white">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/20">
                {(user?.username || 'U').charAt(0).toUpperCase()}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-950 bg-emerald-400" />
              </div>
              <div className={`${sidebarCollapsed ? 'hidden' : 'block'} lg:block min-w-0`}>
                <p className="text-sm font-bold text-white truncate">{user?.username || 'Operator'}</p>
                <p className="text-[10px] text-slate-400 truncate">Active Session</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className={`mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-red-500/15 hover:text-red-300 hover:border-red-500/30 ${sidebarCollapsed ? 'lg:px-3' : ''}`}
          >
            <LogOut size={15} />
            <span className={`${sidebarCollapsed ? 'hidden' : 'inline'} lg:inline`}>Sign Out</span>
          </button>
        </aside>

        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header Bar */}
          <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/85 px-4 py-3.5 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950 lg:hidden"
                  aria-label="Open sidebar"
                >
                  <Menu size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((value) => !value)}
                  className="hidden items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950 lg:inline-flex"
                  aria-label="Toggle sidebar width"
                >
                  <PanelLeftOpen size={18} />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">Enterprise Dashboard</p>
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live
                    </span>
                  </div>
                  <h1 className="text-lg font-bold text-slate-950 sm:text-xl">LECO Bill Payment Gap Analytics</h1>
                </div>
              </div>

              <div className="hidden items-center gap-2.5 md:flex">
                <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm">
                  <p className="text-[10px] font-medium text-slate-400">Signed in as</p>
                  <p className="text-sm font-bold text-slate-900">{user?.username || 'Operator'}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-slate-950/15 transition hover:bg-slate-800"
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              {/* Page Hero Banner */}
              <section className="mb-6 overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/80 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                <div className="relative flex flex-col gap-4 border-b border-slate-200/70 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
                  {/* Subtle gradient accent at top */}
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 opacity-80" />

                  <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-700">
                      <Sparkles size={12} />
                      Live workspace
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{currentPageMeta.title}</h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{currentPageMeta.subtitle}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:min-w-[280px]">
                    <div className="rounded-xl bg-slate-50/80 border border-slate-100 px-3.5 py-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">User</p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900">{user?.username || 'Operator'}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50/80 border border-slate-100 px-3.5 py-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Access</p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900">{user?.role || 'User'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 px-5 py-3 text-xs font-medium text-slate-500 sm:px-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-100 px-2.5 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Session active
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 px-2.5 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    {currentSection}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 border border-cyan-100 px-2.5 py-1">
                    <Zap size={11} className="text-cyan-600" />
                    Real-time analytics
                  </span>
                </div>
              </section>
              <Outlet />
            </div>
          </main>

          <footer className="border-t border-slate-200/80 bg-white/70 px-4 py-3.5 backdrop-blur-sm sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-col gap-1 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-medium">LECO Customer Bill Payment Gap Analytics Portal</p>
              <p>Operational reporting and customer payment intelligence</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default PortalShell;