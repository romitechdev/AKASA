import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Shield, Server, ClipboardList, Users, LogOut, ChevronRight, FileSearch } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { mockRequests } from '../data/mockData';

function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    if (logout) logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const pendingCount = mockRequests.filter((r) => r.status === 'PENDING').length;

  const getBreadcrumbs = () => {
    const path = location.pathname;
    const crumbs = [{ label: 'Home', path: '/dashboard' }];

    if (path.startsWith('/vpn')) {
      crumbs.push({ label: 'VPN Access', path: '/vpn' });
      if (path === '/vpn/new') crumbs.push({ label: 'New Request', path: null });
    } else if (path === '/vm/new') {
      crumbs.push({ label: 'Virtual Machines', path: '/vm' });
      crumbs.push({ label: 'New Request', path: null });
    } else if (path.startsWith('/vm/extend')) {
      crumbs.push({ label: 'Virtual Machines', path: '/vm' });
      crumbs.push({ label: 'Extend Instance', path: null });
    } else if (path.startsWith('/vm/')) {
      crumbs.push({ label: 'Virtual Machines', path: '/vm' });
      crumbs.push({ label: 'VM Details', path: null });
    } else if (path.startsWith('/vm')) {
      crumbs.push({ label: 'Virtual Machines', path: '/vm' });
    } else if (path.startsWith('/admin/requests/')) {
      crumbs.push({ label: 'Admin', path: '/admin' });
      crumbs.push({ label: 'Pending Requests', path: '/admin/requests' });
      crumbs.push({ label: 'Request Details', path: null });
      } else if (path.startsWith('/admin/requests')) {
        crumbs.push({ label: 'Admin', path: '/admin' });
        crumbs.push({ label: 'Pending Requests', path: null });
        } else if (path.startsWith('/admin/users')) {
        crumbs.push({ label: 'Admin', path: '/admin' });
        crumbs.push({ label: 'User Management', path: null });
      } else if (path.startsWith('/admin/audit-logs')) {
        crumbs.push({ label: 'Admin', path: '/admin' });
        crumbs.push({ label: 'Audit Logs', path: null });
      } else if (path === '/admin') {
        crumbs.push({ label: 'Admin Dashboard', path: null });
      } else if (path === '/dashboard') {
        crumbs.push({ label: 'Dashboard', path: null });
      }
    return crumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <div className="app-layout">
      {/* Topbar */}
      <header className="app-topbar">
        <Link to="/dashboard" className="app-topbar__brand">
          <span className="app-topbar__brand-name">AKASA</span><span className="app-topbar__brand-sub">.syntesa.net</span>
        </Link>
        
        <div className="app-topbar__spacer" />

        <div className="app-topbar__user">
          <div className="app-topbar__user-info">
            <span className="app-topbar__user-name">{user?.name}</span>
            <span className="app-topbar__user-role">{isAdmin ? 'Admin' : 'User'}</span>
          </div>
          <div className="app-topbar__avatar">
            {getInitials(user?.name)}
          </div>
          <button className="btn btn--link app-topbar__logout" onClick={handleLogout} title="Sign Out">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="app-body">
        {/* Sidebar */}
        <aside className="app-sidebar">
          <div className="app-sidebar__scroll">
            <div className="app-sidebar__section">
              <div className="app-sidebar__section-title">Main</div>
              <NavLink to="/dashboard" end className={({ isActive }) => `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`}>
                <LayoutDashboard size={16} />
                Dashboard
              </NavLink>
            </div>

            <div className="app-sidebar__section">
              <div className="app-sidebar__section-title">Services</div>
              <NavLink to="/vpn" className={({ isActive }) => `app-sidebar__link${isActive || location.pathname.startsWith('/vpn') ? ' app-sidebar__link--active' : ''}`}>
                <Shield size={16} />
                VPN Access
              </NavLink>
              <NavLink to="/vm" className={({ isActive }) => `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`}>
                <Server size={16} />
                Virtual Machines
              </NavLink>
            </div>

            {isAdmin && (
              <div className="app-sidebar__section">
                <div className="app-sidebar__section-title">Administration</div>
                <NavLink to="/admin" end className={({ isActive }) => `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`}>
                  <LayoutDashboard size={16} />
                  Overview
                </NavLink>
                <NavLink to="/admin/requests" className={({ isActive }) => `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`}>
                  <ClipboardList size={16} />
                  Pending Requests
                  {pendingCount > 0 && (
                    <span className="app-sidebar__link-badge app-sidebar__link-badge--warning">
                      {pendingCount}
                    </span>
                  )}
                </NavLink>
                <NavLink to="/admin/users" className={({ isActive }) => `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`}>
                  <Users size={16} />
                  User Management
                </NavLink>
                <NavLink to="/admin/audit-logs" className={({ isActive }) => `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`}>
                  <FileSearch size={16} />
                  Audit Logs
                </NavLink>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="app-main">
          <div className="app-subheader">
            <nav className="breadcrumbs">
              {breadcrumbs.map((crumb, index) => (
                <span key={crumb.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {index > 0 && <span className="breadcrumbs__separator"><ChevronRight size={14} /></span>}
                  {crumb.path && index < breadcrumbs.length - 1 ? (
                    <NavLink to={crumb.path}>{crumb.label}</NavLink>
                  ) : (
                    <span className="breadcrumbs__current">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>
          <div className="app-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Layout;
