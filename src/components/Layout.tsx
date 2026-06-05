import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Car, Clock, User, LogOut } from 'lucide-react';

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/signin');
  };

  const navItems = [
    { to: '/', icon: Car, label: 'Book' },
    { to: '/rides', icon: Clock, label: 'Rides' },
    { to: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <header style={{
        background: 'var(--neutral-900)',
        color: '#fff',
        padding: '0 24px',
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px',
            background: 'var(--accent-400)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Car size={18} color="var(--neutral-900)" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '18px', letterSpacing: '-0.5px' }}>CityCab</span>
        </div>
        {user && (
          <button onClick={handleSignOut} style={{
            color: 'var(--neutral-400)', display: 'flex', alignItems: 'center', gap: '6px',
            fontSize: '13px', padding: '6px 12px', borderRadius: 'var(--radius-sm)',
            transition: 'var(--transition)',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'var(--neutral-800)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--neutral-400)'; e.currentTarget.style.background = 'none'; }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        )}
      </header>

      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg-secondary)' }}>
        <Outlet />
      </main>

      {user && (
        <nav style={{
          background: 'var(--bg)',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          height: '64px',
          flexShrink: 0,
        }}>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                color: isActive ? 'var(--primary-600)' : 'var(--neutral-500)',
                transition: 'var(--transition)',
                fontSize: '11px',
                fontWeight: isActive ? 600 : 400,
              })}
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
