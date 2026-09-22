import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWrench, faGlobe, faBox } from '@fortawesome/free-solid-svg-icons';
import './BottomNav.css';

interface NavItem {
  key: string;
  label: string;
  icon: any;
  path: string;
  isActive: (pathname: string) => boolean;
}

const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems: NavItem[] = [
    {
      key: 'work',
      label: 'Work',
      icon: faWrench,
      path: '/reactive-maintenance',
      isActive: (pathname) =>
        pathname.startsWith('/reactive-maintenance') ||
        pathname.startsWith('/preventive-maintenance'),
    },
    {
      key: 'projects',
      label: 'Projects',
      icon: faGlobe,
      path: '/installation',
      isActive: (pathname) => pathname.startsWith('/installation'),
    },
    {
      key: 'inventory',
      label: 'Inventory',
      icon: faBox,
      path: '/inventory',
      isActive: (pathname) => pathname.startsWith('/inventory'),
    },
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
      <div className="mobile-bottom-nav-container">
        {navItems.map((item) => {
          const active = item.isActive(location.pathname);
          return (
            <button
              key={item.key}
              type="button"
              className={`mobile-bottom-nav-item ${active ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              aria-current={active ? 'page' : undefined}
            >
              <div className="mobile-bottom-nav-icon">
                <FontAwesomeIcon icon={item.icon} />
              </div>
              <span className="mobile-bottom-nav-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
