import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Mail, ShieldCheck, User, Phone, Lock, ArrowRight, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    code: '',
    role: 'WORKER'
  });

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.includes('@')) {
      return toast.error('Iltimos, to\'g\'ri email manzili kiriting');
    }
    setLoading(true);
    try {
      await api.post('/auth/send-otp', { email: form.email });
      toast.success('Kod emailingizga yuborildi!');
      setStep(2);
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Kod yuborishda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // Phone validation: +998 followed by 9 digits
    const phoneRegex = /^\+998\d{9}$/;
    if (!phoneRegex.test(form.phone)) {
      return toast.error('Telefon raqami noto\'g\'ri formatda (+998XXXXXXXXX)');
    }

    // Password validation: at least 6 chars, must contain both letters and numbers
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
    if (!passwordRegex.test(form.password)) {
      return toast.error('Parol kamida 6 ta belgidan iborat bo\'lishi va harf hamda raqam qatnashishi shart');
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Muvaffaqiyatli ro\'yxatdan o\'tdingiz!');
      window.location.href = '/';
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Ro\'yxatdan o\'tishda xatolik');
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
    <div className="flex-1 flex justify-center items-center p-4 my-8">
      <div className="glass w-full max-w-md p-8 rounded-[2.5rem] animate-fade-in text-left relative overflow-hidden">

        {/* Step Indicator */}
        <div className="flex justify-center gap-2 mb-8">
          <div className={`h-1.5 w-12 rounded-full transition-all duration-500 ${step >= 1 ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-800'}`} />
          <div className={`h-1.5 w-12 rounded-full transition-all duration-500 ${step >= 2 ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-800'}`} />
        </div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Ro'yxatdan o'tish</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            {step === 1 ? 'Elektron pochtangizni tasdiqlang' : 'Ma\'lumotlaringizni to\'ldiring'}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-6 scale-in">
            <div className="space-y-2">
              <label className="text-sm font-semibold ml-1 flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Mail size={16} className="text-primary" /> Email manzil
              </label>
              <Input
                type="email"
                placeholder="example@gmail.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="h-12 rounded-xl"
              />
              <p className="text-[11px] text-slate-400 ml-1 italic">* Ro'yxatdan o'tish kodi shu emailga yuboriladi</p>
            </div>
            <Button
              type="submit"
              className="w-full h-12 rounded-xl font-bold text-base shadow-lg shadow-primary/20"
              disabled={loading}
            >
              {loading ? 'Yuborilmoqda...' : 'Kod yuborish'} <ArrowRight size={18} className="ml-2" />
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="flex flex-col gap-5 scale-in">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-primary transition-colors mb-2 w-fit"
            >
              <ArrowLeft size={14} /> Emailni o'zgartirish
            </button>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold ml-1 flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <ShieldCheck size={16} className="text-primary" /> Tasdiqlash kodi
              </label>
              <Input
                placeholder="6 xonali kod"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
                maxLength={6}
                className="h-12 rounded-xl tracking-[0.5em] text-center font-bold text-lg"
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold ml-1 flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <User size={16} className="text-primary" /> To'liq ismingiz
                </label>
                <Input placeholder="Ali Valiyev" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold ml-1 flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <Phone size={16} className="text-primary" /> Telefon raqam
                </label>
                <Input placeholder="+998901234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold ml-1 flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Lock size={16} className="text-primary" /> Yangi parol
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="kamida 6 ta belgi"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={6}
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

            <div className="space-y-2 mt-2">
              <label className="text-sm font-semibold ml-1 text-slate-700 dark:text-slate-300">Kim sifatida ro'yxatdan o'tasiz?</label>
              <div className="flex gap-4">
                <label className="flex-1 flex items-center gap-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-3 rounded-xl cursor-pointer hover:border-primary/50 transition-colors">
                  <input type="radio" name="role" value="WORKER" checked={form.role === 'WORKER'} onChange={() => setForm({ ...form, role: 'WORKER' })} className="accent-primary" />
                  <span className="text-sm font-medium">Ishchi</span>
                </label>
                <label className="flex-1 flex items-center gap-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-3 rounded-xl cursor-pointer hover:border-primary/50 transition-colors">
                  <input type="radio" name="role" value="EMPLOYER" checked={form.role === 'EMPLOYER'} onChange={() => setForm({ ...form, role: 'EMPLOYER' })} className="accent-primary" />
                  <span className="text-sm font-medium">Ish beruvchi</span>
                </label>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 rounded-xl mt-4 font-bold shadow-lg shadow-primary/20 transition-all active:scale-95"
              disabled={loading}
            >
              {loading ? "Ro\'yxatdan o\'tilmoqda..." : "Ro\'yxatdan o'tish"}
            </Button>
          </form>
        )}

        <div className="my-6 flex items-center gap-4 text-slate-400">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span className="text-xs font-medium uppercase">Yoki</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <div className="flex justify-center w-full">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              toast.error('Google login muvaffaqiyatsiz bo\'ldi');
            }}
            useOneTap
            width="100%"
            theme={localStorage.getItem('theme') === 'dark' ? 'filled_blue' : 'outline'}
            shape="pill"
          />
        </div>

        <p className="text-center text-sm text-slate-500 mt-8">
          Akkauntingiz bormi? <Link to="/login" className="text-primary font-bold hover:underline">Kirish</Link>
        </p>
      </div>
    </div>
  );
}

