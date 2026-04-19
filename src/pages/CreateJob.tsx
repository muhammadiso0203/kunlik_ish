import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { UZBEKISTAN_LOCATIONS } from '../constants/locations';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Briefcase, MapPin, Clock, Banknote, Users, ArrowRight, Sparkles } from 'lucide-react';

export default function CreateJob() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    region: 'Toshkent shahri',
    district: '',
    price: '',
    date: '',
    startTime: '',
    endTime: '',
    workersNeeded: '',
    address: '',
  });

  const districts = useMemo(() => {
    if (!form.region) return [];
    return UZBEKISTAN_LOCATIONS[form.region] || [];
  }, [form.region]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/jobs', {
        ...form,
        price: Number(form.price),
        workersNeeded: Number(form.workersNeeded),
      });
      toast.success('Ish e\'loni muvaffaqiyatli yaratildi!');
      navigate('/jobs');
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 animate-fade-in">
      <div className="flex flex-col gap-4 mb-10 text-center md:text-left">
         <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-black uppercase tracking-wider w-fit mx-auto md:mx-0">
            <Sparkles size={14} /> Yangi e'lon
         </div>
         <h1 className="text-4xl md:text-5xl font-black tracking-tight">E'lon <span className="text-primary">yaratish</span></h1>
         <p className="text-muted-foreground font-medium">Ishchilarga kerakli barcha ma'lumotlarni aniq ko'rsating</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        
        {/* Basic Info Section */}
        <div className="glass p-8 md:p-10 rounded-[3rem] space-y-8 border-border/40">
           <div className="flex items-center gap-3 pb-4 border-b border-border/50">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                 <Briefcase size={20} />
              </div>
              <h2 className="text-xl font-black">Asosiy ma'lumotlar</h2>
           </div>

           <div className="grid grid-cols-1 gap-6">
              <div className="space-y-3">
                 <label className="text-xs font-black uppercase tracking-widest ml-1 text-muted-foreground">Ish nomi</label>
                 <div className="relative group">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                    <Input 
                      placeholder="Masalan: G'isht quyish, Bog'dorchilik..." 
                      className="pl-12 h-14 rounded-2xl border-border bg-secondary/30 focus:bg-background transition-all font-bold"
                      value={form.title} 
                      onChange={(e) => setForm({ ...form, title: e.target.value })} 
                      required 
                    />
                 </div>
              </div>

              <div className="space-y-3">
                 <label className="text-xs font-black uppercase tracking-widest ml-1 text-muted-foreground">Batafsil tavsif</label>
                 <Textarea 
                   placeholder="Ish haqida to'liqroq ma'lumot bering..." 
                   className="min-h-[150px] rounded-4xl border-border bg-secondary/30 focus:bg-background transition-all p-6 font-medium leading-relaxed"
                   value={form.description} 
                   onChange={(e) => setForm({ ...form, description: e.target.value })} 
                 />
              </div>
           </div>
        </div>

        {/* Location & Details Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="glass p-8 rounded-[3rem] space-y-6 border-border/40">
              <div className="flex items-center gap-3 pb-4 border-b border-border/50">
                 <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <MapPin size={18} />
                 </div>
                 <h2 className="text-lg font-black">Joylashuv</h2>
              </div>

              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">Viloyat</label>
                    <Select value={form.region} onValueChange={(v) => setForm({ ...form, region: v, district: '' })}>
                      <SelectTrigger className="h-12 rounded-xl border-border bg-secondary/30 font-bold">
                        <SelectValue placeholder="Tanlang" />
                      </SelectTrigger>
                      <SelectContent className="glass rounded-xl">
                        {Object.keys(UZBEKISTAN_LOCATIONS).map(r => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">Tuman</label>
                    <Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })} disabled={!form.region}>
                      <SelectTrigger className="h-12 rounded-xl border-border bg-secondary/30 font-bold">
                        <SelectValue placeholder="Tanlang" />
                      </SelectTrigger>
                      <SelectContent className="glass rounded-xl text-foreground">
                        {districts.map(d => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">Aniq manzil (ixtiyoriy)</label>
                    <Input 
                      placeholder="Masalan: 4-mavze, 12-uy oldida" 
                      className="h-12 rounded-xl border-border bg-secondary/30 font-bold"
                      value={form.address} 
                      onChange={(e) => setForm({ ...form, address: e.target.value })} 
                    />
                 </div>
              </div>
           </div>

           <div className="glass p-8 rounded-[3rem] space-y-6 border-border/40">
              <div className="flex items-center gap-3 pb-4 border-b border-border/50">
                 <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <Banknote size={18} />
                 </div>
                 <h2 className="text-lg font-black">Moliyaviy & Ishchilar</h2>
              </div>

              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">Ish haqi (UZS)</label>
                    <Input 
                      type="number" 
                      placeholder="200000" 
                      className="h-12 rounded-xl border-border bg-secondary/30 font-bold"
                      value={form.price} 
                      onChange={(e) => setForm({ ...form, price: e.target.value })} 
                      required 
                    />
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">Ishchilar soni</label>
                    <div className="relative group">
                       <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
                       <Input 
                         type="number" 
                         placeholder="5" 
                         className="pl-12 h-12 rounded-xl border-border bg-secondary/30 font-bold"
                         value={form.workersNeeded} 
                         onChange={(e) => setForm({ ...form, workersNeeded: e.target.value })} 
                         required 
                       />
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Schedule Section */}
        <div className="glass p-8 md:p-10 rounded-[3rem] space-y-8 border-border/40">
           <div className="flex items-center gap-3 pb-4 border-b border-border/50">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                 <Clock size={20} />
              </div>
              <h2 className="text-xl font-black">Vaqt va Sana</h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                 <label className="text-xs font-black uppercase tracking-widest ml-1 text-muted-foreground">Sana</label>
                 <Input 
                   type="date" 
                   className="h-14 rounded-2xl border-border bg-secondary/30 font-bold"
                   value={form.date} 
                   onChange={(e) => setForm({ ...form, date: e.target.value })} 
                   required 
                 />
              </div>
              <div className="space-y-3">
                 <label className="text-xs font-black uppercase tracking-widest ml-1 text-muted-foreground">Boshlanish vaqti</label>
                 <Input 
                   type="time" 
                   className="h-14 rounded-2xl border-border bg-secondary/30 font-bold"
                   value={form.startTime} 
                   onChange={(e) => setForm({ ...form, startTime: e.target.value })} 
                   required 
                 />
              </div>
              <div className="space-y-3">
                 <label className="text-xs font-black uppercase tracking-widest ml-1 text-muted-foreground">Tugash vaqti</label>
                 <Input 
                   type="time" 
                   className="h-14 rounded-2xl border-border bg-secondary/30 font-bold"
                   value={form.endTime} 
                   onChange={(e) => setForm({ ...form, endTime: e.target.value })} 
                   required 
                 />
              </div>
           </div>
        </div>

        <Button 
          type="submit" 
          className="h-20 rounded-[2.5rem] font-black text-2xl bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/20 transition-all active:scale-95 mb-10 group" 
          disabled={loading}
        >
          {loading ? 'Yaratilmoqda...' : "E'lonni chop etish"} <ArrowRight className="ml-3 group-hover:translate-x-2 transition-transform" size={24} />
        </Button>
      </form>
    </div>
  );
}
