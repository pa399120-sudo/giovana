import React, { useState, useEffect } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { romanticAudio } from '../../utils/audioPlayer';
import { formatRsvpDeadline } from '../../utils/dateUtils';
import { Guest } from '../../types/wedding';
import { 
  CheckCircle2, 
  XCircle, 
  Users, 
  Sparkles, 
  Heart, 
  Music, 
  Utensils, 
  Send,
  UserCheck,
  Lock,
  Search,
  Check,
  X,
  Info
} from 'lucide-react';

export const RSVPSection: React.FC = () => {
  const { guests, submitRSVP, activeGuest, profile } = useWedding();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(activeGuest || null);
  const [isCustomMode, setIsCustomMode] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    attending: true,
    confirmedMembers: [] as string[],
    adultsCount: 1,
    childrenCount: 0,
    companionNames: [] as string[],
    dietaryRestrictions: '',
    songRequest: '',
    notes: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Filter matching guests for auto-complete
  const matchingGuests = searchQuery.trim().length >= 2
    ? guests.filter(g => {
        const query = searchQuery.toLowerCase();
        const matchesName = g.name.toLowerCase().includes(query);
        const matchesPhone = g.phone && g.phone.includes(searchQuery);
        const matchesMembers = g.allowedMembers?.some(m => m.toLowerCase().includes(query));
        return matchesName || matchesPhone || matchesMembers;
      }).slice(0, 5)
    : [];

  // Auto-detect invitation from activeGuest or URL query params
  useEffect(() => {
    if (activeGuest) {
      handleSelectInvitation(activeGuest);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const guestParam = params.get('convidado') || params.get('convite') || params.get('guest');
    if (guestParam && guests.length > 0) {
      const clean = decodeURIComponent(guestParam).trim().toLowerCase();
      const found = guests.find(g => 
        g.id.toLowerCase() === clean || 
        (g.invitationCode && g.invitationCode.toLowerCase() === clean) ||
        g.name.toLowerCase() === clean
      );
      if (found) {
        handleSelectInvitation(found);
      }
    }
  }, [activeGuest, guests]);
  // When a guest selects an invitation from the search
  const handleSelectInvitation = (guest: Guest) => {
    setSelectedGuest(guest);
    setIsCustomMode(false);
    
    const allowed = guest.allowedMembers && guest.allowedMembers.length > 0
      ? guest.allowedMembers
      : [guest.name];

    setFormData({
      name: guest.name,
      email: guest.email || '',
      phone: guest.phone || '',
      attending: true,
      confirmedMembers: [...allowed], // default all confirmed
      adultsCount: allowed.length,
      childrenCount: guest.childrenCount || 0,
      companionNames: guest.companionNames || [],
      dietaryRestrictions: guest.dietaryRestrictions || '',
      songRequest: guest.songRequest || '',
      notes: '',
    });
  };

  // Toggle individual member confirmation in strict nominal mode
  const handleToggleMember = (member: string) => {
    let updated = [...formData.confirmedMembers];
    if (updated.includes(member)) {
      updated = updated.filter(m => m !== member);
    } else {
      updated.push(member);
    }

    setFormData(prev => ({
      ...prev,
      confirmedMembers: updated,
      adultsCount: Math.max(1, updated.length),
      attending: updated.length > 0,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const isAttending = formData.attending && (
      !selectedGuest?.isStrictNominal || formData.confirmedMembers.length > 0
    );

    setTimeout(() => {
      submitRSVP({
        guestId: selectedGuest?.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        attending: isAttending,
        adultsCount: isAttending ? (selectedGuest?.isStrictNominal ? formData.confirmedMembers.length : formData.adultsCount) : 0,
        childrenCount: isAttending ? formData.childrenCount : 0,
        companionNames: formData.companionNames.filter(n => n.trim().length > 0),
        allowedMembers: selectedGuest?.allowedMembers,
        confirmedMembers: isAttending ? formData.confirmedMembers : [],
        isStrictNominal: selectedGuest?.isStrictNominal ?? false,
        dietaryRestrictions: formData.dietaryRestrictions,
        songRequest: formData.songRequest,
        notes: formData.notes,
      });

      romanticAudio.playCelebrationChime();
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  const handleReset = () => {
    setSubmitted(false);
    setSelectedGuest(null);
    setIsCustomMode(false);
    setSearchQuery('');
    setFormData({
      name: '',
      email: '',
      phone: '',
      attending: true,
      confirmedMembers: [],
      adultsCount: 1,
      childrenCount: 0,
      companionNames: [],
      dietaryRestrictions: '',
      songRequest: '',
      notes: '',
    });
  };

  return (
    <section id="rsvp" className="py-20 px-4 sm:px-6 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="text-center max-w-xl mx-auto mb-12">
        <div className="flex items-center justify-center gap-2 mb-2 text-[#8C6D3F]">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Confirmação de Presença</span>
          <Sparkles className="w-4 h-4" />
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2E1E16]">
          RSVP do Casamento
        </h2>
        <div className="w-16 h-0.5 bg-[#8C6D3F] mx-auto my-4" />
        <p className="text-xs sm:text-sm text-[#5C4435] font-light">
          Localize seu convite nominal ou confirme sua presença até <span className="font-semibold text-[#2E1E16]">{formatRsvpDeadline(profile.rsvpDeadline)}</span>.
        </p>
      </div>

      {submitted ? (
        <div className="bg-[#FAF7F2] border border-[#DFD3C3] rounded-3xl p-8 sm:p-12 text-center shadow-lg space-y-4">
          <div className="w-16 h-16 bg-[#F4EFE6] border border-[#CBB89D] text-[#8C6D3F] rounded-full flex items-center justify-center mx-auto shadow-xs">
            <Heart className="w-8 h-8 fill-[#8C6D3F]" />
          </div>
          <h3 className="font-serif text-3xl font-bold text-[#2E1E16]">
            {formData.attending ? 'Presença Confirmada com Sucesso!' : 'Obrigado por nos avisar!'}
          </h3>
          <p className="text-sm text-[#5C4435] max-w-md mx-auto">
            {formData.attending
              ? selectedGuest?.isStrictNominal && formData.confirmedMembers.length > 0
                ? `Confirmamos a presença de: ${formData.confirmedMembers.join(', ')}! Estamos muito felizes em celebrar esse dia juntos!`
                : `Estamos extremamente felizes por você estar presente em nosso grande dia, ${formData.name}! Nos vemos no altar!`
              : `Sentiremos muito sua falta, ${formData.name}! Agradecemos de coração pelo carinho.`}
          </p>
          <div className="pt-4">
            <button
              onClick={handleReset}
              className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[#2E1E16] hover:bg-[#3D281D] text-[#FAF7F2] transition cursor-pointer"
            >
              Consultar ou Enviar Outra Confirmação
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#FFFDF9] rounded-3xl border border-[#DFD3C3] p-6 sm:p-10 shadow-lg space-y-8">
          
          {/* ======================================================== */}
          {/* STEP 1: LOCALIZE SEU CONVITE NOMINAL                     */}
          {/* ======================================================== */}
          {!selectedGuest && !isCustomMode && (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2E1E16]">
                  Digite seu nome ou da sua família para localizar seu convite
                </label>
                <p className="text-[11px] text-[#6B5446]">
                  Exemplo: digite <span className="font-semibold text-[#8C6D3F]">Pedro</span>, <span className="font-semibold text-[#8C6D3F]">Mary</span>, ou <span className="font-semibold text-[#8C6D3F]">Carolina</span>
                </p>
              </div>

              <div className="relative max-w-md mx-auto">
                <Search className="w-4 h-4 text-[#8C6D3F] absolute left-4 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Digite seu nome ou telefone..."
                  className="w-full pl-11 pr-4 py-3 text-xs sm:text-sm rounded-2xl border border-[#DFD3C3] bg-[#FAF7F2] focus:outline-none focus:border-[#8C6D3F] focus:bg-white shadow-2xs"
                />
              </div>

              {/* Suggestions dropdown */}
              {matchingGuests.length > 0 && (
                <div className="max-w-md mx-auto bg-white border border-pink-200 rounded-2xl shadow-lg overflow-hidden divide-y divide-gray-100">
                  <div className="p-2.5 bg-[#FFF0F3] text-[10px] font-bold uppercase tracking-wider text-[#D87093] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Convites encontrados na lista dos noivos:</span>
                  </div>
                  {matchingGuests.map(g => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handleSelectInvitation(g)}
                      className="w-full p-3 text-left hover:bg-rose-50/50 flex items-center justify-between transition group cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-serif font-bold text-sm text-[#3A1C24] group-hover:text-[#D87093]">
                            {g.name}
                          </p>
                          {g.isStrictNominal && (
                            <span className="text-[9px] bg-pink-100 text-[#4A1521] px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5">
                              <Lock className="w-2.5 h-2.5 text-[#D87093]" />
                              <span>Nominal</span>
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Pessoas autorizadas: {g.allowedMembers?.join(', ') || g.name}
                        </p>
                      </div>

                      <span className="text-xs font-semibold text-[#C5A059] group-hover:translate-x-1 transition-transform">
                        Abrir Convite →
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchQuery.trim().length >= 2 && matchingGuests.length === 0 && (
                <div className="text-center py-4 text-xs text-gray-500 space-y-2">
                  <p>Não encontramos um convite nominal com o nome "{searchQuery}".</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomMode(true);
                      setFormData(prev => ({ ...prev, name: searchQuery }));
                    }}
                    className="text-xs font-semibold text-[#D87093] hover:underline"
                  >
                    Clique aqui para fazer a confirmação informando seus dados manualmente
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 2: FORMULÁRIO COM CONVITE NOMINAL SELECIONADO       */}
          {/* ======================================================== */}
          {(selectedGuest || isCustomMode) && (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Selected Invitation Card Banner */}
              {selectedGuest && (
                <div className="bg-gradient-to-r from-pink-50 via-[#FFF9FA] to-amber-50 p-4 sm:p-5 rounded-2xl border border-pink-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#C5A059] uppercase tracking-wider">
                      {selectedGuest.isStrictNominal ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-[#D87093]" />
                          <span>Convite Nominal Exclusivo</span>
                        </>
                      ) : (
                        <>
                          <Users className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Convite de Família</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#3A1C24] mt-0.5">
                      {selectedGuest.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Válido para {selectedGuest.allowedMembers?.length || 1} pessoa(s) autorizada(s)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGuest(null);
                      setIsCustomMode(false);
                    }}
                    className="text-xs text-[#D87093] hover:underline self-start sm:self-center font-medium cursor-pointer"
                  >
                    Trocar convite / Buscar outro
                  </button>
                </div>
              )}

              {/* Attendance Choice */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2">
                  Você poderá comparecer ao nosso grande dia? *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, attending: true }))}
                    className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      formData.attending
                        ? 'bg-[#FFF0F3] border-[#D87093] text-[#D87093] shadow-xs ring-1 ring-[#D87093]'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#D87093]" />
                    <span>Sim, com certeza estarei lá!</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, attending: false }))}
                    className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      !formData.attending
                        ? 'bg-gray-100 border-gray-400 text-gray-800 shadow-xs'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <XCircle className="w-4 h-4 text-gray-500" />
                    <span>Infelizmente não poderei comparecer</span>
                  </button>
                </div>
              </div>

              {/* STRICT NOMINAL INDIVIDUAL MEMBERS CHECKBOXES */}
              {selectedGuest?.isStrictNominal && formData.attending && (
                <div className="bg-[#FFF9FA] p-4 sm:p-5 rounded-2xl border border-[#FCE4EC] space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#4A1521] uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#D87093]" />
                      <span>Selecione quem irá comparecer (Apenas pessoas autorizadas)</span>
                    </label>
                  </div>

                  <div className="p-3 bg-rose-50/70 rounded-xl text-[11px] text-[#4A1521] flex items-start gap-2 border border-pink-100">
                    <Info className="w-4 h-4 text-[#D87093] shrink-0 mt-0.5" />
                    <span>
                      Este convite é estritamente nominal e intransferível. Por favor, marque quem deste convite estará presente no evento:
                    </span>
                  </div>

                  <div className="space-y-2 pt-1">
                    {selectedGuest.allowedMembers?.map((member, idx) => {
                      const isChecked = formData.confirmedMembers.includes(member);

                      return (
                        <div
                          key={idx}
                          onClick={() => handleToggleMember(member)}
                          className={`p-3 rounded-xl border flex items-center justify-between transition cursor-pointer ${
                            isChecked
                              ? 'bg-white border-[#D87093] shadow-xs'
                              : 'bg-gray-50 border-gray-200 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleMember(member)}
                              className="rounded text-[#D87093] focus:ring-[#D87093] w-4 h-4"
                            />
                            <div>
                              <p className={`text-xs sm:text-sm font-semibold ${isChecked ? 'text-gray-900' : 'text-gray-500 line-through'}`}>
                                {member}
                              </p>
                              <p className="text-[10px] text-gray-400">
                                {isChecked ? 'Presença confirmada' : 'Não comparecerá'}
                              </p>
                            </div>
                          </div>

                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            isChecked ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-200 text-gray-600'
                          }`}>
                            {isChecked ? 'Confirmado' : 'Ausente'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[10px] text-gray-400 text-right">
                    Total confirmado: <span className="font-bold text-[#D87093]">{formData.confirmedMembers.length} de {selectedGuest.allowedMembers?.length} pessoas</span>
                  </p>
                </div>
              )}

              {/* Basic Contacts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Nome Principal / Responsável *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Pedro Silva"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    WhatsApp / Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="seu.email@exemplo.com"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                  />
                </div>
              </div>

              {/* Dietary Restrictions & Song Request */}
              {formData.attending && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      <span className="inline-flex items-center gap-1">
                        <Utensils className="w-3.5 h-3.5 text-[#C5A059]" />
                        Restrições / Alergias Alimentares
                      </span>
                    </label>
                    <input
                      type="text"
                      value={formData.dietaryRestrictions}
                      onChange={e => setFormData({ ...formData, dietaryRestrictions: e.target.value })}
                      placeholder="Ex: Vegetariano, Sem lactose, Celíaco..."
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      <span className="inline-flex items-center gap-1">
                        <Music className="w-3.5 h-3.5 text-[#D87093]" />
                        Sugestão de música para a pista
                      </span>
                    </label>
                    <input
                      type="text"
                      value={formData.songRequest}
                      onChange={e => setFormData({ ...formData, songRequest: e.target.value })}
                      placeholder="Ex: Dua Lipa - Levitating"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                    />
                  </div>
                </div>
              )}

              {/* Message to Couple */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-[#D87093]" />
                    Mensagem aos Noivos (vai para o Mural de Recados)
                  </span>
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Deixe uma mensagem carinhosa com votos de felicidades para o casal..."
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || (selectedGuest?.isStrictNominal && formData.attending && formData.confirmedMembers.length === 0)}
                className="w-full py-3.5 rounded-xl bg-[#C5A059] hover:bg-[#b08e4d] text-white text-xs sm:text-sm font-semibold tracking-wider uppercase shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Processando confirmação...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Confirmar Presença no Casamento</span>
                  </>
                )}
              </button>

            </form>
          )}

        </div>
      )}

    </section>
  );
};
