import { NavLink } from 'react-router-dom';
import { Button } from '../ui/button';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/daily-entry', label: 'Inserimento' },
  { to: '/services', label: 'Prestazioni' },
  { to: '/employees', label: 'Dipendenti' },
  { to: '/collaborators', label: 'Collaboratori' },
  { to: '/reports', label: 'Report' },
  { to: '/settings', label: 'Impostazioni' }
];

export function Navigation() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container flex h-16 items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Studio Medico Daleffe</h1>
        </div>
        <nav className="flex items-center space-x-2">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'text-primary' : 'text-muted-foreground')}>
              {({ isActive }) => (
                <Button variant={isActive ? 'default' : 'ghost'} size="sm">
                  {link.label}
                </Button>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
