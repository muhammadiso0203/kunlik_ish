import { useQuery } from '@tanstack/react-query';
import api from '../api';
import { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../components/ui/button';
import { Calendar, Banknote, Clock, Users, MapPin, X, Filter } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { uz } from 'date-fns/locale';
import { UZBEKISTAN_LOCATIONS } from '../constants/locations';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const FULL_TTL_HOURS = 3;

function getRemainingTime(fullAt: string): string {
  const expiresAt = new Date(new Date(fullAt).getTime() + FULL_TTL_HOURS * 60 * 60 * 1000);
  const now = new Date();
  if (expiresAt <= now) return '';
  return formatDistanceToNow(expiresAt, { addSuffix: false, locale: uz });
}

export default function Jobs() {
  const [filter, setFilter] = useState({ region: '', district: '' });

  const { data: jobs, isLoading, refetch } = useQuery({
    queryKey: ['jobs', filter.region, filter.district],
    queryFn: async () => {
      const res = await api.get('/jobs', {
        params: {
          region: filter.region || undefined,
          district: filter.district || undefined,
        }
      });
      return res.data;
    },
    refetchInterval: 60_000,
  });

  const handleJoin = async (id: string) => {
    try {
      await api.post(`/jobs/${id}/join`);
      refetch();
      toast.success('Siz ishga qabul qilindingiz!');
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Xatolik yuz berdi');
    }
  };

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const districts = useMemo(() => {
    if (!filter.region) return [];
    return UZBEKISTAN_LOCATIONS[filter.region] || [];
  }, [filter.region]);

  if (isLoading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Yuklanmoqda...</div>;

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in fade-in-0 duration-500 pt-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white shrink-0">Barcha ishlar</h2>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-primary font-semibold text-sm mr-2">
          <Filter size={18} />
          <span>Filtrlash:</span>
        </div>

        <Select
          value={filter.region || "all"}
          onValueChange={(value) => setFilter({ region: value === "all" ? "" : value, district: '' })}
        >
          <SelectTrigger className="w-[180px] rounded-xl border-input bg-background/50">
            <SelectValue placeholder="Barcha viloyatlar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha viloyatlar</SelectItem>
            {Object.keys(UZBEKISTAN_LOCATIONS).map(r => (
              <SelectItem key={r} value={r}>{r}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filter.district || "all"}
          onValueChange={(value) => setFilter({ ...filter, district: value === "all" ? "" : value })}
          disabled={!filter.region}
        >
          <SelectTrigger className="w-[180px] rounded-xl border-input bg-background/50">
            <SelectValue placeholder="Barcha tumanlar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha tumanlar</SelectItem>
            {districts.map(d => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {(filter.region || filter.district) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFilter({ region: '', district: '' })}
            className="text-muted-foreground hover:text-red-500 rounded-xl"
          >
            <X size={16} className="mr-1" /> Tozalash
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobs?.map((job: any) => {
          const isFull = job.status === 'FULL';
          const remaining = isFull && job.fullAt ? getRemainingTime(job.fullAt) : null;

          return (
            <div
              key={job.id}
              className={`glass rounded-3xl p-6 flex flex-col gap-4 overflow-hidden relative group transition-all duration-300 ${isFull
                  ? 'opacity-75 hover:opacity-85'
                  : 'hover:shadow-2xl hover:shadow-primary/10'
                }`}
            >
              {isFull && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-red-900/10 pointer-events-none rounded-3xl" />
                  <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 py-2.5 bg-red-500/15 backdrop-blur-sm border-b border-red-500/20 rounded-t-3xl">
                    <div className="flex items-center gap-1.5 text-red-400 font-bold text-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-400 animate-pulse" />
                      TO'LGAN
                    </div>
                    {remaining && (
                      <div className="flex items-center gap-1 text-red-400/80 text-xs font-medium">
                        <Clock size={12} />
                        <span>{remaining}da o'chadi</span>
                      </div>
                    )}
                  </div>
                  <div className="h-5" />
                </>
              )}

              <div>
                <h3 className={`text-xl font-bold line-clamp-1 ${isFull ? 'text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-slate-100'}`}>
                  {job.title}
                </h3>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary/80 mt-1 uppercase tracking-wider">
                  <MapPin size={12} />
                  {job.region}, {job.district}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mt-2 leading-relaxed">
                  {job.description || 'Tavsif yo\'q'}
                </p>
              </div>

              <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800/50 text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Banknote size={16} />
                  </div>
                  <span className={`font-bold text-base ${isFull ? 'text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                    {job.price.toLocaleString()} UZS
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <Calendar size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">{format(new Date(job.date), 'dd MMMM yyyy', { locale: uz })}</span>
                    <span className="text-xs text-slate-400 font-bold flex items-center gap-1">
                      <Clock size={12} /> {job.startTime} - {job.endTime}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                    <Users size={16} />
                  </div>
                  <span className="text-red-500 font-bold">
                    {job.workersJoined} / {job.workersNeeded} kishi yig'ildi
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/50 flex justify-between items-center mt-2">
                <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] text-slate-700 dark:text-slate-300">
                    {job.employer.name.charAt(0).toUpperCase()}
                  </div>
                  {job.employer.name}
                </div>
                {user?.role === 'WORKER' && (
                  isFull ? (
                    <div className="text-xs text-red-400 font-bold bg-red-500/10 px-4 py-2 rounded-xl border border-red-500/20">
                      Joy yo'q
                    </div>
                  ) : (
                    <Button size="sm" onClick={() => handleJoin(job.id)} className="shadow-lg shadow-primary/20 rounded-xl px-5">
                      Qo'shilish
                    </Button>
                  )
                )}
              </div>
            </div>
          );
        })}
        {jobs?.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center gap-4 text-slate-500">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <Clock size={24} className="opacity-50" />
            </div>
            <p className="font-medium text-lg">Bu hududda hozircha ishlar yo'q</p>
            {(filter.region || filter.district) && (
              <Button variant="outline" onClick={() => setFilter({ region: '', district: '' })} className="rounded-xl">
                Filtrlarni tozalash
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
