import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { OverviewTab } from './OverviewTab';
import { ToolsTab } from './ToolsTab';
import { GuestsTab } from './GuestsTab';
import { MuralTab } from './MuralTab';
import { FinanceTab } from './FinanceTab';
import { StyleSettingsTab } from './StyleSettingsTab';
import { ChangePinModal } from './ChangePinModal';
import { PublishSuccessModal } from './PublishSuccessModal';
import { 
  Heart, 
  DollarSign, 
  Users, 
  MessageSquare, 
  Eye, 
  Sparkles, 
  LayoutDashboard, 
  Wrench, 
  Wallet, 
  Palette,
  ExternalLink,
  Calendar,
  KeyRound,
  RefreshCw,
  Globe
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [isChangePinOpen, setIsChangePinOpen] = useState(false);
  const { 
    profile, 
    adminTab, 
    setAdminTab, 
    setCurrentView,
    totalGiftAmount,
    totalConfirmedGuests,
    totalConfirmedAdults,
    totalConfirmedChildren,
    messages,
    websiteViews,
    publishSite,
    isPublishing,
    lastPublishedAt,
    isPublishModalOpen,
    setIsPublishModalOpen
  } = useWedding();

  const approvedMessagesCount = messages.filter(m => m.status === 'approved').length;

  const tabs = [
    { id: 'inicio', label: 'Início / Visão Geral', icon: LayoutDashboard },
    { id: 'ferramentas', label: 'Ferramentas & Calculadora', icon: Wrench },
    { id: 'convidados', label: 'Convidados / RSVP', icon: Users },
    { id: 'mural', label: 'Mensagens / Mural', icon: MessageSquare },
    { id: 'financeiro', label: 'Carteira & Presentes PIX', icon: Wallet },
    { id: 'estilos', label: 'Personalizar Convite', icon: Palette },
  ];

  return (
    <div className="min-h-screen bg-[#FFF9FA] text-[#3A1C24] selection:bg-[#FCE4EC] selection:text-[#4A1521] pb-24">
      
      {/* ======================================================== */}
      {/* TOP GREETING HEADER                                      */}
      {/* ======================================================== */}
      <header className="bg-gradient-to-r from-white via-[#FFF0F3] to-white border-b border-[#FCE4EC] pt-8 pb-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#C5A059] text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Painel de Controle dos Noivos</span>
                <span className="hidden sm:inline text-gray-300">|</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Convite Online Ativo</span>
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A1C24] tracking-tight">
                Olá, {profile.partner1} & {profile.partner2} 💍
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 font-light">
                Tudo o que vocês precisam para preparar, gerenciar e acompanhar o grande dia.
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <button
                onClick={() => setIsChangePinOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white border border-pink-200 text-[#3A1C24] hover:bg-pink-50 text-xs font-semibold shadow-2xs transition cursor-pointer"
                title="Alterar o PIN de segurança dos Noivos"
              >
                <KeyRound className="w-4 h-4 text-[#C5A059]" />
                <span className="hidden sm:inline">PIN:</span>
                <span className="font-mono text-[11px] bg-pink-100/70 text-[#C5A059] px-2 py-0.5 rounded-md font-bold tracking-wider">
                  {profile.adminPin || '2026'}
                </span>
              </button>

              {/* Botão de Republicação Imediata */}
              <button
                onClick={() => publishSite()}
                disabled={isPublishing}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-sm hover:shadow-md transition cursor-pointer disabled:opacity-60"
                title="Republicar todas as alterações salvas para os convidados visualizarem imediatamente"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPublishing ? 'animate-spin' : ''}`} />
                <span>{isPublishing ? 'Republicando...' : 'Republicar Convite'}</span>
              </button>

              <button
                onClick={() => setCurrentView('public')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#b08e4d] text-white text-xs font-semibold shadow-sm transition"
              >
                <Eye className="w-4 h-4" />
                <span>Ver Convite Público</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* ======================================================== */}
      {/* KPIS ROW (4 Top Metric Cards)                            */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-3 pt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* KPI 1: Presentes Recebidos */}
          <div 
            onClick={() => setAdminTab('financeiro')}
            className="bg-white rounded-2xl p-5 border border-[#FCE4EC] shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Presentes Recebidos
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#C5A059] group-hover:scale-110 transition-transform">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#3A1C24] mt-2 tabular-nums">
              R$ {totalGiftAmount.toFixed(2).replace('.', ',')}
            </p>
            <p className="text-[10px] text-[#C5A059] font-medium mt-1 flex items-center gap-1">
              <span>Ver extrato detalhado PIX →</span>
            </p>
          </div>

          {/* KPI 2: Confirmações RSVP */}
          <div 
            onClick={() => setAdminTab('convidados')}
            className="bg-white rounded-2xl p-5 border border-[#FCE4EC] shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Confirmações (RSVP)
              </span>
              <div className="w-9 h-9 rounded-xl bg-rose-50 border border-[#E8B4B8] flex items-center justify-center text-[#D87093] group-hover:scale-110 transition-transform">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#D87093] mt-2 tabular-nums">
              {totalConfirmedGuests} <span className="text-xs font-sans font-normal text-gray-400">confirmados</span>
            </p>
            <p className="text-[10px] text-gray-500 font-medium mt-1">
              {totalConfirmedAdults} adultos · {totalConfirmedChildren} crianças
            </p>
          </div>

          {/* KPI 3: Mensagens no Mural */}
          <div 
            onClick={() => setAdminTab('mural')}
            className="bg-white rounded-2xl p-5 border border-[#FCE4EC] shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Mural de Recados
              </span>
              <div className="w-9 h-9 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-[#4A1521] group-hover:scale-110 transition-transform">
                <MessageSquare className="w-4 h-4" />
              </div>
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#4A1521] mt-2 tabular-nums">
              {messages.length} <span className="text-xs font-sans font-normal text-gray-400">recados</span>
            </p>
            <p className="text-[10px] text-gray-500 font-medium mt-1">
              {approvedMessagesCount} mensagens ativas no site
            </p>
          </div>

          {/* KPI 4: Visitas ao Site */}
          <div className="bg-white rounded-2xl p-5 border border-[#FCE4EC] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Visitas ao Site
              </span>
              <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700">
                <Eye className="w-4 h-4" />
              </div>
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#3A1C24] mt-2 tabular-nums">
              {websiteViews} <span className="text-xs font-sans font-normal text-gray-400">acessos</span>
            </p>
            <p className="text-[10px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
              <span>● Online e acessível aos convidados</span>
            </p>
          </div>

        </div>
      </section>

      {/* ======================================================== */}
      {/* NAVIGATION TABS BAR                                      */}
      {/* ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="border-b border-[#FCE4EC] bg-white rounded-2xl p-1.5 shadow-xs overflow-x-auto no-scrollbar">
          <div className="flex items-center space-x-1 min-w-max">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = adminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#D87093] text-white shadow-sm'
                      : 'text-gray-600 hover:text-[#4A1521] hover:bg-[#FFF0F3]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* ACTIVE TAB CONTENT                                       */}
      {/* ======================================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {adminTab === 'inicio' && <OverviewTab />}
        {adminTab === 'ferramentas' && <ToolsTab />}
        {adminTab === 'convidados' && <GuestsTab />}
        {adminTab === 'mural' && <MuralTab />}
        {adminTab === 'financeiro' && <FinanceTab />}
        {adminTab === 'estilos' && <StyleSettingsTab />}
      </main>

      <ChangePinModal
        isOpen={isChangePinOpen}
        onClose={() => setIsChangePinOpen(false)}
      />

      <PublishSuccessModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
      />

    </div>
  );
};
