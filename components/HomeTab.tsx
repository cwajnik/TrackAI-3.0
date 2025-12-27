
import React, { useMemo } from 'react';
import { Flame, User, Trophy, Sparkles, CheckCircle2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Habit, Goal, FinancialGoal } from '../types';

interface HomeTabProps {
  habits: Habit[];
  goals: Goal[];
  profileImage: string | null;
  userName: string;
  streak: number;
  waterCount: number;
  setWaterCount: (count: number) => void;
  incrementWater: () => void;
  onProfileClick: () => void;
  financialGoal: FinancialGoal | null;
  userNetWorth: number;
}

const HomeTab: React.FC<HomeTabProps> = ({ 
  habits, 
  goals,
  profileImage, 
  userName, 
  streak, 
  onProfileClick,
  financialGoal,
  userNetWorth
}) => {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  
  const completedHabits = habits.filter(h => h.completedDays.includes(todayStr)).length;
  const totalHabits = habits.length || 1;
  const completedGoals = goals.filter(g => g.isCompleted).length;
  const totalGoalsCount = goals.length;

  // Global Success Progress Logic
  const successPercentage = useMemo(() => {
    let metricsCount = 0;
    let totalScore = 0;

    // Metric 1: General Goals
    if (totalGoalsCount > 0) {
      metricsCount++;
      totalScore += (completedGoals / totalGoalsCount) * 100;
    }

    // Metric 2: Financial Goal
    if (financialGoal && financialGoal.targetAmount > 0) {
      metricsCount++;
      const finProgress = Math.min(100, (userNetWorth / financialGoal.targetAmount) * 100);
      totalScore += finProgress;
    }

    if (metricsCount === 0) return 0;
    return Math.round(totalScore / metricsCount);
  }, [completedGoals, totalGoalsCount, financialGoal, userNetWorth]);

  const successData = [
    { value: successPercentage },
    { value: Math.max(0, 100 - successPercentage) }
  ];

  const habitsData = [
    { value: completedHabits },
    { value: Math.max(0, totalHabits - completedHabits) }
  ];

  const CHART_COLORS = ['#FF9F0A', 'rgba(255, 255, 255, 0.05)'];
  const SUCCESS_COLORS = ['#FFD700', 'rgba(255, 215, 0, 0.05)'];

  // Weekly Progress Logic
  const getWeeklyDays = () => {
    const days = [];
    const curr = new Date();
    const first = curr.getDate() - curr.getDay();
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(curr.setDate(first + i));
      days.push({
        dateStr: d.toISOString().split('T')[0],
        dayLabel: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][i],
        dayNum: d.getDate()
      });
    }
    return days;
  };

  const isDayFullyCompleted = (dateStr: string) => {
    if (habits.length === 0) return false;
    return habits.every(h => h.completedDays.includes(dateStr));
  };

  const weeklyDays = getWeeklyDays();

  return (
    <div className="p-8 pt-6 space-y-6 animate-in fade-in duration-700">
      {/* 1. Header with Streak Pill */}
      <div className="flex items-center justify-between">
        <div 
          onClick={onProfileClick}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center shadow-sm group-hover:bg-white/10 transition-colors">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User size={18} className="text-[#9AA0A6]" />
            )}
          </div>
          <span className="font-bold text-base text-white tracking-tight">{userName}</span>
        </div>

        <div className="bg-black border border-white/10 rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-xl">
          <Flame size={14} className="text-[#FF9F0A]" fill="#FF9F0A" />
          <span className="text-sm font-black text-white">{streak}</span>
        </div>
      </div>

      {/* 2. Minimalist Weekly Progress Dots */}
      <section className="px-1 py-2">
        <div className="flex justify-between items-center">
          {weeklyDays.map((day, idx) => {
            const isFuture = day.dateStr > todayStr;
            const isToday = day.dateStr === todayStr;
            const allDone = isDayFullyCompleted(day.dateStr);
            
            let statusColor = "border-white/10 text-gray-500";
            if (!isFuture) {
              statusColor = allDone 
                ? "border-[#30D158] text-[#30D158]" 
                : "border-[#FF453A] text-[#FF453A]";
            }

            return (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-500 ${statusColor} ${isToday ? 'border-2' : ''}`}>
                  <span className={`text-[10px] font-black ${isToday ? 'scale-110 text-white' : ''}`}>{day.dayLabel}</span>
                </div>
                <span className={`text-[10px] font-black ${isToday ? 'text-white' : 'text-gray-600'}`}>
                  {day.dayNum}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Daily Stats Section */}
      <section className="grid grid-cols-2 gap-4">
        {/* Daily Tasks Chart */}
        <div className="bg-[#1C1F26] p-5 rounded-[32px] border border-white/5 flex flex-col items-center justify-center space-y-3 shadow-lg relative overflow-hidden group">
          <div className="h-20 w-20 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={habitsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={28}
                  outerRadius={36}
                  startAngle={90}
                  endAngle={450}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  {habitsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-black">{Math.round((completedHabits / totalHabits) * 100)}%</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Zadania dziś</p>
            <p className="text-[11px] font-bold text-white mt-0.5">{completedHabits}/{totalHabits}</p>
          </div>
        </div>

        {/* Goals Progress Chart */}
        <div className="bg-[#1C1F26] p-5 rounded-[32px] border border-white/5 flex flex-col items-center justify-center space-y-3 shadow-lg relative overflow-hidden group">
          <div className="bg-[#FF9F0A]/10 w-12 h-12 rounded-2xl flex items-center justify-center text-[#FF9F0A] mb-1">
             <Trophy size={24} />
          </div>
          <div className="text-center">
            <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Ukończone cele</p>
            <p className="text-xl font-black text-white mt-0.5">{completedGoals}</p>
          </div>
        </div>
      </section>

      {/* 4. Main Success Dashboard (Now at the bottom) */}
      <section className="bg-gradient-to-br from-[#1C1F26] to-[#0F1115] p-8 rounded-[40px] border border-white/5 shadow-2xl relative overflow-hidden group mt-4">
        <div className="absolute top-0 right-0 p-6 opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform duration-1000">
          <Trophy size={160} />
        </div>
        
        <div className="flex flex-col items-center space-y-4">
          <div className="text-center">
            <h2 className="text-[10px] font-black text-[#FFD700] uppercase tracking-[0.3em] mb-1">Droga do sukcesu</h2>
            <p className="text-2xl font-black text-white">Status Postępu</p>
          </div>

          <div className="h-44 w-44 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={successData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={75}
                  startAngle={90}
                  endAngle={450}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                  animationDuration={1500}
                >
                  {successData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={SUCCESS_COLORS[index]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-[#FFD700] drop-shadow-md">{successPercentage}%</span>
              <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest mt-1">Ukończono</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5">
            <Sparkles size={12} className="text-[#FFD700]" />
            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">
              {successPercentage === 100 ? 'Cel osiągnięty!' : `${100 - successPercentage}% do celu`}
            </span>
          </div>
        </div>
      </section>

      {/* 5. Motivational Quote */}
      <div className="flex flex-col items-center justify-center py-6 opacity-30 text-center space-y-1">
        <p className="text-[10px] font-black uppercase tracking-[0.2em]">Dyscyplina to klucz</p>
        <p className="text-[9px] font-medium max-w-[180px]">Małe kroki każdego dnia prowadzą do wielkich zmian.</p>
      </div>
    </div>
  );
};

export default HomeTab;
