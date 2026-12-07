import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { 
  MessageSquare, 
  Heart, 
  Pin, 
  Send, 
  Sparkles, 
  Check 
} from 'lucide-react';

export const MuralSection: React.FC = () => {
  const { messages, addMessage, likeMessage, profile } = useWedding();

  const [guestName, setGuestName] = useState('');
  const [content, setContent] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const approvedMessages = messages.filter(m => m.status === 'approved');

  // Sort pinned first, then by date descending
  const sortedMessages = [...approvedMessages].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !content.trim()) return;

    addMessage(guestName.trim(), content.trim(), guestEmail.trim());
    setGuestName('');
    setContent('');
    setGuestEmail('');
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 4000);
  };

  return (
    <section id="mural" className="py-20 px-4 sm:px-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="text-center max-w-xl mx-auto mb-12">
        <div className="flex items-center justify-center gap-2 mb-2 text-[#8C6D3F]">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Livro de Visitas</span>
          <Sparkles className="w-4 h-4" />
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2E1E16]">
          Mural de Recados
        </h2>
        <div className="w-16 h-0.5 bg-[#8C6D3F] mx-auto my-4" />
        <p className="text-xs sm:text-sm text-[#5C4435] font-light">
          Palavras de afeto e votos de amor que guardaremos para sempre no coração.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form to leave a message */}
        <div className="lg:col-span-5 bg-[#FFFDF9] p-6 rounded-3xl border border-[#DFD3C3] shadow-sm sticky top-20">
          <div className="flex items-center gap-2 mb-4 text-[#8C6D3F]">
            <MessageSquare className="w-4 h-4" />
            <h3 className="font-serif text-xl font-bold text-[#2E1E16]">
              Deixe uma Mensagem
            </h3>
          </div>

          {sentSuccess && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Sua mensagem foi publicada com sucesso no mural!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#3D281D] mb-1">
                Seu Nome ou Família *
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                placeholder="Ex: Padrinho André & Letícia"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD3C3] bg-[#FAF7F2] focus:bg-white focus:outline-none focus:border-[#8C6D3F]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#3D281D] mb-1">
                Seu E-mail (opcional)
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={e => setGuestEmail(e.target.value)}
                placeholder="seu.email@exemplo.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD3C3] bg-[#FAF7F2] focus:bg-white focus:outline-none focus:border-[#8C6D3F]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#3D281D] mb-1">
                Sua Mensagem aos Noivos *
              </label>
              <textarea
                rows={4}
                required
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={`Escreva seus votos sinceros para ${profile.partner1} & ${profile.partner2}...`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD3C3] bg-[#FAF7F2] focus:bg-white focus:outline-none focus:border-[#8C6D3F]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#2E1E16] hover:bg-[#3D281D] text-[#FAF7F2] font-semibold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-[#D6B88D]" />
              <span>Publicar Recado no Mural</span>
            </button>
          </form>
        </div>

        {/* Message Feed */}
        <div className="lg:col-span-7 space-y-4">
          {sortedMessages.length === 0 ? (
            <div className="bg-[#FFFDF9] p-8 rounded-3xl border border-[#DFD3C3] text-center text-[#5C4435]">
              <MessageSquare className="w-8 h-8 text-rose-300 mx-auto mb-2" />
              <p className="font-serif text-lg">Seja o primeiro a deixar uma mensagem de carinho!</p>
            </div>
          ) : (
            sortedMessages.map(msg => (
              <div
                key={msg.id}
                className={`bg-white rounded-2xl p-5 border transition-all ${
                  msg.isPinned
                    ? 'border-[#C5A059] shadow-md bg-gradient-to-r from-amber-50/30 to-white'
                    : 'border-[#FCE4EC] shadow-sm hover:border-[#E8B4B8]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-rose-50 border border-pink-200 flex items-center justify-center text-xs font-serif font-bold text-[#D87093]">
                      {msg.guestName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-xs text-[#3A1C24]">
                        {msg.guestName}
                      </h4>
                      <p className="text-[10px] text-gray-400">
                        {new Date(msg.createdAt).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>

                  {msg.isPinned && (
                    <div className="flex items-center gap-1 text-[10px] text-[#C5A059] font-semibold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      <Pin className="w-3 h-3" />
                      <span>Destaque</span>
                    </div>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-light pl-10">
                  "{msg.content}"
                </p>

                {/* Reply from couple if exists */}
                {msg.replyFromCouple && (
                  <div className="mt-3 ml-10 p-3 bg-rose-50/80 rounded-xl border border-[#FCE4EC] text-xs">
                    <p className="font-serif font-bold text-[#4A1521] text-[11px] mb-0.5 flex items-center gap-1">
                      <Heart className="w-3 h-3 text-[#D87093] fill-[#D87093]" />
                      <span>Resposta dos Noivos ({profile.partner1} & {profile.partner2}):</span>
                    </p>
                    <p className="text-gray-600 italic">
                      "{msg.replyFromCouple}"
                    </p>
                  </div>
                )}

                {/* Like Button */}
                <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-end">
                  <button
                    onClick={() => likeMessage(msg.id)}
                    className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#D87093] transition cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5 text-[#D87093] fill-[#D87093]/30 hover:fill-[#D87093]" />
                    <span className="font-semibold tabular-nums text-xs">{msg.likesCount}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>

    </section>
  );
};
