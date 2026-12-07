import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { Guest } from '../../types/wedding';
import { BatchDispatchModal } from './BatchDispatchModal';
import { QRCodeModal } from '../common/QRCodeModal';
import { getGuestInvitationUrl } from '../../utils/inviteUrl';
import { 
  Users, 
  Search, 
  UserPlus, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Download, 
  Trash2, 
  Edit3, 
  Sparkles, 
  MessageCircle, 
  Send, 
  Utensils, 
  Plus, 
  X, 
  Lock, 
  Unlock, 
  UserCheck, 
  CheckSquare, 
  Square,
  SendHorizontal,
  QrCode,
  Copy,
  Check,
  Eye,
  ExternalLink
} from 'lucide-react';

export const GuestsTab: React.FC = () => {
  const { 
    guests, 
    addGuest, 
    updateGuest, 
    deleteGuest, 
    markInvitationSent,
    openGuestPreview,
    tables,
    totalConfirmedAdults,
    totalConfirmedChildren,
    totalConfirmedGuests,
    totalDeclined,
    totalPending,
    profile
  } = useWedding();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'pending' | 'declined' | 'unsent'>('all');
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);
  
  // Selection for Batch Dispatch
  const [selectedGuestIds, setSelectedGuestIds] = useState<string[]>([]);
  const [isBatchDispatchOpen, setIsBatchDispatchOpen] = useState(false);

  // QR Code Modal state
  const [isQRCodeOpen, setIsQRCodeOpen] = useState(false);
  const [selectedGuestForQR, setSelectedGuestForQR] = useState<Guest | null>(null);

  // Modal State (Used for both Create and Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formStatus, setFormStatus] = useState<'confirmed' | 'pending' | 'declined'>('pending');
  const [formIsStrictNominal, setFormIsStrictNominal] = useState(true);
  const [formAllowedMembers, setFormAllowedMembers] = useState<string[]>(['']);
  const [newMemberInput, setNewMemberInput] = useState('');
  const [formAdults, setFormAdults] = useState(1);
  const [formChildren, setFormChildren] = useState(0);
  const [formRestrictions, setFormRestrictions] = useState('');
  const [formTableNumber, setFormTableNumber] = useState<string | number>('');
  const [formNotes, setFormNotes] = useState('');

  // Unsent count
  const unsentCount = guests.filter(g => !g.invitationSentAt).length;

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingGuestId(null);
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormStatus('pending');
    setFormIsStrictNominal(true);
    setFormAllowedMembers(['']);
    setNewMemberInput('');
    setFormAdults(1);
    setFormChildren(0);
    setFormRestrictions('');
    setFormTableNumber('');
    setFormNotes('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (guest: Guest) => {
    setEditingGuestId(guest.id);
    setFormName(guest.name);
    setFormEmail(guest.email || '');
    setFormPhone(guest.phone || '');
    setFormStatus(guest.status);
    setFormIsStrictNominal(guest.isStrictNominal ?? true);
    setFormAllowedMembers(
      guest.allowedMembers && guest.allowedMembers.length > 0 
        ? [...guest.allowedMembers] 
        : [guest.name]
    );
    setNewMemberInput('');
    setFormAdults(guest.adultsCount);
    setFormChildren(guest.childrenCount);
    setFormRestrictions(guest.dietaryRestrictions || '');
    setFormTableNumber(guest.tableNumber || '');
    setFormNotes(guest.notes || '');
    setIsModalOpen(true);
  };

  // Add individual nominal person
  const handleAddNominalPerson = () => {
    if (!newMemberInput.trim()) return;
    const updated = [...formAllowedMembers.filter(m => m.trim().length > 0), newMemberInput.trim()];
    setFormAllowedMembers(updated);
    setFormAdults(updated.length);
    setNewMemberInput('');
  };

  // Remove individual nominal person
  const handleRemoveNominalPerson = (index: number) => {
    const updated = formAllowedMembers.filter((_, i) => i !== index);
    setFormAllowedMembers(updated);
    setFormAdults(Math.max(1, updated.length));
  };

  // Save (Create or Update)
  const handleSaveGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const cleanMembers = formAllowedMembers
      .map(m => m.trim())
      .filter(m => m.length > 0);

    const finalAllowedMembers = cleanMembers.length > 0 ? cleanMembers : [formName.trim()];

    const guestPayload: Omit<Guest, 'id'> = {
      name: formName.trim(),
      email: formEmail.trim() || undefined,
      phone: formPhone.trim() || '(11) 99999-9999',
      status: formStatus,
      adultsCount: formStatus === 'confirmed' ? Math.max(1, formAdults) : formAdults,
      childrenCount: formChildren,
      companionNames: finalAllowedMembers.slice(1),
      allowedMembers: finalAllowedMembers,
      confirmedMembers: formStatus === 'confirmed' ? finalAllowedMembers : [],
      isStrictNominal: formIsStrictNominal,
      maxGuests: finalAllowedMembers.length + formChildren,
      dietaryRestrictions: formRestrictions.trim() || undefined,
      tableNumber: formTableNumber ? Number(formTableNumber) : undefined,
      notes: formNotes.trim() || undefined,
      confirmedAt: formStatus === 'confirmed' ? new Date().toISOString() : undefined,
    };

    if (editingGuestId) {
      updateGuest(editingGuestId, guestPayload);
    } else {
      addGuest(guestPayload);
    }

    setIsModalOpen(false);
  };

  // Search & Filter
  const filteredGuests = guests.filter(guest => {
    const searchLower = searchTerm.toLowerCase();
    const matchesName = guest.name.toLowerCase().includes(searchLower);
    const matchesPhone = guest.phone && guest.phone.includes(searchTerm);
    const matchesEmail = guest.email && guest.email.toLowerCase().includes(searchLower);
    const matchesMembers = guest.allowedMembers?.some(m => m.toLowerCase().includes(searchLower));
    const matchesSearch = matchesName || matchesPhone || matchesEmail || matchesMembers;

    if (statusFilter === 'all') return matchesSearch;
    if (statusFilter === 'unsent') return matchesSearch && !guest.invitationSentAt;
    return matchesSearch && guest.status === statusFilter;
  });

  // Toggle selection
  const toggleSelectGuest = (id: string) => {
    if (selectedGuestIds.includes(id)) {
      setSelectedGuestIds(selectedGuestIds.filter(i => i !== id));
    } else {
      setSelectedGuestIds([...selectedGuestIds, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedGuestIds.length === filteredGuests.length) {
      setSelectedGuestIds([]);
    } else {
      setSelectedGuestIds(filteredGuests.map(g => g.id));
    }
  };

  // Copy guest individual invitation link
  const handleCopyGuestLink = (guest: Guest) => {
    const url = getGuestInvitationUrl(guest);
    navigator.clipboard.writeText(url);
    setCopiedGuestId(guest.id);
    setTimeout(() => setCopiedGuestId(null), 2500);
  };

  // Direct single dispatch
  const handleSingleDispatch = (guest: Guest) => {
    const allowedListStr = guest.allowedMembers && guest.allowedMembers.length > 0
      ? guest.allowedMembers.join(' e ')
      : guest.name;

    const personalizedInviteUrl = getGuestInvitationUrl(guest);

    const text = encodeURIComponent(
      `Olá, *${guest.name}*! ❤️\n\nCom imensa alegria, nós (*${profile.partner1} & ${profile.partner2}*) gostaríamos de convidar você e sua família para celebrar o nosso casamento!\n\n💍 *Data:* 24 de Outubro de 2026 às ${profile.ceremonyTime}\n📍 *Local:* ${profile.ceremonyVenue}\n🔒 *Convite nominal exclusivo para:* ${allowedListStr}\n\nPor favor, acesse o link abaixo para visualizar nosso convite digital completo, confirmar sua presença e conferir nossa lista de presentes:\n\n👉 ${personalizedInviteUrl}\n\nEsperamos vocês de coração! ✨`
    );
    const cleanPhone = (guest.phone || '').replace(/\D/g, '');
    const phoneWithCountry = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
    const link = `https://api.whatsapp.com/send?phone=${phoneWithCountry}&text=${text}`;

    window.open(link, '_blank');
    markInvitationSent(guest.id, 'whatsapp');
  };

  const exportCSV = () => {
    const headers = [
      'Nome do Convite', 
      'Pessoas Autorizadas (Nominal)', 
      'Modo Estrito', 
      'Status', 
      'Convite Enviado Em',
      'Qtd Envios',
      'Adultos', 
      'Crianças', 
      'Telefone', 
      'Email', 
      'Mesa', 
      'Restrições Alimentares'
    ];
    
    const rows = guests.map(g => [
      `"${g.name}"`,
      `"${(g.allowedMembers || []).join('; ')}"`,
      g.isStrictNominal ? 'Sim (Nominal Fechado)' : 'Não (Aberto)',
      `"${g.status}"`,
      `"${g.invitationSentAt ? new Date(g.invitationSentAt).toLocaleString('pt-BR') : 'Não enviado'}"`,
      g.invitationSendCount || 0,
      g.adultsCount,
      g.childrenCount,
      `"${g.phone || ''}"`,
      `"${g.email || ''}"`,
      `"${g.tableNumber || ''}"`,
      `"${g.dietaryRestrictions || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `lista_convidados_nominal_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-[#FCE4EC] shadow-xs">
          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Total Confirmados</p>
          <p className="text-2xl font-serif font-bold text-[#D87093] mt-1 tabular-nums">
            {totalConfirmedGuests} <span className="text-xs font-sans font-normal text-gray-500">pessoas</span>
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">{totalConfirmedAdults} adultos · {totalConfirmedChildren} crianças</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#FCE4EC] shadow-xs">
          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Pendentes</p>
          <p className="text-2xl font-serif font-bold text-amber-600 mt-1 tabular-nums">
            {totalPending} <span className="text-xs font-sans font-normal text-gray-500">convites</span>
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">Aguardando resposta</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#FCE4EC] shadow-xs">
          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Convites Enviados</p>
          <p className="text-2xl font-serif font-bold text-emerald-600 mt-1 tabular-nums">
            {guests.filter(g => g.invitationSentAt).length} <span className="text-xs font-sans font-normal text-gray-500">enviados</span>
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">{unsentCount} ainda não enviados</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#FCE4EC] shadow-xs">
          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Convites Nominais</p>
          <p className="text-2xl font-serif font-bold text-[#4A1521] mt-1 tabular-nums">
            {guests.filter(g => g.isStrictNominal).length} <span className="text-xs font-sans font-normal text-gray-500">fechados</span>
          </p>
          <p className="text-[10px] text-emerald-600 font-medium mt-0.5">🔒 Apenas pessoas autorizadas</p>
        </div>
      </div>

      {/* Action Bar: Search, Filters, Add, Batch Dispatch, Export */}
      <div className="bg-white rounded-2xl border border-[#FCE4EC] p-4 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por Pedro, Mary, telefone..."
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 text-xs">
          {[
            { id: 'all', label: 'Todos' },
            { id: 'unsent', label: `Não Enviados (${unsentCount})` },
            { id: 'pending', label: 'Pendentes' },
            { id: 'confirmed', label: 'Confirmados' },
            { id: 'declined', label: 'Recusados' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                statusFilter === f.id
                  ? 'bg-[#D87093] text-white shadow-xs'
                  : 'text-gray-600 hover:bg-pink-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
          
          {/* BATCH DISPATCH BUTTON */}
          <button
            onClick={() => setIsBatchDispatchOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D87093] to-[#C5A059] hover:opacity-95 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5 cursor-pointer relative"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Disparar Convites {selectedGuestIds.length > 0 ? `(${selectedGuestIds.length})` : 'em Massa'}</span>
            {unsentCount > 0 && selectedGuestIds.length === 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -top-0.5 -right-0.5 animate-ping" />
            )}
          </button>

          <button
            onClick={() => {
              setSelectedGuestForQR(null);
              setIsQRCodeOpen(true);
            }}
            className="px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#D87093] border border-pink-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            title="Gerar QR Code geral do convite"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR Code</span>
          </button>

          <button
            onClick={exportCSV}
            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium transition flex items-center gap-1.5 cursor-pointer"
            title="Exportar dados para planilha CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="px-3.5 py-2 rounded-xl bg-[#C5A059] hover:bg-[#b08e4d] text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Novo Convidado</span>
          </button>
        </div>

      </div>

      {/* Selected bar if multiple items checked */}
      {selectedGuestIds.length > 0 && (
        <div className="bg-pink-50 border border-pink-200 rounded-2xl p-3 px-4 flex items-center justify-between text-xs animate-fadeIn">
          <span className="font-semibold text-[#4A1521]">
            {selectedGuestIds.length} convidados selecionados
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedGuestIds([])}
              className="text-gray-500 hover:text-gray-800 text-[11px] underline cursor-pointer"
            >
              Desmarcar todos
            </button>
            <button
              onClick={() => setIsBatchDispatchOpen(true)}
              className="px-3 py-1.5 bg-[#D87093] text-white rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3 h-3" />
              <span>Disparar para Selecionados</span>
            </button>
          </div>
        </div>
      )}

      {/* Guests Table */}
      <div className="bg-white rounded-2xl border border-[#FCE4EC] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFF9FA] border-b border-pink-100 text-gray-500 font-semibold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3.5 px-3 w-8 text-center">
                  <button 
                    type="button" 
                    onClick={toggleSelectAll}
                    className="text-gray-400 hover:text-[#D87093] cursor-pointer"
                  >
                    {selectedGuestIds.length === filteredGuests.length && filteredGuests.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-[#D87093]" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-3.5 px-4">Convite / Família</th>
                <th className="py-3.5 px-3">Pessoas Autorizadas (Nominal)</th>
                <th className="py-3.5 px-3">Status Convite</th>
                <th className="py-3.5 px-3">Status RSVP</th>
                <th className="py-3.5 px-3">Mesa</th>
                <th className="py-3.5 px-4 text-right">Ações (Disparo / Editar)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-400">
                    Nenhum convidado encontrado com os critérios de busca.
                  </td>
                </tr>
              ) : (
                filteredGuests.map(guest => {
                  const allowedList = guest.allowedMembers && guest.allowedMembers.length > 0 
                    ? guest.allowedMembers 
                    : [guest.name];

                  const isSelected = selectedGuestIds.includes(guest.id);

                  return (
                    <tr 
                      key={guest.id} 
                      className={`hover:bg-rose-50/30 transition-colors ${isSelected ? 'bg-pink-50/40' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSelectGuest(guest.id)}
                          className="text-gray-400 hover:text-[#D87093] cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-[#D87093]" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      {/* Name & Type */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-800 text-xs sm:text-sm">{guest.name}</p>
                          {guest.isStrictNominal ? (
                            <span 
                              title="Convite Nominal Fechado: Somente as pessoas cadastradas podem confirmar presença" 
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-pink-100/80 text-[#4A1521] text-[9px] font-bold rounded"
                            >
                              <Lock className="w-2.5 h-2.5 text-[#D87093]" />
                              <span>Nominal</span>
                            </span>
                          ) : (
                            <span 
                              title="Convite com acompanhantes livres" 
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[9px] rounded"
                            >
                              <Unlock className="w-2.5 h-2.5 text-gray-400" />
                              <span>Livre</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-gray-400 mt-0.5">
                          {guest.phone && <span>{guest.phone}</span>}
                          {guest.email && <span>· {guest.email}</span>}
                        </div>
                      </td>

                      {/* Allowed Nominal People */}
                      <td className="py-3.5 px-3 max-w-[220px]">
                        <div className="flex flex-wrap gap-1">
                          {allowedList.map((person, idx) => {
                            const isConfirmed = guest.confirmedMembers?.includes(person);
                            return (
                              <span
                                key={idx}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                  guest.status === 'confirmed'
                                    ? isConfirmed
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                                      : 'bg-gray-100 text-gray-400 line-through'
                                    : 'bg-pink-50/70 text-[#4A1521] border border-pink-100'
                                }`}
                              >
                                <span>{person}</span>
                                {guest.status === 'confirmed' && isConfirmed && (
                                  <UserCheck className="w-2.5 h-2.5 text-emerald-600" />
                                )}
                              </span>
                            );
                          })}
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">
                          Capacidade: {guest.adultsCount} adulto(s){guest.childrenCount > 0 ? ` + ${guest.childrenCount} criança(s)` : ''}
                        </p>
                      </td>

                      {/* DISPATCH / SEND STATUS */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {guest.invitationSentAt ? (
                          <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-xl text-[10px]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <div>
                              <p className="font-semibold">Enviado</p>
                              <p className="text-[9px] text-emerald-600/80">
                                {new Date(guest.invitationSentAt).toLocaleDateString('pt-BR')}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-medium bg-gray-100 text-gray-500">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span>Não enviado</span>
                          </span>
                        )}
                      </td>

                      {/* RSVP STATUS */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {guest.status === 'confirmed' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Confirmado</span>
                          </span>
                        )}
                        {guest.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            <span>Pendente</span>
                          </span>
                        )}
                        {guest.status === 'declined' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            <XCircle className="w-3 h-3" />
                            <span>Recusado</span>
                          </span>
                        )}
                      </td>

                      {/* Table number */}
                      <td className="py-3.5 px-3 text-gray-700">
                        {guest.tableNumber ? (
                          <span className="font-semibold text-xs bg-amber-50 text-[#C5A059] border border-amber-200 px-2 py-0.5 rounded-lg">
                            Mesa {guest.tableNumber}
                          </span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>

                      {/* Actions: Send single, Copy Link, Preview, Edit, Delete */}
                      <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                        
                        {/* DISPARAR CONVITE INDIVIDUAL */}
                        <button
                          onClick={() => handleSingleDispatch(guest)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs transition cursor-pointer border border-emerald-200"
                          title="Disparar convite nominal via WhatsApp para este convidado"
                        >
                          <SendHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{guest.invitationSentAt ? 'Reenviar' : 'Disparar'}</span>
                        </button>

                        {/* COPIAR LINK INDIVIDUAL */}
                        <button
                          onClick={() => handleCopyGuestLink(guest)}
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                            copiedGuestId === guest.id
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                              : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-200'
                          }`}
                          title="Copiar link exclusivo deste convidado para a área de transferência"
                        >
                          {copiedGuestId === guest.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-gray-500" />
                              <span>Link</span>
                            </>
                          )}
                        </button>

                        {/* VISUALIZAR CONVITE DO CONVIDADO (MODO PRÉVIA) */}
                        <button
                          onClick={() => openGuestPreview(guest)}
                          className="inline-flex items-center gap-1 p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#D87093] border border-rose-200 font-semibold text-xs transition cursor-pointer"
                          title="Visualizar exatamente como este convidado verá o convite digital"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* QR CODE INDIVIDUAL BUTTON */}
                        <button
                          onClick={() => {
                            setSelectedGuestForQR(guest);
                            setIsQRCodeOpen(true);
                          }}
                          className="inline-flex items-center gap-1 p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition cursor-pointer"
                          title="Gerar QR Code exclusivo deste convidado"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>

                        {/* EDIT BUTTON (Lápis) */}
                        <button
                          onClick={() => handleOpenEditModal(guest)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pink-50 hover:bg-pink-100 text-[#D87093] font-semibold text-xs transition cursor-pointer"
                          title="Editar dados e pessoas autorizadas deste convidado"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        {/* DELETE BUTTON */}
                        <button
                          onClick={() => deleteGuest(guest.id)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Excluir da lista"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ======================================================== */}
      {/* QR CODE MODAL (GENERAL OR NOMINAL)                       */}
      {/* ======================================================== */}
      <QRCodeModal
        isOpen={isQRCodeOpen}
        onClose={() => {
          setIsQRCodeOpen(false);
          setSelectedGuestForQR(null);
        }}
        guest={selectedGuestForQR}
      />

      {/* ======================================================== */}
      {/* BATCH DISPATCH MODAL                                     */}
      {/* ======================================================== */}
      <BatchDispatchModal
        isOpen={isBatchDispatchOpen}
        onClose={() => {
          setIsBatchDispatchOpen(false);
          setSelectedGuestIds([]);
        }}
        selectedGuestIds={selectedGuestIds}
      />

      {/* ======================================================== */}
      {/* MODAL: CADASTRAR OU EDITAR CONVIDADO                    */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-[#FCE4EC] shadow-2xl p-6 sm:p-8 relative my-8 text-xs">
            
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-[#D87093]">
                {editingGuestId ? <Edit3 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#3A1C24]">
                  {editingGuestId ? 'Editar Convidado & Pessoas Autorizadas' : 'Cadastrar Convidado Nominal'}
                </h3>
                <p className="text-[11px] text-gray-500">
                  Defina exatamente quem pode confirmar presença neste convite.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveGuest} className="space-y-4">
              
              {/* 1. Nome do Convite / Família */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nome do Convite / Família *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => {
                    const val = e.target.value;
                    setFormName(val);
                    if (formAllowedMembers.length <= 1 && (!formAllowedMembers[0] || formAllowedMembers[0] === formName)) {
                      setFormAllowedMembers([val]);
                    }
                  }}
                  placeholder="Ex: Casal Pedro e Mary, Família Santos..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-xs focus:outline-none focus:border-[#D87093]"
                />
              </div>

              {/* 2. Tipo de Convite (Nominal Fechado vs Aberto) */}
              <div className="bg-[#FFF9FA] p-3.5 rounded-2xl border border-pink-100">
                <label className="block font-semibold text-[#4A1521] mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#D87093]" />
                  <span>Modo de Confirmação do Convite</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormIsStrictNominal(true)}
                    className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition cursor-pointer ${
                      formIsStrictNominal
                        ? 'bg-white border-[#D87093] ring-1 ring-[#D87093] shadow-xs'
                        : 'bg-white/60 border-gray-200 text-gray-500'
                    }`}
                  >
                    <Lock className={`w-4 h-4 mt-0.5 ${formIsStrictNominal ? 'text-[#D87093]' : 'text-gray-400'}`} />
                    <div>
                      <p className="font-semibold text-gray-800">🔒 Nominal Fechado</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">Apenas as pessoas cadastradas abaixo podem confirmar. Sem acompanhantes extras.</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormIsStrictNominal(false)}
                    className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition cursor-pointer ${
                      !formIsStrictNominal
                        ? 'bg-white border-[#D87093] ring-1 ring-[#D87093] shadow-xs'
                        : 'bg-white/60 border-gray-200 text-gray-500'
                    }`}
                  >
                    <Unlock className={`w-4 h-4 mt-0.5 ${!formIsStrictNominal ? 'text-[#D87093]' : 'text-gray-400'}`} />
                    <div>
                      <p className="font-semibold text-gray-800">🌐 Aberto com Limite</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">O convidado pode adicionar nomes de acompanhantes até a cota limite.</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* 3. GERENCIADOR DE PESSOAS AUTORIZADAS (Nominal Members) */}
              <div className="bg-white p-4 rounded-2xl border border-pink-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-gray-800 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#D87093]" />
                    <span>Pessoas Autorizadas neste Convite ({formAllowedMembers.filter(m => m.trim().length > 0).length})</span>
                  </label>
                  <span className="text-[10px] text-[#C5A059] font-medium">Ex: Pedro Silva e Mary Santos</span>
                </div>

                {/* Chips of current allowed members */}
                <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 bg-[#FFF9FA] rounded-xl border border-pink-100">
                  {formAllowedMembers.map((member, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-pink-200 text-xs text-gray-800 shadow-2xs"
                    >
                      <span className="font-medium">{member || `Pessoa ${idx + 1}`}</span>
                      {formAllowedMembers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveNominalPerson(idx)}
                          className="text-gray-400 hover:text-rose-600 font-bold p-0.5"
                          title="Remover pessoa"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Input to add another nominal person */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newMemberInput}
                    onChange={e => setNewMemberInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddNominalPerson();
                      }
                    }}
                    placeholder="Adicionar nome completo (Ex: Mary Santos, Lucas Silva...)"
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                  />
                  <button
                    type="button"
                    onClick={handleAddNominalPerson}
                    className="px-4 py-2 bg-[#D87093] text-white rounded-xl font-semibold hover:bg-[#c45a7e] transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar</span>
                  </button>
                </div>
              </div>

              {/* 4. Contatos (WhatsApp & Email) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">WhatsApp / Telefone</label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    placeholder="(11) 98888-8888"
                    className="w-full px-3.5 py-2 rounded-xl border border-pink-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={e => setFormEmail(e.target.value)}
                    placeholder="email@exemplo.com"
                    className="w-full px-3.5 py-2 rounded-xl border border-pink-200"
                  />
                </div>
              </div>

              {/* 5. Status, Mesa & Quantidades */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Status RSVP</label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white"
                  >
                    <option value="pending">Pendente (Aguardando)</option>
                    <option value="confirmed">Confirmado</option>
                    <option value="declined">Recusado (Não comparecerá)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Mesa do Salão</label>
                  <select
                    value={formTableNumber}
                    onChange={e => setFormTableNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white"
                  >
                    <option value="">Sem mesa definida</option>
                    {tables.map(t => (
                      <option key={t.id} value={t.number}>
                        Mesa {t.number} - {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Crianças (0 a 10 anos)</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={formChildren}
                    onChange={e => setFormChildren(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 text-center"
                  />
                </div>
              </div>

              {/* 6. Restrições e Observações */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Restrições Alimentares / Observações da Família
                </label>
                <input
                  type="text"
                  value={formRestrictions}
                  onChange={e => setFormRestrictions(e.target.value)}
                  placeholder="Ex: Vegetariano, intolerância a lactose..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 font-medium transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#C5A059] hover:bg-[#b08e4d] text-white font-semibold rounded-xl transition shadow-md cursor-pointer"
                >
                  {editingGuestId ? 'Salvar Alterações do Convidado' : 'Cadastrar Convidado'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
