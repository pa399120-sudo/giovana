import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { 
  Calculator, 
  CheckSquare, 
  Clock, 
  Users, 
  Wine, 
  UtensilsCrossed, 
  Sparkles, 
  Plus, 
  Trash2, 
  Copy, 
  Check,
  CalendarCheck
} from 'lucide-react';

export const ToolsTab: React.FC = () => {
  const { 
    tasks, 
    addTask, 
    toggleTask, 
    deleteTask,
    timelineEvents,
    addTimelineEvent,
    toggleTimelineEvent,
    deleteTimelineEvent,
    tables,
    addTable,
    deleteTable,
    guests,
    assignGuestToTable,
    removeGuestFromTable,
    totalConfirmedAdults,
    totalConfirmedChildren
  } = useWedding();

  const [activeSubTab, setActiveSubTab] = useState<'calculator' | 'checklist' | 'timeline' | 'tables'>('calculator');

  // ========================================================
  // CALCULATOR STATE
  // ========================================================
  const [partyHours, setPartyHours] = useState<number>(6);
  const [calcAdults, setCalcAdults] = useState<number>(totalConfirmedAdults || 120);
  const [calcChildren, setCalcChildren] = useState<number>(totalConfirmedChildren || 15);
  const [hasBeer, setHasBeer] = useState<boolean>(true);
  const [hasSparkling, setHasSparkling] = useState<boolean>(true);
  const [hasSpirits, setHasSpirits] = useState<boolean>(true);
  const [copiedList, setCopiedList] = useState<boolean>(false);

  // Beverage & Food Math formula for weddings
  const totalGuestsCalc = calcAdults + (calcChildren * 0.5);
  const beerLiters = hasBeer ? Math.ceil(calcAdults * 1.5 * (partyHours / 5)) : 0;
  const beerCans = Math.ceil(beerLiters / 0.35);
  const sparklingBottles = hasSparkling ? Math.ceil((calcAdults * 0.4) * (partyHours / 5)) : 0;
  const spiritsBottles = hasSpirits ? Math.ceil((calcAdults / 10) * (partyHours / 5)) : 0;
  const sodaLiters = Math.ceil(totalGuestsCalc * 0.6 * (partyHours / 5));
  const waterLiters = Math.ceil(totalGuestsCalc * 0.8 * (partyHours / 5));
  
  const canapesCount = Math.ceil(calcAdults * 14);
  const meatKg = Math.ceil(calcAdults * 0.35);
  const weddingCakeKg = Math.ceil(calcAdults * 0.09);
  const sweetsCount = Math.ceil(calcAdults * 5);
  const bemCasadosCount = Math.ceil(calcAdults * 2.5);

  const handleCopyShoppingList = () => {
    const text = `📋 LISTA DE COMPRAS - BUFFET & BEBIDAS (${calcAdults} Adultos + ${calcChildren} Crianças | ${partyHours}h de festa):
- Cerveja / Chopp: ${beerLiters} Litros (aprox. ${beerCans} latas)
- Espumante / Vinho: ${sparklingBottles} garrafas
- Destilados (Whisky / Gin): ${spiritsBottles} garrafas
- Refrigerantes: ${sodaLiters} Litros
- Água Mineral: ${waterLiters} Litros
- Salgados & Canapés finos: ${canapesCount} unidades
- Carnes / Pratos principais: ${meatKg} kg
- Docinhos de festa: ${sweetsCount} unidades
- Bem-casados: ${bemCasadosCount} unidades
- Bolo de casamento: ${weddingCakeKg} kg`;

    navigator.clipboard.writeText(text);
    setCopiedList(true);
    setTimeout(() => setCopiedList(false), 3000);
  };

  // ========================================================
  // CHECKLIST STATE
  // ========================================================
  const [taskFilter, setTaskFilter] = useState<string>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<'12_months' | '6_months' | '3_months' | '1_month' | 'week' | 'day_of'>('1_month');
  const [newTaskDue, setNewTaskDue] = useState('2026-10-15');
  const [newTaskAssigned, setNewTaskAssigned] = useState<'Noiva' | 'Noivo' | 'Ambos' | 'Cerimonialista'>('Ambos');

  const filteredTasks = taskFilter === 'all'
    ? tasks
    : tasks.filter(t => t.category === taskFilter);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      dueDate: newTaskDue,
      completed: false,
      assignedTo: newTaskAssigned,
      priority: 'high',
    });
    setNewTaskTitle('');
  };

  // ========================================================
  // TIMELINE STATE
  // ========================================================
  const [newTime, setNewTime] = useState('20:00');
  const [newTimeTitle, setNewTimeTitle] = useState('');
  const [newTimeLoc, setNewTimeLoc] = useState('');
  const [newTimeDesc, setNewTimeDesc] = useState('');

  const handleAddTimeline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTimeTitle.trim()) return;
    addTimelineEvent({
      time: newTime,
      title: newTimeTitle.trim(),
      location: newTimeLoc.trim() || 'Espaço do Evento',
      description: newTimeDesc.trim() || 'Momento especial do casamento',
      icon: 'Clock',
      isCompleted: false,
    });
    setNewTimeTitle('');
    setNewTimeLoc('');
    setNewTimeDesc('');
  };

  // ========================================================
  // TABLES STATE
  // ========================================================
  const [newTableName, setNewTableName] = useState('');
  const [newTableCap, setNewTableCap] = useState(8);

  const handleAddTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName.trim()) return;
    addTable({
      number: tables.length + 1,
      name: newTableName.trim(),
      capacity: newTableCap,
      guestIds: [],
    });
    setNewTableName('');
  };

  const confirmedGuests = guests.filter(g => g.status === 'confirmed');

  return (
    <div className="space-y-6">
      
      {/* Sub tabs nav */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white rounded-2xl border border-[#FCE4EC] shadow-xs">
        <button
          onClick={() => setActiveSubTab('calculator')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'calculator'
              ? 'bg-[#D87093] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#4A1521] hover:bg-pink-50'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Calculadora de Bebidas & Buffet</span>
        </button>

        <button
          onClick={() => setActiveSubTab('checklist')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'checklist'
              ? 'bg-[#D87093] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#4A1521] hover:bg-pink-50'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Checklist & Tarefas</span>
        </button>

        <button
          onClick={() => setActiveSubTab('timeline')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'timeline'
              ? 'bg-[#D87093] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#4A1521] hover:bg-pink-50'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Cronograma do Dia D</span>
        </button>

        <button
          onClick={() => setActiveSubTab('tables')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'tables'
              ? 'bg-[#D87093] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#4A1521] hover:bg-pink-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Organizador de Mesas</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* 1. CALCULADORA DE BEBIDAS & BUFFET                       */}
      {/* ======================================================== */}
      {activeSubTab === 'calculator' && (
        <div className="space-y-6">
          
          {/* Controls Card */}
          <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-pink-100">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                  Parâmetros do Evento
                </h3>
                <p className="text-xs text-gray-500">Ajuste os dados para recalcular automaticamente as quantidades</p>
              </div>
              <button
                onClick={handleCopyShoppingList}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C5A059] text-white text-xs font-semibold rounded-xl hover:bg-[#b08e4d] shadow-sm transition"
              >
                {copiedList ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedList ? 'Lista Copiada!' : 'Copiar Lista Completa'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nº de Adultos
                </label>
                <input
                  type="number"
                  min="10"
                  max="1000"
                  value={calcAdults}
                  onChange={e => setCalcAdults(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nº de Crianças
                </label>
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={calcChildren}
                  onChange={e => setCalcChildren(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Duração da Festa (Horas)
                </label>
                <select
                  value={partyHours}
                  onChange={e => setPartyHours(parseInt(e.target.value, 10) || 6)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                >
                  <option value={4}>4 Horas de festa</option>
                  <option value={5}>5 Horas de festa</option>
                  <option value={6}>6 Horas de festa (Padrão)</option>
                  <option value={7}>7 Horas de festa</option>
                  <option value={8}>8 Horas de festa (Até o amanhecer)</option>
                </select>
              </div>
            </div>

            {/* Checkboxes for beverage types */}
            <div className="mt-4 pt-4 border-t border-pink-100 flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={hasBeer}
                  onChange={e => setHasBeer(e.target.checked)}
                  className="rounded text-[#D87093] focus:ring-[#D87093]"
                />
                <span>Incluir Cerveja / Chopp</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={hasSparkling}
                  onChange={e => setHasSparkling(e.target.checked)}
                  className="rounded text-[#D87093] focus:ring-[#D87093]"
                />
                <span>Incluir Espumante / Vinho</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={hasSpirits}
                  onChange={e => setHasSpirits(e.target.checked)}
                  className="rounded text-[#D87093] focus:ring-[#D87093]"
                />
                <span>Incluir Bar de Drinks (Gin / Whisky)</span>
              </label>
            </div>
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Drinks Box */}
            <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-pink-100 text-[#D87093]">
                <Wine className="w-5 h-5" />
                <h4 className="font-serif text-lg font-bold text-[#3A1C24]">
                  Estimativa de Bebidas
                </h4>
              </div>

              <div className="space-y-3 text-xs">
                {hasBeer && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                    <div>
                      <p className="font-semibold text-gray-800">Cerveja / Chopp</p>
                      <p className="text-[10px] text-gray-400">Equivale a aprox. {beerCans} latas de 350ml</p>
                    </div>
                    <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                      {beerLiters} Litros
                    </span>
                  </div>
                )}

                {hasSparkling && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                    <div>
                      <p className="font-semibold text-gray-800">Espumante / Vinho</p>
                      <p className="text-[10px] text-gray-400">Garrafas de 750ml (brindes + jantar)</p>
                    </div>
                    <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                      {sparklingBottles} Garrafas
                    </span>
                  </div>
                )}

                {hasSpirits && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                    <div>
                      <p className="font-semibold text-gray-800">Destilados (Gin / Whisky / Vodka)</p>
                      <p className="text-[10px] text-gray-400">Garrafas de 1L para coquetelaria</p>
                    </div>
                    <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                      {spiritsBottles} Garrafas
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                  <div>
                    <p className="font-semibold text-gray-800">Refrigerantes & Sucos</p>
                    <p className="text-[10px] text-gray-400">Com e sem gás / frutas</p>
                  </div>
                  <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                    {sodaLiters} Litros
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                  <div>
                    <p className="font-semibold text-gray-800">Água Mineral</p>
                    <p className="text-[10px] text-gray-400">Com e sem gás</p>
                  </div>
                  <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                    {waterLiters} Litros
                  </span>
                </div>
              </div>
            </div>

            {/* Food Box */}
            <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-pink-100 text-[#C5A059]">
                <UtensilsCrossed className="w-5 h-5" />
                <h4 className="font-serif text-lg font-bold text-[#3A1C24]">
                  Estimativa de Buffet & Doces
                </h4>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                  <div>
                    <p className="font-semibold text-gray-800">Salgados & Canapés Finos</p>
                    <p className="text-[10px] text-gray-400">Ilhas quentes e frias de entrada</p>
                  </div>
                  <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                    {canapesCount} Unidades
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                  <div>
                    <p className="font-semibold text-gray-800">Carnes / Pratos Principais</p>
                    <p className="text-[10px] text-gray-400">Filé mignon, massas ou peixe</p>
                  </div>
                  <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                    {meatKg} Kg
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                  <div>
                    <p className="font-semibold text-gray-800">Docinhos Finos</p>
                    <p className="text-[10px] text-gray-400">Brigadeiros gourmet, trufas, camafeus</p>
                  </div>
                  <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                    {sweetsCount} Unidades
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                  <div>
                    <p className="font-semibold text-gray-800">Bem-Casados</p>
                    <p className="text-[10px] text-gray-400">Lembrancinhas de saída</p>
                  </div>
                  <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                    {bemCasadosCount} Unidades
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9FA] border border-pink-100">
                  <div>
                    <p className="font-semibold text-gray-800">Bolo de Casamento</p>
                    <p className="text-[10px] text-gray-400">Com ou sem sorvete de acompanhamento</p>
                  </div>
                  <span className="font-serif font-bold text-base text-[#4A1521] tabular-nums">
                    {weddingCakeKg} Kg
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 2. CHECKLIST & TAREFAS                                   */}
      {/* ======================================================== */}
      {activeSubTab === 'checklist' && (
        <div className="space-y-6">
          
          {/* Add Task Form */}
          <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#3A1C24] mb-3">
              Adicionar Nova Tarefa ao Checklist
            </h3>
            
            <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  placeholder="Ex: Escolher topo do bolo e lembrancinhas..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  value={newTaskCategory}
                  onChange={e => setNewTaskCategory(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                >
                  <option value="12_months">12 Meses Antes</option>
                  <option value="6_months">6 Meses Antes</option>
                  <option value="3_months">3 Meses Antes</option>
                  <option value="1_month">1 Mês Antes</option>
                  <option value="week">Semana do Casamento</option>
                  <option value="day_of">No Grande Dia</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <select
                  value={newTaskAssigned}
                  onChange={e => setNewTaskAssigned(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                >
                  <option value="Ambos">Ambos</option>
                  <option value="Noiva">Noiva</option>
                  <option value="Noivo">Noivo</option>
                  <option value="Cerimonialista">Cerimonial</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#D87093] hover:bg-[#c45a7e] text-white font-semibold rounded-xl shadow-sm transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar</span>
                </button>
              </div>
            </form>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white rounded-xl border border-[#FCE4EC] text-xs">
            {[
              { id: 'all', label: 'Todas' },
              { id: '12_months', label: '12 Meses' },
              { id: '6_months', label: '6 Meses' },
              { id: '3_months', label: '3 Meses' },
              { id: '1_month', label: '1 Mês' },
              { id: 'week', label: 'Semana' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setTaskFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  taskFilter === f.id
                    ? 'bg-[#D87093] text-white'
                    : 'text-gray-600 hover:bg-pink-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Tasks List */}
          <div className="bg-white rounded-2xl border border-[#FCE4EC] divide-y divide-gray-100 overflow-hidden shadow-xs">
            {filteredTasks.length === 0 ? (
              <p className="p-8 text-center text-xs text-gray-400">Nenhuma tarefa cadastrada nesta categoria.</p>
            ) : (
              filteredTasks.map(task => (
                <div
                  key={task.id}
                  className={`p-4 flex items-center justify-between gap-4 transition ${
                    task.completed ? 'bg-gray-50/70 opacity-60' : 'hover:bg-[#FFF9FA]'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="mt-1 rounded text-[#D87093] focus:ring-[#D87093]"
                    />
                    <div>
                      <p className={`text-xs sm:text-sm font-medium ${task.completed ? 'line-through text-gray-400' : 'text-[#3A1C24]'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-gray-400 mt-0.5">
                        <span>Prazo: {task.dueDate}</span>
                        <span>·</span>
                        <span>Responsável: {task.assignedTo}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Excluir tarefa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 3. CRONOGRAMA DO DIA D (TIMELINE)                         */}
      {/* ======================================================== */}
      {activeSubTab === 'timeline' && (
        <div className="space-y-6">
          
          {/* Add Timeline Moment */}
          <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#3A1C24] mb-3">
              Adicionar Momento ao Cronograma
            </h3>
            
            <form onSubmit={handleAddTimeline} className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
              <div className="sm:col-span-2">
                <input
                  type="time"
                  required
                  value={newTime}
                  onChange={e => setNewTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                />
              </div>

              <div className="sm:col-span-4">
                <input
                  type="text"
                  required
                  value={newTimeTitle}
                  onChange={e => setNewTimeTitle(e.target.value)}
                  placeholder="Título (ex: Entrada dos Padrinhos)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                />
              </div>

              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={newTimeLoc}
                  onChange={e => setNewTimeLoc(e.target.value)}
                  placeholder="Local (ex: Capela)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                />
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#C5A059] hover:bg-[#b08e4d] text-white font-semibold rounded-xl shadow-sm transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Inserir no Cronograma</span>
                </button>
              </div>
            </form>
          </div>

          {/* Timeline Feed */}
          <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs space-y-4">
            {timelineEvents.map((ev, idx) => (
              <div
                key={ev.id}
                className="flex items-start justify-between gap-4 p-4 rounded-xl border border-pink-100 bg-[#FFF9FA] hover:bg-white transition"
              >
                <div className="flex items-start gap-3">
                  <div className="px-2.5 py-1 bg-rose-100/70 border border-pink-200 text-[#D87093] font-mono text-xs font-bold rounded-lg shrink-0">
                    {ev.time}
                  </div>
                  <div>
                    <h4 className="font-serif text-base font-bold text-[#3A1C24]">
                      {ev.title}
                    </h4>
                    <p className="text-[11px] text-[#C5A059] font-medium">{ev.location}</p>
                    <p className="text-xs text-gray-600 mt-1">{ev.description}</p>
                  </div>
                </div>

                <button
                  onClick={() => deleteTimelineEvent(ev.id)}
                  className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  title="Excluir"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 4. ORGANIZADOR DE MESAS                                  */}
      {/* ======================================================== */}
      {activeSubTab === 'tables' && (
        <div className="space-y-6">
          
          {/* Add Table */}
          <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#3A1C24] mb-3">
              Criar Nova Mesa no Salão
            </h3>
            <form onSubmit={handleAddTable} className="flex flex-wrap items-center gap-3 text-xs">
              <input
                type="text"
                required
                value={newTableName}
                onChange={e => setNewTableName(e.target.value)}
                placeholder="Nome da mesa (Ex: Mesa dos Padrinhos)"
                className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
              />
              <div className="flex items-center gap-2">
                <span className="text-gray-600">Capacidade:</span>
                <input
                  type="number"
                  min="2"
                  max="20"
                  value={newTableCap}
                  onChange={e => setNewTableCap(parseInt(e.target.value, 10) || 8)}
                  className="w-20 px-3 py-2.5 rounded-xl border border-pink-200 text-center"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#D87093] hover:bg-[#c45a7e] text-white font-semibold rounded-xl shadow-sm transition flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Criar Mesa</span>
              </button>
            </form>
          </div>

          {/* Tables Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tables.map(table => {
              const assignedGuests = guests.filter(g => table.guestIds.includes(g.id));
              const currentCount = assignedGuests.reduce((acc, g) => acc + g.adultsCount + g.childrenCount, 0);

              return (
                <div
                  key={table.id}
                  className="bg-white rounded-2xl border border-[#FCE4EC] p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-pink-100">
                      <div>
                        <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider">
                          Mesa {table.number}
                        </span>
                        <h4 className="font-serif text-base font-bold text-[#3A1C24]">
                          {table.name}
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-[#D87093] tabular-nums">
                          {currentCount} / {table.capacity}
                        </span>
                        <p className="text-[10px] text-gray-400">lugares</p>
                      </div>
                    </div>

                    {/* Guests inside table */}
                    <div className="space-y-1.5 min-h-[80px]">
                      {assignedGuests.length === 0 ? (
                        <p className="text-[11px] text-gray-400 italic py-2">Nenhum convidado acomodado ainda.</p>
                      ) : (
                        assignedGuests.map(g => (
                          <div key={g.id} className="flex items-center justify-between bg-[#FFF9FA] p-2 rounded-lg text-xs">
                            <span className="font-medium text-gray-700 truncate">{g.name}</span>
                            <button
                              onClick={() => removeGuestFromTable(table.id, g.id)}
                              className="text-gray-400 hover:text-rose-500 text-[11px]"
                              title="Remover da mesa"
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Quick Assign Dropdown */}
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <select
                        onChange={e => {
                          if (e.target.value) {
                            assignGuestToTable(table.id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                        defaultValue=""
                        className="w-full px-2.5 py-1.5 text-[11px] rounded-lg border border-pink-200 bg-white text-gray-700 focus:outline-none"
                      >
                        <option value="" disabled>+ Adicionar convidado nesta mesa</option>
                        {confirmedGuests
                          .filter(g => !table.guestIds.includes(g.id))
                          .map(g => (
                            <option key={g.id} value={g.id}>
                              {g.name} ({g.adultsCount + g.childrenCount} pess.)
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 pt-2 border-t border-gray-100 flex justify-end">
                    <button
                      onClick={() => deleteTable(table.id)}
                      className="text-[11px] text-rose-500 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Excluir mesa</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
};
