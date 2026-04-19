import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Home, LogOut, PlusCircle, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { Button } from './ui/button';

export default function Navbar() {
  const location = useLocation();
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Asosiy', path: '/', icon: Home },
    { name: 'Ishlar', path: '/jobs', icon: Briefcase },
  ];

  if (user?.role === 'EMPLOYER') {
    navLinks.push({ name: 'E\'lon berish', path: '/create-job', icon: PlusCircle });
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <header 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-4 py-4 md:py-6",
        isScrolled ? "bg-background/80 backdrop-blur-lg border-b border-border py-3 md:py-4" : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
            <Briefcase size={22} />
          </div>
          <span className="text-xl font-black tracking-tighter text-foreground">
            Ish<span className="text-primary">Top</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-secondary/50 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all",
                location.pathname === link.path
                  ? "bg-background text-primary shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50"
              )}
            >
              <link.icon size={16} />
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-secondary/80 border border-border rounded-xl">
                 <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                 </div>
                 <div className="flex flex-col">
                    <span className="text-xs font-bold leading-none">{user.name}</span>
                    <span className="text-[10px] text-muted-foreground">{user.role === 'EMPLOYER' ? 'Ish beruvchi' : 'Ishchi'}</span>
                 </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleLogout}
                className="rounded-xl border border-red-500/20 text-red-500 hover:bg-red-500/10"
              >
                <LogOut size={20} />
              </Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" className="rounded-xl font-bold">Kirish</Button>
              </Link>
              <Link to="/register">
                <Button className="rounded-xl font-bold shadow-lg shadow-primary/20">Ro'yxatdan o'tish</Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-secondary text-foreground"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 mx-4 p-4 rounded-3xl bg-background border border-border shadow-2xl animate-in slide-in-from-top-4 duration-300 md:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-4 rounded-2xl text-base font-bold transition-all",
                  location.pathname === link.path
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:bg-secondary"
                )}
              >
                <link.icon size={20} />
                {link.name}
              </Link>
            ))}
            {!user && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full rounded-2xl h-12 font-bold">Kirish</Button>
                </Link>
                <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button className="w-full rounded-2xl h-12 font-bold">Ro'yxatdan o'tish</Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
