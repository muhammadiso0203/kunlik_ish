import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Mail, Lock, LogIn, Eye, EyeOff } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      if (res.data.needsPassword) {
        navigate('/set-password');
      } else {
        toast.success('Xush kelibsiz!');
        navigate('/');
      }
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Email yoki parol xato');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/google', { token: credentialResponse.credential });
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      if (res.data.needsPassword) {
        navigate('/set-password');
      } else {
        toast.success('Google orqali kirdingiz!');
        navigate('/');
      }
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Google auth xatolik');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex justify-center items-center p-4">
      <div className="glass w-full max-w-md p-10 rounded-[2.5rem] animate-fade-in relative overflow-hidden text-left">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />

        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 rotate-3 hover:rotate-0 transition-transform duration-500 shadow-xl shadow-primary/5">
            <LogIn size={40} className="text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Tizimga kirish</h2>
          <p className="text-slate-500 dark:text-slate-400">Ma'lumotlaringizni kiriting</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold ml-1 flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Mail size={16} className="text-primary" /> Google akkaunt (Email)
            </label>
            <Input
              type="email"
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 rounded-xl bg-white/50 dark:bg-slate-900/50"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold ml-1 flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Lock size={16} className="text-primary" /> Parol
            </label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 rounded-xl bg-white/50 dark:bg-slate-900/50 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-14 rounded-2xl mt-4 font-bold text-lg shadow-lg shadow-primary/20 transition-all active:scale-95"
            disabled={loading}
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Kirish'
            )}
          </Button>
        </form>

        <div className="my-8 flex items-center gap-4 text-slate-400">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Yoki</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <div className="flex justify-center w-full relative group">
          <div className="absolute inset-0 bg-primary/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              toast.error('Google login muvaffaqiyatsiz bo\'ldi');
            }}
            useOneTap
            width="100%"
            theme={localStorage.getItem('theme') === 'dark' ? 'filled_blue' : 'outline'}
            shape="pill"
            text="continue_with"
          />
        </div>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-10">
          Akkauntingiz yo'qmi? <Link to="/register" className="text-primary font-bold hover:underline">Ro'yxatdan o'tish</Link>
        </p>

        {loading && (
          <div className="absolute inset-0 bg-white/20 dark:bg-slate-950/20 backdrop-blur-[2px] z-40 pointer-events-none" />
        )}
      </div>
    </div>
  );
}


