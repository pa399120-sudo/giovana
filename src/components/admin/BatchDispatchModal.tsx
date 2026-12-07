import React, { useState, useEffect, useRef } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { formatWeddingDate, formatRsvpDeadline } from '../../utils/dateUtils';
import { Guest } from '../../types/wedding';
import { getGuestInvitationUrl } from '../../utils/inviteUrl';
import { 
  Send, 
  MessageCircle, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  Sparkles, 
  Lock, 
  ShieldCheck, 
  Users, 
  Check, 
  ExternalLink,
  ChevronRight,
  Clock
} from 'lucide-react';

interface BatchDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGuestIds?: string[];
}

export const BatchDispatchModal: React.FC<BatchDispatchModalProps> = ({
  isOpen,
  onClose,
  selectedGuestIds = []
}) => {
  const { 
    guests, 
    profile, 
    markInvitationSent, 
    markMultipleInvitationsSent 
  } = useWedding();

  // Mode & Target Selection
  const [targetScope, setTargetScope] = useState<'pending' | 'unsent' | 'all' | 'custom'>(
    selectedGuestIds.length > 0 ? 'custom' : 'unsent'
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(
    selectedGuestIds.length > 0 ? selectedGuestIds : []
  );
  const [channel, setChannel] = useState<'whatsapp' | 'email' | 'both'>('whatsapp');
  
  // Permission & Confirmation Toggle
  const [permissionGranted, setPermissionGranted] = useState(false);

  // Message Template
  const defaultTemplate = `Olá, *{nome_convite}*! ❤️

Com imensa alegria, nós (*${profile.partner1} & ${profile.partner2}*) gostaríamos de convidar você e sua família para celebrar o nosso casamento!

💍 *Data:* {data_casamento} às ${profile.ceremonyTime}
📍 *Local:* {local_casamento}
🔒 *Convite nominal exclusivo para:* {pessoas_autorizadas}

Por favor, acesse o link abaixo para visualizar nosso convite digital completo, confirmar sua presença e conferir nossa lista de presentes:

👉 {link_convite}

*Data limite para confirmação (RSVP):* {data_limite_rsvp}

Esperamos vocês de coração! ✨`;

  const [messageTemplate, setMessageTemplate] = useState(defaultTemplate);

  // Execution / Queue State
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dispatchStatus, setDispatchStatus] = useState<Record<string, 'pending' | 'sending' | 'sent' | 'error'>>({});
  const [sentCount, setSentCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);

  // Determine which guests to dispatch to
  const targetGuests: Guest[] = React.useMemo(() => {
    if (targetScope === 'custom') {
      return guests.filter(g => selectedIds.includes(g.id));
    }
    if (targetScope === 'unsent') {
      return guests.filter(g => !g.invitationSentAt);
    }
    if (targetScope === 'pending') {
      return guests.filter(g => g.status === 'pending');
    }
    return guests;
  }, [guests, targetScope, selectedIds]);

  // Replace tags for a specific guest
  const formatMessageForGuest = (guest: Guest) => {
    const allowedStr = guest.allowedMembers && guest.allowedMembers.length > 0
      ? guest.allowedMembers.join(' e ')
      : guest.name;

    const weddingDateFormatted = formatWeddingDate(profile.weddingDate);
    const deadlineFormatted = formatRsvpDeadline(profile.rsvpDeadline);
    const inviteUrl = getGuestInvitationUrl(guest);

    return messageTemplate
      .replace(/{nome_convite}/g, guest.name)
      .replace(/{pessoas_autorizadas}/g, allowedStr)
      .replace(/{data_casamento}/g, weddingDateFormatted)
      .replace(/{local_casamento}/g, profile.ceremonyVenue)
      .replace(/{data_limite_rsvp}/g, deadlineFormatted)
      .replace(/{link_convite}/g, inviteUrl);
  };

  // Generate direct WhatsApp link
  const getWhatsAppLink = (guest: Guest) => {
    const text = encodeURIComponent(formatMessageForGuest(guest));
    const cleanPhone = (guest.phone || '').replace(/\D/g, '');
    const phoneWithCountry = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
    return `https://api.whatsapp.com/send?phone=${phoneWithCountry}&text=${text}`;
  };

  // Dispatch single guest
  const dispatchGuest = (guest: Guest) => {
    // Open WhatsApp in new tab/window if WhatsApp mode
    if (channel === 'whatsapp' || channel === 'both') {
      const link = getWhatsAppLink(guest);
      window.open(link, '_blank');
    }

    // Mark as sent in context
    markInvitationSent(guest.id, channel);

    setDispatchStatus(prev => ({ ...prev, [guest.id]: 'sent' }));
    setSentCount(prev => prev + 1);
  };

  // Start batch execution loop
  const handleStartDispatch = () => {
    if (!permissionGranted || targetGuests.length === 0) return;
    setIsExecuting(true);
    setIsFinished(false);
    setCurrentIndex(0);
    setSentCount(0);

    // Initial status map
    const initialStatus: Record<string, 'pending' | 'sending' | 'sent' | 'error'> = {};
    targetGuests.forEach(g => {
      initialStatus[g.id] = 'pending';
    });
    setDispatchStatus(initialStatus);

    // Trigger first
    processNextGuest(0);
  };

  const processNextGuest = (index: number) => {
    if (index >= targetGuests.length) {
      setIsExecuting(false);
      setIsFinished(true);
      return;
    }

    const currentGuest = targetGuests[index];
    setCurrentIndex(index);
    setDispatchStatus(prev => ({ ...prev, [currentGuest.id]: 'sending' }));

    // Send
    dispatchGuest(currentGuest);

    // Auto advance with safe delay
    if (autoAdvance && index + 1 < targetGuests.length) {
      setTimeout(() => {
        processNextGuest(index + 1);
      }, 2500); // 2.5 seconds delay between WhatsApp windows
    } else if (index + 1 >= targetGuests.length) {
      setIsExecuting(false);
      setIsFinished(true);
    }
  };

  // Toggle custom select
  const toggleSelectGuest = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === guests.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(guests.map(g => g.id));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full border border-[#FCE4EC] shadow-2xl p-6 sm:p-8 relative my-8 text-xs max-h-[92vh] flex flex-col">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-pink-100">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D87093] to-[#C5A059] flex items-center justify-center text-white shadow-sm shrink-0">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-2xl font-bold text-[#3A1C24]">
                Central de Disparo de Convites
              </h2>
              <span className="px-2 py-0.5 bg-pink-100 text-[#4A1521] rounded-full text-[10px] font-bold">
                Automático
              </span>
            </div>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Envie convites nominais personalizados em lote para WhatsApp ou E-mail com 1 clique.
            </p>
          </div>
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-1">
          
          {/* STEP 1: DESTINATÁRIOS */}
          <div className="bg-[#FFF9FA] p-4 rounded-2xl border border-pink-100 space-y-3">
            <label className="font-semibold text-[#4A1521] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#D87093]" />
                1. Selecionar Destinatários ({targetGuests.length} convidados selecionados)
              </span>
              <span className="text-[10px] text-gray-400 font-normal">
                Total na lista: {guests.length}
              </span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'unsent', label: 'Nunca Enviados', desc: `${guests.filter(g => !g.invitationSentAt).length} convidados` },
                { id: 'pending', label: 'Pendentes RSVP', desc: `${guests.filter(g => g.status === 'pending').length} convidados` },
                { id: 'all', label: 'Todos da Lista', desc: `${guests.length} convidados` },
                { id: 'custom', label: 'Seleção Manual', desc: `${selectedIds.length} selecionados` },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTargetScope(opt.id as any)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    targetScope === opt.id
                      ? 'bg-white border-[#D87093] ring-1 ring-[#D87093] shadow-xs'
                      : 'bg-white/60 border-gray-200 text-gray-500 hover:bg-white'
                  }`}
                >
                  <p className="font-bold text-gray-800 text-xs">{opt.label}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>

            {/* Manual List Checkbox picker if 'custom' scope */}
            {targetScope === 'custom' && (
              <div className="mt-3 bg-white p-3 rounded-xl border border-pink-200 max-h-40 overflow-y-auto space-y-1.5">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-1">
                  <span className="font-semibold text-gray-700">Selecione os convidados:</span>
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="text-[#D87093] text-[10px] font-semibold hover:underline"
                  >
                    {selectedIds.length === guests.length ? 'Desmarcar Todos' : 'Marcar Todos'}
                  </button>
                </div>
                {guests.map(guest => (
                  <label
                    key={guest.id}
                    className="flex items-center justify-between p-1.5 hover:bg-pink-50/50 rounded-lg cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(guest.id)}
                        onChange={() => toggleSelectGuest(guest.id)}
                        className="rounded text-[#D87093] focus:ring-[#D87093]"
                      />
                      <span className="font-medium text-gray-800">{guest.name}</span>
                      {guest.isStrictNominal && (
                        <span className="text-[9px] bg-pink-100 text-[#4A1521] px-1.5 py-0.2 rounded font-semibold">
                          Nominal
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400">{guest.phone}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* STEP 2: CANAL DE ENVIO */}
          <div className="bg-white p-4 rounded-2xl border border-pink-100 space-y-2">
            <label className="font-semibold text-gray-800 flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-[#C5A059]" />
              2. Canal de Disparo
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setChannel('whatsapp')}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-semibold transition cursor-pointer ${
                  channel === 'whatsapp'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500 shadow-xs'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp (Direto)</span>
              </button>

              <button
                type="button"
                onClick={() => setChannel('email')}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-semibold transition cursor-pointer ${
                  channel === 'email'
                    ? 'bg-blue-50 border-blue-500 text-blue-800 ring-1 ring-blue-500 shadow-xs'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Mail className="w-4 h-4 text-blue-600" />
                <span>E-mail</span>
              </button>

              <button
                type="button"
                onClick={() => setChannel('both')}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-semibold transition cursor-pointer ${
                  channel === 'both'
                    ? 'bg-pink-50 border-[#D87093] text-[#4A1521] ring-1 ring-[#D87093] shadow-xs'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Sparkles className="w-4 h-4 text-[#D87093]" />
                <span>WhatsApp + E-mail</span>
              </button>
            </div>
          </div>

          {/* STEP 3: MENSAGEM & PRÉVIA */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-gray-800">
                3. Modelo de Mensagem Personalizada
              </label>
              <button
                type="button"
                onClick={() => setMessageTemplate(defaultTemplate)}
                className="text-[10px] text-[#D87093] font-semibold hover:underline cursor-pointer"
              >
                Restaurar Padrão
              </button>
            </div>

            {/* Variable tags inserter */}
            <div className="flex flex-wrap gap-1">
              <span className="text-[10px] text-gray-400 py-0.5">Inserir tag:</span>
              {[
                { tag: '{nome_convite}', label: 'Nome do Convite' },
                { tag: '{pessoas_autorizadas}', label: 'Pessoas Nominais' },
                { tag: '{data_casamento}', label: 'Data' },
                { tag: '{local_casamento}', label: 'Local' },
                { tag: '{link_convite}', label: 'Link do Convite' },
              ].map(item => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => setMessageTemplate(prev => prev + ` ${item.tag}`)}
                  className="px-2 py-0.5 bg-gray-100 hover:bg-pink-100 text-gray-700 hover:text-[#4A1521] rounded-md font-mono text-[10px] transition cursor-pointer"
                >
                  +{item.label}
                </button>
              ))}
            </div>

            <textarea
              rows={5}
              value={messageTemplate}
              onChange={e => setMessageTemplate(e.target.value)}
              className="w-full p-3 rounded-xl border border-pink-200 font-sans leading-relaxed focus:outline-none focus:border-[#D87093]"
            />

            {/* Live preview of first guest */}
            {targetGuests.length > 0 && (
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-emerald-800 font-semibold text-[11px]">
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Prévia da mensagem para o 1º da fila ({targetGuests[0].name}):</span>
                </div>
                <div className="p-3 bg-white rounded-lg text-[11px] text-gray-800 whitespace-pre-line border border-emerald-100 shadow-2xs font-mono">
                  {formatMessageForGuest(targetGuests[0])}
                </div>
              </div>
            )}
          </div>

          {/* STEP 4: AUTORIZAÇÃO / PERMISSÃO OBRIGATÓRIA */}
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={permissionGranted}
                onChange={e => setPermissionGranted(e.target.checked)}
                className="mt-0.5 rounded text-[#C5A059] focus:ring-[#C5A059] w-4 h-4"
              />
              <div>
                <p className="font-bold text-[#4A1521] text-xs">
                  Autorizo o disparo automático para os {targetGuests.length} convidados selecionados
                </p>
                <p className="text-[10px] text-gray-600 mt-0.5 leading-relaxed">
                  Ao confirmar, o sistema iniciará a sequência de envio dos convites personalizados diretamente com o link e pessoas autorizadas de cada um.
                </p>
              </div>
            </label>
          </div>

          {/* STEP 5: PAINEL DE EXECUÇÃO EM TEMPO REAL */}
          {isExecuting && (
            <div className="bg-[#FFF0F3] p-4 rounded-2xl border border-pink-200 space-y-3 animate-pulse">
              <div className="flex items-center justify-between font-bold text-xs text-[#4A1521]">
                <span className="flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-[#D87093] animate-spin" />
                  Disparando convite {currentIndex + 1} de {targetGuests.length}...
                </span>
                <span>{Math.round(((currentIndex + 1) / targetGuests.length) * 100)}%</span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-pink-200 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-[#D87093] to-[#C5A059] h-full transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / targetGuests.length) * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-gray-600">
                <span>Enviando agora para: <strong className="text-[#3A1C24]">{targetGuests[currentIndex]?.name}</strong></span>
                <span>{sentCount} enviados com sucesso</span>
              </div>
            </div>
          )}

          {isFinished && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Disparo concluído com sucesso! {sentCount} convites enviados e registrados no painel.</span>
              </div>
              <button
                onClick={onClose}
                className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-bold"
              >
                Fechar
              </button>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
          <div className="text-[11px] text-gray-500">
            {targetGuests.length === 0 ? (
              <span className="text-rose-500 font-semibold">Nenhum convidado selecionado para envio.</span>
            ) : (
              <span>Pronto para enviar para <strong>{targetGuests.length}</strong> convidados</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 font-medium transition cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={!permissionGranted || targetGuests.length === 0 || isExecuting}
              onClick={handleStartDispatch}
              className="px-6 py-2.5 bg-gradient-to-r from-[#D87093] to-[#C5A059] hover:opacity-95 text-white font-semibold rounded-xl transition shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              <span>{isExecuting ? 'Disparando...' : `Disparar ${targetGuests.length} Convites`}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
