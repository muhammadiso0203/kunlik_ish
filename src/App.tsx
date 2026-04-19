import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import Login from './pages/Login';
import Register from './pages/Register';
import { Toaster } from 'react-hot-toast';
import CreateJob from './pages/CreateJob';
import AdminLogin from './pages/AdminLogin';
import AdminPanel from './pages/AdminPanel';
import SetPassword from './pages/SetPassword';
import Navbar from './components/Navbar';

const queryClient = new QueryClient();

function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches));

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl shadow-primary/20 hover:scale-110 active:scale-95 transition-all duration-300 group"
    >
      {isDark ? (
        <Sun size={24} className="text-amber-400 group-hover:rotate-45 transition-transform duration-500" />
      ) : (
        <Moon size={24} className="text-indigo-600 group-hover:-rotate-12 transition-transform duration-500" />
      )}
    </button>
  );
}

function AppInner() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    if (user && user.hasPassword === false && location.pathname !== '/set-password') {
      navigate('/set-password');
    }
  }, [user, location.pathname, navigate]);

  return (
    <div className={isAdminRoute ? 'min-h-screen' : 'min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden transition-colors duration-500 pt-24'}>
      <ThemeToggle />
      {!isAdminRoute && (
        <>
          <Navbar />
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-primary/20 blur-[150px] pointer-events-none opacity-50 dark:opacity-40 animate-pulse" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-500/10 blur-[150px] pointer-events-none opacity-50 dark:opacity-30" />
          <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] rounded-full bg-cyan-400/5 blur-[120px] pointer-events-none" />
        </>
      )}
      <main className={isAdminRoute ? 'w-full' : 'w-full max-w-7xl mx-auto px-4 z-10 flex-1 flex flex-col mb-20'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/create-job" element={<CreateJob />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/set-password" element={<SetPassword />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          className: 'glass !rounded-2xl !bg-background/80 !text-foreground !border-border !px-6 !py-4',
          duration: 4000,
        }}
      />
      <Router>
        <AppInner />
      </Router>
    </QueryClientProvider>
  );
}

export default App;
