import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { QRCodeModal } from '../common/QRCodeModal';
import { 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Gift, 
  Users, 
  MessageSquare, 
  Sliders, 
  MapPin, 
  Music, 
  Palette, 
  Calendar, 
  ArrowRight,
  ExternalLink,
  Plus,
  QrCode
} from 'lucide-react';

export const OverviewTab: React.FC = () => {
  const { 
    profile, 
    setAdminTab, 
    setCurrentView,
    tasks, 
    toggleTask,
    messages,
    transactions,
    totalGiftAmount,
    totalConfirmedGuests
  } = useWedding();

  const [isQRCodeOpen, setIsQRCodeOpen] = useState(false);

  const pendingTasks = tasks.filter(t => !t.completed).slice(0, 4);
  const recentTransactions = transactions.slice(0, 3);
  const recentMessages = messages.slice(0, 3);

  const quickActionCards = [
    {
      title: 'QR Code do Convite',
      desc: 'Baixar PNG e imprimir tags para os convidados',
      icon: '📱',
      action: () => setIsQRCodeOpen(true),
    },
    {
      title: 'Personalizar Convite',
      desc: 'Editar papelaria, textos e frases dos noivos',
      icon: '✏️',
      tab: 'estilos' as const,
    },
    {
      title: 'História & Casal',
      desc: 'Atualizar como vocês se conheceram',
      icon: '💍',
      tab: 'estilos' as const,
    },
    {
      title: 'Cerimônia & Festa',
      desc: 'Horários, endereços e mapas de acesso',
      icon: '⛪',
      tab: 'estilos' as const,
    },
    {
      title: 'Calculadora de Bebidas & Buffet',
      desc: 'Dimensionar chopp, vinho e buffet',
      icon: '🍾',
      tab: 'ferramentas' as const,
    },
    {
      title: 'Lista de Presentes (PIX & Cartão)',
      desc: 'Gerenciar cotas, chave PIX e cartão até 12x',
      icon: '🎁',
      tab: 'financeiro' as const,
    },
    {
      title: 'Lista de Convidados & RSVP',
      desc: 'Filtrar acompanhantes e restrições',
      icon: '📋',
      tab: 'convidados' as const,
    },
    {
      title: 'Segurança & PIN dos Noivos',
      desc: `Alterar senha do painel (Atual: ${profile.adminPin || '2026'})`,
      icon: '🔐',
      tab: 'estilos' as const,
    },
  ];

  return (
    <div className="space-y-8">
      
      {/* Quick Action Grid (Todas as Ferramentas) */}
      <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-pink-100">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#3A1C24]">
              Acesso Rápido às Ferramentas
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Gerencie todos os módulos do seu casamento com um clique</p>
          </div>
          <button
            onClick={() => setCurrentView('public')}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#D87093] hover:text-[#4A1521] transition"
          >
            <span>Ver site público</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {quickActionCards.map((card, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (card.action) {
                  card.action();
                } else if (card.tab) {
                  setAdminTab(card.tab);
                }
              }}
              className="flex items-start gap-3.5 p-4 rounded-xl border border-pink-100 bg-[#FFF9FA]/60 hover:bg-white hover:border-[#D87093] hover:shadow-sm transition text-left cursor-pointer group"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">{card.icon}</span>
              <div className="overflow-hidden">
                <p className="font-serif font-bold text-sm text-[#3A1C24] group-hover:text-[#D87093] transition-colors">
                  {card.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{card.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column: Checklist Summary & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Next Tasks Checklist */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-pink-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#D87093]" />
                <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                  Próximas Tarefas do Checklist
                </h3>
              </div>
              <button
                onClick={() => setAdminTab('ferramentas')}
                className="text-xs font-semibold text-[#C5A059] hover:underline"
              >
                Ver todas ({tasks.length})
              </button>
            </div>

            <div className="space-y-2.5">
              {pendingTasks.length === 0 ? (
                <p className="text-xs text-gray-500 py-4 text-center">Todas as tarefas prioritárias estão em dia! 🎉</p>
              ) : (
                pendingTasks.map(task => (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 hover:border-pink-200 bg-[#FFF9FA] cursor-pointer transition"
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="mt-0.5 rounded text-[#D87093] focus:ring-[#D87093]"
                    />
                    <div className="flex-1 text-xs">
                      <p className="font-medium text-gray-800">{task.title}</p>
                      <div className="flex items-center gap-3 text-[10px] text-gray-400 mt-1">
                        <span>Prazo: {task.dueDate}</span>
                        <span>·</span>
                        <span>Resp: {task.assignedTo}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-gray-100">
            <button
              onClick={() => setAdminTab('ferramentas')}
              className="w-full py-2 bg-pink-50 hover:bg-pink-100 text-[#D87093] text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1"
            >
              <span>Abrir Gerenciador de Tarefas Completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Recent Gifts & Messages */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Recent Gifts Mini-feed */}
          <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-pink-100">
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-[#C5A059]" />
                <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                  Últimos Presentes Recebidos
                </h3>
              </div>
              <button
                onClick={() => setAdminTab('financeiro')}
                className="text-xs font-semibold text-[#C5A059] hover:underline"
              >
                Extrato PIX
              </button>
            </div>

            <div className="space-y-2">
              {recentTransactions.length === 0 ? (
                <p className="text-xs text-gray-400 py-3 text-center">Nenhum presente registrado ainda.</p>
              ) : (
                recentTransactions.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFF9FA] border border-pink-100 text-xs">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-semibold text-gray-800">{tx.donorName}</p>
                        {tx.paymentMethod === 'CREDIT_CARD' ? (
                          <span className="text-[9px] bg-blue-50 text-blue-800 font-bold px-1.5 py-0.2 rounded border border-blue-200">
                            Cartão {tx.installments ? `${tx.installments}x` : ''}
                          </span>
                        ) : (
                          <span className="text-[9px] bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.2 rounded border border-emerald-200">
                            PIX
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500">{tx.giftTitle}</p>
                    </div>
                    <span className="font-serif font-bold text-[#D87093] text-sm tabular-nums">
                      + R$ {tx.amount.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Summary Card */}
          <div className="bg-gradient-to-r from-pink-50 via-white to-amber-50 rounded-2xl border border-[#FCE4EC] p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A059]">Resumo do Evento</p>
              <h4 className="font-serif text-xl font-bold text-[#4A1521] mt-0.5">
                {profile.partner1} & {profile.partner2}
              </h4>
              <p className="text-xs text-gray-600 mt-1">
                {totalConfirmedGuests} pessoas confirmadas · R$ {totalGiftAmount.toFixed(2).replace('.', ',')} em presentes
              </p>
            </div>
            <button
              onClick={() => setCurrentView('public')}
              className="px-4 py-2.5 rounded-xl bg-[#C5A059] text-white text-xs font-semibold hover:bg-[#b08e4d] shadow-sm transition"
            >
              Visualizar Convite
            </button>
          </div>

        </div>

      </div>

      {/* QR Code Modal */}
      <QRCodeModal
        isOpen={isQRCodeOpen}
        onClose={() => setIsQRCodeOpen(false)}
      />

    </div>
  );
};
