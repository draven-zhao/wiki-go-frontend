import { NavLink, Outlet } from 'react-router-dom';
import './layout.css';

function Layout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>⚙️ 运维管理系统</h1>
        </div>
        <nav className="sidebar-nav">
          <NavLink
            to="/search"
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : ''}`
            }
          >
            <span className="nav-icon">🔍</span>
            查询知识库
          </NavLink>
          <NavLink
            to="/alerts"
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : ''}`
            }
          >
            <span className="nav-icon">🚨</span>
            告警展示
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <p>Powered by Go + React</p>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
