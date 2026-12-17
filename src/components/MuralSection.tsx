import React, { useMemo, useState } from 'react';
import { Heart, MessageSquareHeart, Pin, Send } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { BotanicalDivider } from './BotanicalOrnament';

export const MuralSection: React.FC = () => {
  const { messages, addMessage, likeMessage } = useWedding();
  const [guestName, setGuestName] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const visibleMessages = useMemo(() => {
    return messages
      .filter((m) => m.status === 'approved')
      .sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2 || content.trim().length < 3) return;
    setSubmitting(true);
    setSuccessMsg('');
    try {
      await addMessage({
        guestName: guestName.trim(),
        content: content.trim(),
      });
      setGuestName('');
      setContent('');
      setSuccessMsg('Seu recado foi publicado com carinho no mural dos noivos!');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="recados" className="relative overflow-hidden py-20 px-4 sm:px-6 scroll-mt-20">
      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="relative overflow-hidden max-w-2xl mx-auto text-center mb-12 space-y-3 bg-[#FAF7F2]/88 backdrop-blur-sm border border-[#E6DFD3]/90 rounded-3xl px-6 sm:px-10 py-6 shadow-xs">
          <p className="relative z-10 text-xs tracking-[0.26em] uppercase text-[#8B6E4E]">
            Palavras de Carinho
          </p>
          <h2 className="relative z-10 font-serif text-3xl sm:text-4xl font-semibold text-[#2E1E16]">
            Mural de Recados
          </h2>
          <BotanicalDivider className="relative z-10" />
          <p className="relative z-10 text-sm sm:text-base text-[#5B4636] max-w-xl mx-auto">
            Deixe uma bênção, uma lembrança ou um voto especial para acompanharmos até o altar.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Formulário */}
          <form
            onSubmit={handleSubmit}
            className="relative overflow-hidden lg:col-span-5 bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2.5 text-[#2E1E16]">
              <MessageSquareHeart className="w-5 h-5 text-[#8B6E4E]" />
              <h3 className="font-serif text-xl font-semibold">Escrever uma mensagem</h3>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-1.5">
                Seu Nome
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Ex: Tia Maria & Tio João"
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2E1E16] focus:outline-none focus:border-[#8B6E4E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#5B4636] mb-1.5">
                Seu Recado
              </label>
              <textarea
                required
                rows={4}
                minLength={3}
                maxLength={800}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escreva seus votos para Giovana & Alex..."
                className="w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2E1E16] focus:outline-none focus:border-[#8B6E4E] resize-none"
              />
            </div>

            {successMsg && (
              <p className="text-xs text-[#2F5233] bg-[#EEF4EB] border border-[#C6DEC0] rounded-xl px-3.5 py-2.5">
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2E1E16] text-[#FAF7F2] py-2.5 px-5 text-sm font-medium hover:bg-[#463126] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Publicando...' : 'Publicar Recado'}</span>
            </button>
          </form>

          {/* Lista de recados */}
          <div className="lg:col-span-7 space-y-4">
            {visibleMessages.map((msg) => (
              <article
                key={msg.id}
                className="bg-white/92 backdrop-blur-sm border border-[#E6DFD3] rounded-2xl p-6 shadow-xs"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <h4 className="font-serif text-xl font-semibold text-[#2E1E16]">
                      {msg.guestName}
                    </h4>
                    <p className="text-xs text-[#8B6E4E]">
                      {new Date(msg.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                      {msg.isPinned ? ' · Fixado pelos noivos' : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {msg.isPinned && <Pin className="w-4 h-4 text-[#C5A059]" />}
                    <button
                      type="button"
                      onClick={() => likeMessage(msg.id)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#5B4636] hover:text-[#2E1E16] transition-colors cursor-pointer"
                      aria-label="Curtir recado"
                    >
                      <Heart className="w-4 h-4 text-[#C5A059]" />
                      <span className="tabular-nums">{msg.likesCount || 0}</span>
                    </button>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#463126] leading-relaxed">
                  {msg.content}
                </p>

                {msg.replyFromCouple && (
                  <div className="mt-4 pt-3 border-t border-[#EFE8DC] text-xs sm:text-sm text-[#5B4636]">
                    <span className="font-medium text-[#2E1E16]">Resposta de Giovana &amp; Alex: </span>
                    {msg.replyFromCouple}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
