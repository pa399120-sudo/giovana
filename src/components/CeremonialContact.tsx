import React, { useMemo, useState } from 'react';
import { HelpCircle, MessageCircle, Phone, Send, Sparkles, X } from 'lucide-react';

interface CeremonialContactProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

const TOPICS = [
  {
    id: 'local',
    label: 'Horário e local',
    template:
      'Olá Luiz Cerimonial! Tudo bem? Gostaria de tirar uma dúvida sobre o horário e como chegar ao casamento da Giovana e do Alex.',
  },
  {
    id: 'traje',
    label: 'Traje e cores',
    template:
      'Olá Luiz Cerimonial! Tudo bem? Tenho uma dúvida sobre o dress code do casamento da Giovana e do Alex.',
  },
  {
    id: 'rsvp',
    label: 'Presença (RSVP)',
    template:
      'Olá Luiz Cerimonial! Tudo bem? Gostaria de confirmar ou ajustar uma informação sobre minha presença no casamento.',
  },
  {
    id: 'presentes',
    label: 'Presentes',
    template:
      'Olá Luiz Cerimonial! Tudo bem? Gostaria de ajuda com uma dúvida sobre a lista de presentes.',
  },
  {
    id: 'outro',
    label: 'Outra dúvida',
    template:
      'Olá Luiz Cerimonial! Tudo bem? Gostaria de tirar uma dúvida sobre o casamento da Giovana e do Alex.',
  },
] as const;

// Número mantido protegido em partes para nunca ficar exposto visualmente na página
function getProtectedDialDigits(): string {
  return ['55', '31', '9907', '7759'].join('');
}

export const CeremonialContact: React.FC<CeremonialContactProps> = ({
  isOpen,
  onOpen,
  onClose,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>('local');
  const [guestName, setGuestName] = useState('');
  const [customMessage, setCustomMessage] = useState<string>(TOPICS[0].template);

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopic(topicId);
    const found = TOPICS.find((t) => t.id === topicId);
    if (found) {
      setCustomMessage(found.template);
    }
  };

  const finalMessage = useMemo(() => {
    const trimmedName = guestName.trim();
    const base = customMessage.trim() || TOPICS[0].template;
    return trimmedName ? `${base}\n\nAssinado: ${trimmedName}` : base;
  }, [guestName, customMessage]);

  const whatsappHref = useMemo(() => {
    if (!isOpen) return '#';
    const digits = getProtectedDialDigits();
    return `https://wa.me/${digits}?text=${encodeURIComponent(finalMessage)}`;
  }, [isOpen, finalMessage]);

  const telHref = useMemo(() => {
    if (!isOpen) return '#';
    return `tel:+${getProtectedDialDigits()}`;
  }, [isOpen]);

  return (
    <>
      {/* Botão flutuante discreto */}
      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Abrir atendimento do cerimonial para dúvidas"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#2E1E16] text-[#FAF7F2] px-4 py-3 text-xs sm:text-sm font-medium shadow-lg border border-[#5B4636]/40 hover:bg-[#463126] transition-all cursor-pointer group"
        >
          <span className="w-7 h-7 rounded-full bg-[#8B6E4E]/30 flex items-center justify-center text-[#F5E8D3]">
            <MessageCircle className="w-4 h-4" />
          </span>
          <span className="pr-1">Dúvidas? Cerimonial</span>
        </button>
      )}

      {/* Janela interativa de contato com o Cerimonial (sem expor o telefone) */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end p-4 sm:p-6 bg-[#2E1E16]/35 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cerimonial-dialog-title"
        >
          <div className="w-full max-w-md bg-[#FAF7F2] border border-[#DDD3C3] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
            {/* Cabeçalho */}
            <div className="bg-[#2E1E16] text-[#FAF7F2] px-6 py-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#8B6E4E] text-[#FAF7F2] flex items-center justify-center font-serif text-base font-semibold tracking-wider shrink-0">
                  LC
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#DFD4C2]">
                    <Sparkles className="w-3 h-3 text-[#C5A059]" />
                    <span>Cerimonial Oficial</span>
                  </div>
                  <h3 id="cerimonial-dialog-title" className="font-serif text-xl font-semibold">
                    Luiz Cerimonial
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar atendimento do cerimonial"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#FAF7F2] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Corpo interativo */}
            <div className="p-6 space-y-5">
              <div className="rounded-2xl bg-white border border-[#E6DFD3] p-4 flex items-start gap-3">
                <HelpCircle className="w-4 h-4 text-[#8B6E4E] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[#5B4636] leading-relaxed">
                  Escolha o assunto abaixo e envie sua dúvida diretamente para a nossa assessoria.
                  Por privacidade, o contato direto é iniciado apenas ao clicar no botão.
                </p>
              </div>

              {/* Tópicos rápidos */}
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B6E4E] font-medium">
                  Sobre o que deseja falar?
                </p>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((topic) => {
                    const active = selectedTopic === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleSelectTopic(topic.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer border ${
                          active
                            ? 'bg-[#2E1E16] text-[#FAF7F2] border-[#2E1E16]'
                            : 'bg-white text-[#5B4636] border-[#D8CFC0] hover:bg-[#F3ECE1]'
                        }`}
                      >
                        {topic.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nome do convidado */}
              <div className="space-y-1.5">
                <label
                  htmlFor="cerimonial-guest-name"
                  className="block text-[11px] uppercase tracking-[0.16em] text-[#8B6E4E] font-medium"
                >
                  Seu nome (opcional)
                </label>
                <input
                  id="cerimonial-guest-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Ex.: Maria Clara"
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#2E1E16] placeholder:text-[#A39382] focus:outline-none focus:border-[#8B6E4E]"
                />
              </div>

              {/* Mensagem editável */}
              <div className="space-y-1.5">
                <label
                  htmlFor="cerimonial-message"
                  className="block text-[11px] uppercase tracking-[0.16em] text-[#8B6E4E] font-medium"
                >
                  Sua mensagem
                </label>
                <textarea
                  id="cerimonial-message"
                  rows={3}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#2E1E16] focus:outline-none focus:border-[#8B6E4E] resize-none"
                />
              </div>

              {/* Botões de ação (sem número exposto) */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#2E1E16] text-[#FAF7F2] px-5 py-3 text-xs sm:text-sm font-medium hover:bg-[#463126] transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>Enviar no WhatsApp</span>
                </a>

                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D8CFC0] bg-white text-[#2E1E16] px-4 py-3 text-xs sm:text-sm font-medium hover:bg-[#F3ECE1] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#8B6E4E]" />
                  <span>Ligar</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
