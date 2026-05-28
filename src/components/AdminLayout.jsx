import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, UserCheck } from 'lucide-react';
import { clearSession } from '@shared/authStorage.js';
import { Button } from '@shared/components/ui/button.jsx';

const navClass = ({ isActive }) =>
  `flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium ${
    isActive ? 'text-primary' : 'text-muted-foreground'
  }`;

export default function AdminLayout({ children, title }) {
  const navigate = useNavigate();

  function logout() {
    clearSession();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-card px-4 py-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            WeCare Admin
          </p>
          {title && <h1 className="text-lg font-bold">{title}</h1>}
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={logout} aria-label="Logout">
          <LogOut className="h-4 w-4" />
        </Button>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-24 pt-4">{children}</main>
      <nav className="fixed bottom-0 left-0 right-0 border-t bg-card">
        <div className="mx-auto flex max-w-4xl">
          <NavLink to="/dashboard" className={navClass}>
            <LayoutDashboard className="h-5 w-5" />
            Overview
          </NavLink>
          <NavLink to="/nurses" className={navClass}>
            <UserCheck className="h-5 w-5" />
            Nurses
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
