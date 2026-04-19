import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Lock, Phone, UserCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SetPassword() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    password: '',
    phone: '',
    role: 'WORKER'
  });

  const handleSubmit = async (e: React.FormEvent) => {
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
      const res = await api.post('/auth/set-password', form);
      const updatedUser = { ...res.data.user, hasPassword: true };
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Ro\'yxatdan o\'tish yakunlandi!');
      navigate('/');
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Xatolik yuz berdi');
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
            <UserCircle size={40} className="text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Parol o'rnatish</h2>
          <p className="text-slate-500 dark:text-slate-400">Akkauntingizni yakunlash uchun quyidagilarni kiriting</p>
        </div>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="space-y-2">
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

          <div className="space-y-2">
             <label className="text-sm font-semibold ml-1 flex items-center gap-2 text-slate-700 dark:text-slate-300">
               <Phone size={16} className="text-primary" /> Telefon raqam
             </label>
             <Input 
               type="tel"
               placeholder="+998901234567" 
               value={form.phone} 
               onChange={(e) => setForm({ ...form, phone: e.target.value })} 
               required 
               className="h-12 rounded-xl bg-white/50 dark:bg-slate-900/50"
             />
          </div>

          <div className="space-y-3 mt-2">
             <label className="text-sm font-semibold ml-1 text-slate-700 dark:text-slate-300 flex items-center gap-2">
               <CheckCircle2 size={16} className="text-primary" /> Kim sifatida foydalanasiz?
             </label>
             <div className="flex gap-4">
                <label className={`flex-1 flex flex-col items-center gap-2 border-2 p-4 rounded-2xl cursor-pointer transition-all ${form.role === 'WORKER' ? 'border-primary bg-primary/5 shadow-inner' : 'border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:border-primary/30'}`}>
                   <input type="radio" name="role" value="WORKER" checked={form.role === 'WORKER'} onChange={() => setForm({ ...form, role: 'WORKER' })} className="hidden" />
                   <span className="text-sm font-bold">Ishchi</span>
                   <span className="text-[10px] text-slate-400">Ish qidirish uchun</span>
                </label>
                <label className={`flex-1 flex flex-col items-center gap-2 border-2 p-4 rounded-2xl cursor-pointer transition-all ${form.role === 'EMPLOYER' ? 'border-primary bg-primary/5 shadow-inner' : 'border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:border-primary/30'}`}>
                   <input type="radio" name="role" value="EMPLOYER" checked={form.role === 'EMPLOYER'} onChange={() => setForm({ ...form, role: 'EMPLOYER' })} className="hidden" />
                   <span className="text-sm font-bold">Ish beruvchi</span>
                   <span className="text-[10px] text-slate-400">Ish e'lon berish uchun</span>
                </label>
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
              'Yakunlash'
            )}
          </Button>
        </form>

        {loading && (
          <div className="absolute inset-0 bg-white/20 dark:bg-slate-950/20 backdrop-blur-[2px] z-40 pointer-events-none" />
        )}
      </div>
    </div>
  );
}
