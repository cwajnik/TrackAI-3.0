
import React, { useState, useMemo } from 'react';
import { Plus, ArrowUpRight, ArrowDownRight, Wallet, ChevronRight, PieChart, Coins, LayoutGrid, X, Trash2, ArrowLeft, Star, TrendingUp, Target, Edit2 } from 'lucide-react';
import { Transaction, Investment, FinancialGoal } from '../types';

interface FinanceTabProps {
  transactions: Transaction[];
  investments: Investment[];
  setInvestments: React.Dispatch<React.SetStateAction<Investment[]>>;
  onAddTransaction: (tx: Transaction) => void;
  financialGoal: FinancialGoal | null;
  onSetFinancialGoal: (goal: FinancialGoal) => void;
}

type FinanceView = 'main' | 'investments';

const FinanceTab: React.FC<FinanceTabProps> = ({ transactions, investments, setInvestments, onAddTransaction, financialGoal, onSetFinancialGoal }) => {
  const [activeView, setActiveView] = useState<FinanceView>('main');
  const [isAddingInvestment, setIsAddingInvestment] = useState(false);
  const [isAddingTransaction, setIsAddingTransaction] = useState(false);
  const [isSettingGoal, setIsSettingGoal] = useState(false);
  
  // New Investment State
  const [newInvName, setNewInvName] = useState('');
  const [newInvUnitPrice, setNewInvUnitPrice] = useState(''); 
  const [newInvQuantity, setNewInvQuantity] = useState('1');
  const [newInvSymbol, setNewInvSymbol] = useState('');
  const [newInvCategory, setNewInvCategory] = useState<Investment['category']>('akcje');

  // New Transaction State
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('');
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');

  // New Goal State
  const [tempGoalAmount, setTempGoalAmount] = useState(financialGoal?.targetAmount.toString() || '');

  const availableCash = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    return income - expense;
  }, [transactions]);

  const totalInvestedValue = useMemo(() => {
    return investments.reduce((acc, curr) => {
      const price = curr.currentPrice || (curr.amount / (curr.quantity || 1)) || 0;
      return acc + (price * (curr.quantity || 1));
    }, 0);
  }, [investments]);

  const netWorth = availableCash + totalInvestedValue;

  const handleAddInvestment = () => {
    if (!newInvName || !newInvUnitPrice || !newInvQuantity) return;
    const unitPrice = parseFloat(newInvUnitPrice);
    const qty = parseFloat(newInvQuantity);
    const newInv: Investment = {
      id: Math.random().toString(36).substr(2, 9),
      name: newInvName.trim(),
      amount: unitPrice * qty,
      quantity: qty,
      symbol: (newInvCategory === 'akcje' ? newInvSymbol.trim().toUpperCase() : undefined),
      category: newInvCategory,
      date: new Date().toISOString().split('T')[0],
      currentPrice: unitPrice 
    };
    setInvestments(prev => [...prev, newInv]);
    setIsAddingInvestment(false);
    setNewInvName('');
    setNewInvUnitPrice('');
    setNewInvQuantity('1');
  };

  const handleAddTransaction = () => {
    if (!txAmount || !txCategory) return;
    const amount = parseFloat(txAmount);
    if (isNaN(amount)) return;

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      amount,
      category: txCategory,
      type: txType,
      date: new Date().toLocaleDateString('pl-PL'),
      description: ''
    };

    onAddTransaction(newTx);
    setIsAddingTransaction(false);
    setTxAmount('');
    setTxCategory('');
  };

  const handleSetGoal = () => {
    const amount = parseFloat(tempGoalAmount);
    if (!isNaN(amount) && amount > 0) {
      onSetFinancialGoal({ targetAmount: amount });
      setIsSettingGoal(false);
    }
  };

  const removeInvestment = (id: string) => {
    setInvestments(prev => prev.filter(i => i.id !== id));
  };

  const categories = [
    { id: 'akcje' as const, label: 'Akcje', icon: <PieChart size={18} />, color: 'text-[#0A84FF]', bg: 'bg-[#0A84FF]/10' },
    { id: 'złoto' as const, label: 'Złoto', icon: <Star size={18} />, color: 'text-[#FF9F0A]', bg: 'bg-[#FF9F0A]/10' },
    { id: 'srebro' as const, label: 'Srebro', icon: <Coins size={18} />, color: 'text-[#9AA0A6]', bg: 'bg-[#9AA0A6]/10' },
    { id: 'inne' as const, label: 'Inne', icon: <LayoutGrid size={18} />, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  ];

  const goalProgress = financialGoal ? Math.min(100, Math.max(0, (netWorth / financialGoal.targetAmount) * 100)) : 0;

  if (activeView === 'investments') {
    return (
      <div className="p-8 pt-4 space-y-8 animate-in slide-in-from-right duration-500 pb-32">
        <div className="flex justify-between items-center">
          <button onClick={() => setActiveView('main')} className="w-10 h-10 rounded-2xl bg-white/5 border border-[var(--border-color)] flex items-center justify-center active:scale-90 transition-transform"><ArrowLeft size={20} /></button>
          <h2 className="text-xl font-black">Twoje Inwestycje</h2>
          <button onClick={() => setIsAddingInvestment(true)} className="w-10 h-10 bg-[#FF9F0A] rounded-2xl flex items-center justify-center text-black shadow-lg active:scale-90 transition-transform"><Plus size={20} strokeWidth={3} /></button>
        </div>

        <div className="bg-gradient-to-br from-[#1C1F26] to-[#0F1115] rounded-[32px] p-8 border border-white/5 shadow-xl relative overflow-hidden group">
          <div className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:rotate-12 transition-transform duration-700">
             <TrendingUp size={160} />
          </div>
          <p className="text-[10px] font-black text-[#FF9F0A] uppercase tracking-[0.2em] mb-1">Wartość aktywów</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-black text-[#EDEDED]">{totalInvestedValue.toLocaleString()}</h3>
            <span className="text-sm font-medium text-[#9AA0A6]">PLN</span>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-black text-[#9AA0A6] uppercase tracking-widest px-1">Twoje Aktywa</h3>
          {investments.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-white/10 rounded-[32px] opacity-40">
              <Coins className="mx-auto mb-3" size={32} />
              <p className="text-xs font-black uppercase tracking-widest">Brak inwestycji</p>
            </div>
          ) : (
            investments.map(inv => {
              const cat = categories.find(c => c.id === inv.category) || categories[3];
              return (
                <div key={inv.id} className="bg-[var(--card-bg)] p-5 rounded-[28px] border border-[var(--border-color)] flex items-center justify-between group hover:border-white/20 transition-all shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl ${cat.bg} ${cat.color} flex items-center justify-center border border-white/5`}>
                      {cat.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#EDEDED]">{inv.name}</h4>
                      <p className="text-[10px] text-[#9AA0A6] font-black uppercase tracking-widest mt-0.5">
                        {inv.quantity} {inv.category === 'akcje' ? 'szt.' : 'j.'} | Cena: {inv.currentPrice?.toLocaleString()} zł
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-black text-sm text-[#EDEDED]">{((inv.currentPrice || 0) * (inv.quantity || 1)).toLocaleString()} zł</p>
                      <p className="text-[8px] text-[#9AA0A6] font-black uppercase text-right">Wartość</p>
                    </div>
                    <button onClick={() => removeInvestment(inv.id)} className="w-8 h-8 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"><Trash2 size={14} /></button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {isAddingInvestment && (
          <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="bg-[#1C1F26] w-full max-w-sm rounded-[40px] border border-white/5 p-8 space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-black text-[#EDEDED]">Dodaj Aktywo</h3>
                <button onClick={() => setIsAddingInvestment(false)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#9AA0A6] hover:text-white transition-colors"><X size={18} /></button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {categories.map(cat => (
                    <button 
                      key={cat.id}
                      onClick={() => setNewInvCategory(cat.id)}
                      className={`p-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${newInvCategory === cat.id ? 'bg-[#FF9F0A] text-black border-transparent shadow-lg' : 'bg-white/5 text-[#9AA0A6] border-white/5'}`}
                    >
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Nazwa aktywa</label>
                  <input className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 text-white focus:border-[#FF9F0A] outline-none transition-colors" placeholder="np. Apple Inc." value={newInvName} onChange={(e) => setNewInvName(e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Ilość</label>
                    <input type="number" className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 text-white focus:border-[#FF9F0A] outline-none transition-colors" value={newInvQuantity} onChange={(e) => setNewInvQuantity(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Cena jedn.</label>
                    <input type="number" className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 text-white font-bold focus:border-[#FF9F0A] outline-none transition-colors" placeholder="PLN" value={newInvUnitPrice} onChange={(e) => setNewInvUnitPrice(e.target.value)} />
                  </div>
                </div>
              </div>
              
              <button onClick={handleAddInvestment} className="w-full py-5 bg-[#FF9F0A] text-black font-black rounded-2xl uppercase tracking-widest text-sm shadow-xl shadow-[#FF9F0A]/20 active:scale-95 transition-all">DODAJ DO PORTFELA</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-8 pt-4 space-y-8 animate-in fade-in duration-700 pb-32">
      <div>
        <h2 className="text-4xl font-black leading-tight text-[#EDEDED]">Twoje <span className="text-[#30D158]">finanse</span></h2>
        <p className="text-[#9AA0A6] mt-2 font-medium">Zarządzaj kapitałem</p>
      </div>

      <section className="space-y-6">
        <div className="bg-gradient-to-br from-[#1C1F26] to-[#0F1115] rounded-[40px] p-8 border border-white/5 shadow-2xl relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 opacity-[0.03] rotate-12"><Coins size={240} /></div>
          <div className="relative z-10 space-y-1">
            <p className="text-[10px] text-[#30D158] font-black uppercase tracking-[0.3em]">Networth łącznie</p>
            <h2 className="text-4xl font-black text-[#EDEDED]">{netWorth.toLocaleString()} <span className="text-lg font-medium text-[#9AA0A6] ml-1">PLN</span></h2>
          </div>
        </div>

        <div className="flex gap-3 px-1">
          <div className="flex-1 bg-gradient-to-br from-[#1C1F26] to-[#14161C] p-6 rounded-[36px] border border-[#0A84FF]/20 shadow-lg group transition-all">
            <div className="flex items-center text-[#0A84FF] text-[10px] font-black uppercase tracking-widest mb-3"><Wallet size={14} className="mr-2" /> DOSTĘPNE</div>
            <p className="font-black text-2xl text-[#EDEDED]">{availableCash.toLocaleString()} <span className="text-xs text-[#9AA0A6]">zł</span></p>
          </div>
          <button onClick={() => setActiveView('investments')} className="flex-1 bg-gradient-to-br from-[#1C1F26] to-[#14161C] p-6 rounded-[36px] border border-[#FF9F0A]/20 shadow-lg text-left group active:scale-95 transition-all">
            <div className="flex items-center text-[#FF9F0A] text-[10px] font-black uppercase tracking-widest mb-3">
              <Coins size={14} className="mr-2" /> INWESTYCJE <ChevronRight size={10} className="ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="font-black text-2xl text-[#EDEDED]">{totalInvestedValue.toLocaleString()} <span className="text-xs text-[#9AA0A6]">zł</span></p>
          </button>
        </div>

        {/* Compact Financial Goal Bar */}
        <div className="px-1 pt-2">
          {financialGoal ? (
            <div className="bg-white/5 border border-white/5 rounded-[28px] p-5 space-y-3 shadow-sm hover:bg-white/[0.08] transition-colors group">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#30D158]/10 flex items-center justify-center text-[#30D158]">
                    <Target size={16} />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-[#9AA0A6] uppercase tracking-[0.2em]">Cel: {financialGoal.targetAmount.toLocaleString()} zł</p>
                  </div>
                </div>
                <button onClick={() => setIsSettingGoal(true)} className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-[#9AA0A6] opacity-0 group-hover:opacity-100 transition-opacity">
                  <Edit2 size={12} />
                </button>
              </div>
              <div className="space-y-1.5">
                <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full bg-[#30D158] rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(48,209,88,0.3)]"
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-gray-500">
                  <span>{Math.round(goalProgress)}%</span>
                  <span className="text-[#30D158]">Brakuje: {(Math.max(0, financialGoal.targetAmount - netWorth)).toLocaleString()} zł</span>
                </div>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setIsSettingGoal(true)}
              className="w-full py-4 bg-white/5 border border-dashed border-white/10 rounded-[28px] text-[#9AA0A6] text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-white/10 transition-colors"
            >
              <Plus size={14} /> Ustal cel finansowy
            </button>
          )}
        </div>
      </section>

      <div className="flex justify-between items-center px-1 pt-4">
        <h3 className="text-xs font-black text-[#9AA0A6] uppercase tracking-widest">Ostatnie transakcje</h3>
        <button onClick={() => setIsAddingTransaction(true)} className="w-10 h-10 bg-[#FF9F0A] rounded-2xl flex items-center justify-center text-black shadow-lg hover:scale-105 active:scale-90 transition-transform"><Plus size={20} strokeWidth={3} /></button>
      </div>

      <div className="space-y-4">
        {transactions.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-white/5 rounded-[28px] opacity-30">
            <p className="text-[10px] font-black uppercase tracking-widest">Brak ostatnich transakcji</p>
          </div>
        ) : (
          transactions.slice(0, 10).map(tx => (
            <div key={tx.id} className="bg-[var(--card-bg)] p-5 rounded-[28px] border border-[var(--border-color)] flex items-center shadow-sm hover:border-white/10 transition-colors">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mr-4 ${tx.type === 'income' ? 'bg-[#30D158]/10 text-[#30D158]' : 'bg-[#FF453A]/10 text-[#FF453A]'}`}>{tx.type === 'income' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}</div>
              <div className="flex-1">
                <h4 className="font-bold text-sm text-[#EDEDED]">{tx.category}</h4>
                <p className="text-[10px] text-[#9AA0A6] font-bold uppercase tracking-widest">{tx.date}</p>
              </div>
              <p className={`text-base font-black ${tx.type === 'income' ? 'text-[#30D158]' : 'text-[#FF453A]'}`}>{tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()} zł</p>
            </div>
          ))
        )}
      </div>

      {isSettingGoal && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-[#1C1F26] w-full max-w-sm rounded-[40px] border border-white/5 p-8 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-[#EDEDED]">Ustaw Cel</h3>
              <button onClick={() => setIsSettingGoal(false)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#9AA0A6] hover:text-white transition-colors"><X size={18} /></button>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Kwota Docelowa (PLN)</label>
                <input 
                  type="number"
                  autoFocus
                  className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 text-white focus:border-[#30D158] outline-none text-2xl font-black text-center" 
                  placeholder="np. 30000" 
                  value={tempGoalAmount} 
                  onChange={(e) => setTempGoalAmount(e.target.value)} 
                />
              </div>
              <p className="text-[10px] text-[#9AA0A6] font-medium text-center">Ustal kwotę netto, którą chcesz osiągnąć.</p>
            </div>
            
            <button 
              onClick={handleSetGoal} 
              disabled={!tempGoalAmount || parseFloat(tempGoalAmount) <= 0}
              className="w-full py-5 bg-[#30D158] text-black font-black rounded-2xl uppercase tracking-widest text-sm shadow-xl shadow-[#30D158]/20 active:scale-95 transition-all disabled:opacity-30"
            >
              ZAPISZ CEL
            </button>
          </div>
        </div>
      )}

      {isAddingTransaction && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-[#1C1F26] w-full max-w-sm rounded-[40px] border border-white/5 p-8 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-[#EDEDED]">Nowa Transakcja</h3>
              <button onClick={() => setIsAddingTransaction(false)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#9AA0A6] hover:text-white transition-colors"><X size={18} /></button>
            </div>
            
            <div className="space-y-4">
              <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5">
                <button 
                  onClick={() => setTxType('expense')}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs transition-all ${txType === 'expense' ? 'bg-[#FF453A]/20 text-[#FF453A] shadow-lg' : 'text-[#9AA0A6]'}`}
                >
                  WYDATEK
                </button>
                <button 
                  onClick={() => setTxType('income')}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs transition-all ${txType === 'income' ? 'bg-[#30D158]/20 text-[#30D158] shadow-lg' : 'text-[#9AA0A6]'}`}
                >
                  PRZYCHÓD
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Kwota (PLN)</label>
                <input 
                  type="number"
                  autoFocus
                  className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 text-white focus:border-[#FF9F0A] outline-none text-2xl font-black text-center" 
                  placeholder="0.00" 
                  value={txAmount} 
                  onChange={(e) => setTxAmount(e.target.value)} 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#9AA0A6] uppercase tracking-widest px-1">Kategoria / Tytuł</label>
                <input 
                  className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 text-white focus:border-[#FF9F0A] outline-none" 
                  placeholder="np. Zakupy, Bonus, Czynsz" 
                  value={txCategory} 
                  onChange={(e) => setTxCategory(e.target.value)} 
                />
              </div>
            </div>
            
            <button 
              onClick={handleAddTransaction} 
              disabled={!txAmount || !txCategory}
              className="w-full py-5 bg-[#FF9F0A] text-black font-black rounded-2xl uppercase tracking-widest text-sm shadow-xl shadow-[#FF9F0A]/20 active:scale-95 transition-all disabled:opacity-30"
            >
              DODAJ TRANSAKCJĘ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinanceTab;
