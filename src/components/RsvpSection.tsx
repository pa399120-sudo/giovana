import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Search, UserCheck, Users } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { Guest, GuestStatus } from '../types/wedding';
import { BotanicalDivider, CallaLilyCorner } from './BotanicalOrnament';

interface RsvpSectionProps {
  onCompletedRsvp?: (status: GuestStatus, guestName: string) => void;
}

export const RsvpSection: React.FC<RsvpSectionProps> = ({ onCompletedRsvp }) => {
  const { guests, profile, upsertGuest } = useWedding();
  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [status, setStatus] = useState<GuestStatus>('confirmed');
  const [confirmedMembers, setConfirmedMembers] = useState<string[]>([]);
  const [adultsCount, setAdultsCount] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);
  const [dietaryRestrictions, setDietaryRestrictions] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [manualName, setManualName] = useState('');
  const [isManualMode, setIsManualMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const normalizeText = (value: string) =>
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const matchingGuests = useMemo(() => {
    const q = normalizeText(searchQuery);
    if (!q) return [];
    const filtered = guests.filter((g) => {
      const repMatch = normalizeText(g.name).includes(q);
      const codeMatch = normalizeText(g.invitationCode || '').includes(q);
      const notesMatch = normalizeText(g.notes || '').includes(q);
      const memberMatch = (g.allowedMembers || []).some((m) => normalizeText(m).includes(q));
      return repMatch || codeMatch || notesMatch || memberMatch;
    });

    return filtered.sort((a, b) => {
      const aRep = normalizeText(a.name).startsWith(q) ? 0 : 1;
      const bRep = normalizeText(b.name).startsWith(q) ? 0 : 1;
      if (aRep !== bRep) return aRep - bRep;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
  }, [guests, searchQuery]);

  const handleSelectGuest = (guest: Guest) => {
    setSelectedGuest(guest);
    setIsManualMode(false);
    setStatus(guest.status === 'declined' ? 'declined' : 'confirmed');
    const members = guest.allowedMembers?.length ? guest.allowedMembers : [guest.name];
    setConfirmedMembers(
      guest.confirmedMembers?.length ? guest.confirmedMembers : members
    );
    setAdultsCount(guest.adultsCount || 1);
    setChildrenCount(guest.childrenCount || 0);
    setDietaryRestrictions(guest.dietaryRestrictions || '');
    setSongRequest(guest.songRequest || '');
    setEmail(guest.email || '');
    setPhone(guest.phone || '');
    setFeedback(null);
  };

  const toggleMember = (member: string) => {
    setConfirmedMembers((prev) =>
      prev.includes(member) ? prev.filter((m) => m !== member) : [...prev, member]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      if (selectedGuest) {
        const finalAdults =
          status === 'declined'
            ? 0
            : selectedGuest.allowedMembers?.length
            ? Math.max(1, confirmedMembers.length)
            : adultsCount;

        await upsertGuest({
          ...selectedGuest,
          status,
          email: email.trim(),
          phone: phone.trim(),
          adultsCount: finalAdults,
          childrenCount: status === 'declined' ? 0 : childrenCount,
          confirmedMembers: status === 'declined' ? [] : confirmedMembers,
          dietaryRestrictions: dietaryRestrictions.trim(),
          songRequest: songRequest.trim(),
          confirmedAt: new Date().toISOString(),
        });

        setFeedback({
          type: 'success',
          text:
            status === 'confirmed'
              ? `Presença confirmada com alegria para ${selectedGuest.name}! Direcionando para a Lista de Presentes...`
              : `Resposta registrada. Sentiremos sua falta, ${selectedGuest.name}. Direcionando para a Lista de Presentes...`,
        });

        if (onCompletedRsvp) {
          if (redirectTimerRef.current) window.clearTimeout(redirectTimerRef.current);
          const guestLabel = selectedGuest.name;
          const submittedStatus = status;
          redirectTimerRef.current = window.setTimeout(() => {
            onCompletedRsvp(submittedStatus, guestLabel);
          }, 1200);
        }
      } else if (isManualMode && manualName.trim().length >= 2) {
        const submittedName = manualName.trim();
        const submittedStatus = status;
        const cleanId = `guest_${Date.now()}`;
        await upsertGuest({
          id: cleanId,
          name: submittedName,
          email: email.trim(),
          phone: phone.trim(),
          status: submittedStatus,
          adultsCount: submittedStatus === 'declined' ? 0 : Math.max(1, adultsCount),
          childrenCount: submittedStatus === 'declined' ? 0 : childrenCount,
          maxGuests: Math.max(1, adultsCount + childrenCount),
          allowedMembers: [submittedName],
          confirmedMembers: submittedStatus === 'declined' ? [] : [submittedName],
          isStrictNominal: false,
          dietaryRestrictions: dietaryRestrictions.trim(),
          songRequest: songRequest.trim(),
          confirmedAt: new Date().toISOString(),
        });
        setFeedback({
          type: 'success',
          text:
            submittedStatus === 'confirmed'
              ? `Presença confirmada para ${submittedName}! Direcionando para a Lista de Presentes...`
              : 'Resposta registrada com carinho. Direcionando para a Lista de Presentes...',
        });
        setManualName('');

        if (onCompletedRsvp) {
          if (redirectTimerRef.current) window.clearTimeout(redirectTimerRef.current);
          redirectTimerRef.current = window.setTimeout(() => {
            onCompletedRsvp(submittedStatus, submittedName);
          }, 1200);
        }
      } else {
        setFeedback({
          type: 'error',
          text: 'Busque seu convite pelo nome ou código, ou preencha seu nome completo.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Não foi possível salvar agora. Tente novamente em instantes.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const deadlineFormatted = useMemo(() => {
    if (!profile.rsvpDeadline) return '01 de Abril de 2027';
    const [y, m, d] = profile.rsvpDeadline.split('-');
    if (!y || !m || !d) return profile.rsvpDeadline;
    return `${d}/${m}/${y}`;
  }, [profile.rsvpDeadline]);

  return (
    <section id="rsvp" className="relative overflow-hidden py-20 px-4 sm:px-6 scroll-mt-20">
      <div className="relative z-10 max-w-3xl mx-auto">
        <div className="text-center mb-8 space-y-3 bg-[#FAF7F2]/88 backdrop-blur-sm border border-[#E6DFD3]/90 rounded-3xl px-6 sm:px-10 py-6 shadow-xs">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8B6E4E]">
            Confirmação de Presença · Até {deadlineFormatted}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2E1E16]">
            Confirme sua Presença
          </h2>
          <BotanicalDivider />
          <p className="text-sm sm:text-base text-[#5B4636] max-w-xl mx-auto">
            Digite seu nome ou o código do seu convite nominal para confirmar quem irá celebrar este dia conosco.
          </p>
        </div>

        <div className="relative overflow-hidden bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-3xl p-6 sm:p-8 shadow-sm">
          <CallaLilyCorner className="w-36 sm:w-44 absolute -bottom-10 -right-8 -rotate-[18deg] scale-x-[-1] opacity-35 sm:opacity-55" />
          {/* Busca por convite */}
          <div className="relative z-10 mb-6">
            <label htmlFor="rsvp-search" className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-2">
              Buscar Convite Nominal
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#8B6E4E] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="rsvp-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Ex: Max Vinicius, Lorena, Welerson ou código FAM-01"
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] pl-11 pr-4 py-3 text-sm text-[#2E1E16] placeholder:text-[#9A8B7A] focus:outline-none focus:border-[#8B6E4E]"
              />
            </div>

            {searchQuery.trim().length > 0 && (
              <div className="mt-3 space-y-2">
                {matchingGuests.length > 0 ? (
                  <>
                    {matchingGuests.slice(0, 12).map((guest) => {
                      const members = guest.allowedMembers?.length
                        ? guest.allowedMembers
                        : [guest.name];
                      return (
                        <button
                          key={guest.id}
                          type="button"
                          onClick={() => handleSelectGuest(guest)}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                            selectedGuest?.id === guest.id
                              ? 'border-[#8B6E4E] bg-[#FAF7F2]'
                              : 'border-[#E6DFD3] hover:bg-[#FAF7F2]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-sm text-[#2E1E16]">
                              {guest.invitationCode ? `${guest.invitationCode} · ` : ''}
                              {guest.name}{' '}
                              <span className="text-[11px] font-normal text-[#8B6E4E]">
                                (Representante)
                              </span>
                            </p>
                            <p className="text-xs text-[#7B6958] truncate">
                              {members.length > 1
                                ? `Integrantes (${guest.maxGuests}): ${members.join(', ')}`
                                : `Convite individual · ${guest.maxGuests} pessoa`}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-[#8B6E4E] whitespace-nowrap shrink-0">
                            {guest.status === 'confirmed'
                              ? 'Confirmado'
                              : guest.status === 'declined'
                              ? 'Não irá'
                              : 'Selecionar'}
                          </span>
                        </button>
                      );
                    })}
                    {matchingGuests.length > 12 && (
                      <p className="text-[11px] text-[#8B6E4E] text-center pt-1">
                        Mostrando 12 de {matchingGuests.length} famílias encontradas — digite mais letras para refinar.
                      </p>
                    )}
                  </>
                ) : (
                  <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E6DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[#5B4636]">
                      Não encontrou seu nome na lista acima? Você pode preencher seus dados manualmente.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGuest(null);
                        setIsManualMode(true);
                        setManualName(searchQuery.trim());
                      }}
                      className="text-xs font-medium text-[#2E1E16] underline underline-offset-4 whitespace-nowrap cursor-pointer"
                    >
                      Preencher manualmente
                    </button>
                  </div>
                )}
              </div>
            )}

            {!selectedGuest && !isManualMode && searchQuery.trim().length === 0 && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsManualMode(true)}
                  className="text-xs text-[#8B6E4E] hover:text-[#2E1E16] underline underline-offset-4 cursor-pointer"
                >
                  Ou confirmar presença sem código de convite
                </button>
              </div>
            )}
          </div>

          {(selectedGuest || isManualMode) && (
            <form onSubmit={handleSubmit} className="relative z-10 space-y-5 pt-5 border-t border-[#ECE5D9]">
              {selectedGuest ? (
                <div className="flex items-center justify-between gap-3 bg-[#FAF7F2] px-4 py-3 rounded-xl border border-[#E6DFD3]">
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-5 h-5 text-[#8B6E4E]" />
                    <div>
                      <p className="font-medium text-sm text-[#2E1E16]">
                        {selectedGuest.invitationCode ? `${selectedGuest.invitationCode} · ` : ''}
                        {selectedGuest.name}
                      </p>
                      <p className="text-xs text-[#7B6958]">
                        Representante da família · {selectedGuest.maxGuests} pessoa(s) no convite
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedGuest(null)}
                    className="text-xs text-[#7B6958] hover:text-[#2E1E16] cursor-pointer"
                  >
                    Trocar
                  </button>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-2">
                    Seu Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="Nome e sobrenome"
                    className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#2E1E16] focus:outline-none focus:border-[#8B6E4E]"
                  />
                </div>
              )}

              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-2">
                  Você poderá comparecer?
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setStatus('confirmed')}
                    className={`py-2.5 px-4 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                      status === 'confirmed'
                        ? 'bg-[#2E1E16] text-[#FAF7F2] border-[#2E1E16]'
                        : 'bg-[#FAF7F2] text-[#5B4636] border-[#D8CFC0]'
                    }`}
                  >
                    Sim, estarei lá
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('declined')}
                    className={`py-2.5 px-4 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                      status === 'declined'
                        ? 'bg-[#5B4636] text-[#FAF7F2] border-[#5B4636]'
                        : 'bg-[#FAF7F2] text-[#5B4636] border-[#D8CFC0]'
                    }`}
                  >
                    Não poderei ir
                  </button>
                </div>
              </div>

              {status === 'confirmed' && (
                <>
                  {selectedGuest?.allowedMembers && selectedGuest.allowedMembers.length > 0 ? (
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-2">
                        Selecione os nomes confirmados neste convite
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {selectedGuest.allowedMembers.map((member) => {
                          const checked = confirmedMembers.includes(member);
                          return (
                            <button
                              key={member}
                              type="button"
                              onClick={() => toggleMember(member)}
                              className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer ${
                                checked
                                  ? 'border-[#8B6E4E] bg-[#FAF7F2] text-[#2E1E16]'
                                  : 'border-[#E6DFD3] bg-white text-[#7B6958]'
                              }`}
                            >
                              <span>
                                {member}
                                {selectedGuest.allowedMembers &&
                                selectedGuest.allowedMembers.length > 1 &&
                                member === selectedGuest.name ? (
                                  <span className="text-[11px] text-[#8B6E4E] ml-1.5">
                                    (Representante)
                                  </span>
                                ) : null}
                              </span>
                              {checked && <Check className="w-4 h-4 text-[#8B6E4E]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-2">
                          Adultos
                        </label>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#8B6E4E]" />
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={adultsCount}
                            onChange={(e) => setAdultsCount(Math.max(1, Number(e.target.value)))}
                            className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-2">
                          Crianças
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={10}
                          value={childrenCount}
                          onChange={(e) => setChildrenCount(Math.max(0, Number(e.target.value)))}
                          className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-1.5">
                        WhatsApp para avisos
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(31) 99999-9999"
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-1.5">
                        Restrição alimentar (opcional)
                      </label>
                      <input
                        type="text"
                        value={dietaryRestrictions}
                        onChange={(e) => setDietaryRestrictions(e.target.value)}
                        placeholder="Ex: vegetariano, sem lactose"
                        className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-1.5">
                      Sugestão de música para a pista (opcional)
                    </label>
                    <input
                      type="text"
                      value={songRequest}
                      onChange={(e) => setSongRequest(e.target.value)}
                      placeholder="Qual música não pode faltar?"
                      className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </>
              )}

              {feedback && (
                <div
                  className={`p-4 rounded-xl text-sm flex items-center gap-2.5 ${
                    feedback.type === 'success'
                      ? 'bg-[#EEF4EB] text-[#2F5233] border border-[#C6DEC0]'
                      : 'bg-[#FBEFEF] text-[#7D2D2D] border border-[#EAC6C6]'
                  }`}
                >
                  {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#2E1E16] text-[#FAF7F2] py-3 px-6 text-sm font-medium hover:bg-[#463126] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Salvando confirmação...' : 'Enviar Confirmação'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
