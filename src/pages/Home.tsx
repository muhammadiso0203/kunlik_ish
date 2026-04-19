import { Search, PlusCircle, Sparkles, Building2, Users, Briefcase, X, LogIn, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleAction = (route: string) => {
    const user = localStorage.getItem('user');
    if (user) {
      navigate(route);
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <div className="w-full">

      {/* Hero Section - 2 Column Layout */}
      <section className="relative w-full py-12 md:py-20 border-b border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Right Image (Order first on mobile) */}
          <div className="relative order-first lg:order-last">
            <div className="absolute -inset-4 bg-primary/5 rounded-[3rem] blur-3xl shadow-primary/10" />
            <img
              src="/images/hero.png"
              alt="Work illustration"
              className="relative z-10 w-full h-auto rounded-4xl md:rounded-5xl shadow-2xl border border-white/10 max-w-lg mx-auto lg:max-w-none"
            />
          </div>

          {/* Left Content */}
          <div className="flex flex-col gap-6 md:gap-8 z-10 text-center lg:text-left items-center lg:items-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider w-fit">
              <Sparkles size={14} /> IshTop Platformasi
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                Kunlik ishlarni <br />
                <span className="text-primary">tez va oson</span> toping
              </h1>

              <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                O'zbekistondagi eng yirik kunlik ishlar platformasi. Bir necha soniya ichida ish toping yoki e'lon bering.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <button
                onClick={() => handleAction('/jobs')}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 active:scale-95 text-lg"
              >
                Ish izlash <Search size={20} />
              </button>
              <button
                onClick={() => handleAction('/create-job')}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold rounded-xl hover:border-primary/50 transition-all active:scale-95 text-lg"
              >
                E'lon berish <PlusCircle size={20} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 w-full grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow group">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-6 group-hover:scale-110 transition-transform">
            <Building2 size={28} />
          </div>
          <h3 className="text-xl font-bold mb-3 dark:text-white">Ishonchli e'lonlar</h3>
          <p className="text-slate-500 dark:text-slate-400">Barcha e'lonlar moderatorlarimiz tomonidan tekshiriladi.</p>
        </div>

        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow group">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
            <Briefcase size={28} />
          </div>
          <h3 className="text-xl font-bold mb-3 dark:text-white">Tezkor bandlik</h3>
          <p className="text-slate-500 dark:text-slate-400">Ishchilarni bir necha daqiqa ichida toping.</p>
        </div>

        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow group">
          <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 mb-6 group-hover:scale-110 transition-transform">
            <Users size={28} />
          </div>
          <h3 className="text-xl font-bold mb-3 dark:text-white">Katta hamjamiyat</h3>
          <p className="text-slate-500 dark:text-slate-400">O'zbekiston bo'ylab minglab faol foydalanuvchilar.</p>
        </div>
      </section>

      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 relative">
            <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
              <X size={24} />
            </button>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Xush kelibsiz!</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Davom etish uchun tizimga kiring yoki ro'yxatdan o'ting</p>
            </div>
            <div className="space-y-4">
              <button
                onClick={() => navigate('/login')}
                className="w-full flex items-center justify-center gap-3 py-4 px-4 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-[0.98]"
              >
                <LogIn size={20} /> Tizimga kirish
              </button>
              <button
                onClick={() => navigate('/register')}
                className="w-full flex items-center justify-center gap-3 py-4 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
              >
                <UserPlus size={20} /> Ro'yxatdan o'tish
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
