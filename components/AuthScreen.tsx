
import React, { useState } from 'react';
import { TrendingUp, Mail, Phone, Lock, ArrowRight, Apple, Chrome } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: (userData: { identifier: string; friendCode: string }) => void;
}

type AuthMode = 'login' | 'register';

const generateFriendCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'T-';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!identifier || !password) {
      setError('Proszę wypełnić wszystkie pola');
      return;
    }

    if (password.length < 6) {
      setError('Hasło musi mieć co najmniej 6 znaków');
      return;
    }

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      const storedUsers = JSON.parse(localStorage.getItem('trackai_users') || '[]');
      
      if (mode === 'register') {
        const userExists = storedUsers.find((u: any) => u.identifier === identifier);
        if (userExists) {
          setError('Użytkownik o takim identyfikatorze już istnieje');
          setIsLoading(false);
          return;
        }
        
        const friendCode = generateFriendCode();
        const newUser = { 
          identifier, 
          password, 
          friendCode,
          streak: 0,
          lastActive: 'Teraz'
        };
        
        storedUsers.push(newUser);
        localStorage.setItem('trackai_users', JSON.stringify(storedUsers));
        localStorage.setItem('trackai_current_user', JSON.stringify(newUser));
        onAuthSuccess(newUser);
      } else {
        const user = storedUsers.find((u: any) => u.identifier === identifier && u.password === password);
        if (!user) {
          setError('Nieprawidłowe dane logowania');
          setIsLoading(false);
          return;
        }
        localStorage.setItem('trackai_current_user', JSON.stringify(user));
        onAuthSuccess(user);
      }
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-full bg-[#0F1115] text-[#EDEDED] p-8 animate-in fade-in duration-1000">
      <div className="flex-1 flex flex-col justify-center items-center space-y-12">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="w-16 h-16 flex items-center justify-center">
              <TrendingUp size={48} className="text-[#FF9F0A]" strokeWidth={3} />
            </div>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-[#EDEDED]">TrackAI</h1>
          <p className="text-[#9AA0A6] font-medium max-w-[240px] mx-auto">Zacznij kontrolować swoje życie i finanse już dziś</p>
        </div>

        <div className="w-full max-w-sm space-y-8">
          <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5">
            <button 
              onClick={() => setMode('login')}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${mode === 'login' ? 'bg-white/10 text-[#EDEDED] shadow-lg' : 'text-[#9AA0A6]'}`}
            >
              Logowanie
            </button>
            <button 
              onClick={() => setMode('register')}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${mode === 'register' ? 'bg-white/10 text-[#EDEDED] shadow-lg' : 'text-[#9AA0A6]'}`}
            >
              Rejestracja
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-2">E-mail lub Telefon</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]">
                  {identifier.includes('@') ? <Mail size={18} /> : <Phone size={18} />}
                </div>
                <input 
                  type="text"
                  placeholder="twoj@email.com"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-[#FF9F0A] transition-colors font-medium text-sm text-[#EDEDED]"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-2">Hasło</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]">
                  <Lock size={18} />
                </div>
                <input 
                  type="password"
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-[#FF9F0A] transition-colors font-medium text-sm text-[#EDEDED]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p className="text-[#FF453A] text-xs font-bold text-center animate-pulse">{error}</p>
            )}

            <button 
              disabled={isLoading}
              className={`w-full py-5 bg-[#FF9F0A] text-black font-black rounded-[28px] shadow-xl shadow-[#FF9F0A]/20 flex items-center justify-center gap-2 group transition-all active:scale-95 ${isLoading ? 'opacity-70' : ''}`}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                <>
                  {mode === 'login' ? 'Zaloguj się' : 'Utwórz konto'}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                </>
              )}
            </button>
          </form>

          <div className="space-y-4">
            <div className="flex items-center gap-4 text-gray-700">
              <div className="h-px flex-1 bg-white/5" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#9AA0A6]">lub przez</span>
              <div className="h-px flex-1 bg-white/5" />
            </div>

            <div className="flex gap-4">
              <button className="flex-1 py-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors text-[#EDEDED]">
                <Chrome size={20} />
              </button>
              <button className="flex-1 py-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors text-[#EDEDED]">
                <Apple size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[#9AA0A6] font-medium py-8">
        Kontynuując, akceptujesz nasz <span className="text-[#EDEDED] underline">Regulamin</span> oraz <span className="text-[#EDEDED] underline">Politykę Prywatności</span>.
      </p>
    </div>
  );
};

export default AuthScreen;