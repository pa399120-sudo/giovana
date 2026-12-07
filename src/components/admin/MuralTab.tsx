import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { MessageItem } from '../../types/wedding';
import { 
  MessageSquare, 
  Check, 
  Pin, 
  Trash2, 
  EyeOff, 
  Heart, 
  Reply, 
  Search, 
  Sparkles,
  X
} from 'lucide-react';

export const MuralTab: React.FC = () => {
  const { 
    messages, 
    updateMessageStatus, 
    togglePinMessage, 
    deleteMessage, 
    replyToMessage,
    profile
  } = useWedding();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'approved' | 'pending' | 'hidden'>('all');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const filteredMessages = messages.filter(msg => {
    const matchesSearch = msg.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || msg.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSendReply = (id: string) => {
    if (!replyText.trim()) return;
    replyToMessage(id, replyText.trim());
    setReplyingId(null);
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Filter */}
      <div className="bg-white rounded-2xl border border-[#FCE4EC] p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por remetente ou palavras..."
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 text-xs">
          {[
            { id: 'all', label: 'Todas as Mensagens' },
            { id: 'approved', label: 'Aprovadas' },
            { id: 'pending', label: 'Pendentes' },
            { id: 'hidden', label: 'Ocultadas' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterStatus(f.id as any)}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                filterStatus === f.id
                  ? 'bg-[#D87093] text-white'
                  : 'text-gray-600 hover:bg-pink-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {filteredMessages.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#FCE4EC] p-8 text-center text-gray-400 text-xs">
            Nenhuma mensagem encontrada com os filtros selecionados.
          </div>
        ) : (
          filteredMessages.map(msg => (
            <div
              key={msg.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition-all ${
                msg.isPinned ? 'border-[#C5A059] bg-gradient-to-r from-amber-50/20 to-white' : 'border-[#FCE4EC]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-pink-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-rose-50 border border-pink-200 flex items-center justify-center font-serif font-bold text-xs text-[#D87093]">
                    {msg.guestName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-gray-800 flex items-center gap-2">
                      <span>{msg.guestName}</span>
                      {msg.isPinned && (
                        <span className="text-[10px] text-[#C5A059] bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          Fixado no Topo
                        </span>
                      )}
                    </h4>
                    <p className="text-[10px] text-gray-400">
                      {new Date(msg.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                      {msg.guestEmail && ` · ${msg.guestEmail}`}
                    </p>
                  </div>
                </div>

                {/* Status Badges & Controls */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => togglePinMessage(msg.id)}
                    className={`p-1.5 rounded-lg border text-xs transition ${
                      msg.isPinned
                        ? 'bg-amber-50 border-amber-300 text-[#C5A059]'
                        : 'bg-white border-gray-200 text-gray-400 hover:text-gray-700'
                    }`}
                    title={msg.isPinned ? 'Desafixar mensagem' : 'Fixar mensagem no topo do mural'}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>

                  <select
                    value={msg.status}
                    onChange={e => updateMessageStatus(msg.id, e.target.value as any)}
                    className="px-2 py-1 text-[11px] rounded-lg border border-pink-200 bg-white text-gray-700"
                  >
                    <option value="approved">Aprovada no Site</option>
                    <option value="pending">Pendente</option>
                    <option value="hidden">Ocultada</option>
                  </select>

                  <button
                    onClick={() => deleteMessage(msg.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Excluir mensagem"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Message Content */}
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-light pl-2 border-l-2 border-pink-200">
                "{msg.content}"
              </p>

              {/* Couple's reply section */}
              {msg.replyFromCouple ? (
                <div className="mt-3 p-3 bg-pink-50/70 rounded-xl border border-pink-100 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-[11px] text-[#4A1521] flex items-center gap-1">
                      <Heart className="w-3 h-3 text-[#D87093] fill-[#D87093]" />
                      <span>Resposta dos Noivos:</span>
                    </span>
                    <button
                      onClick={() => {
                        setReplyingId(msg.id);
                        setReplyText(msg.replyFromCouple || '');
                      }}
                      className="text-[10px] text-[#C5A059] hover:underline"
                    >
                      Editar resposta
                    </button>
                  </div>
                  <p className="text-gray-600 italic">"{msg.replyFromCouple}"</p>
                </div>
              ) : (
                <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-gray-400 flex items-center gap-1">
                    <Heart className="w-3 h-3 text-[#D87093]" />
                    <span>{msg.likesCount} curtidas recebidas</span>
                  </span>

                  <button
                    onClick={() => {
                      setReplyingId(msg.id);
                      setReplyText('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#D87093] hover:underline"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Responder como Casal</span>
                  </button>
                </div>
              )}

              {/* Reply Input Box */}
              {replyingId === msg.id && (
                <div className="mt-3 p-3 bg-white border border-pink-200 rounded-xl space-y-2">
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder={`Responder com carinho para ${msg.guestName}...`}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-pink-200 focus:outline-none focus:border-[#D87093]"
                  />
                  <div className="flex justify-end gap-2 text-xs">
                    <button
                      onClick={() => setReplyingId(null)}
                      className="px-3 py-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => handleSendReply(msg.id)}
                      className="px-4 py-1.5 rounded-lg bg-[#D87093] text-white font-medium hover:bg-[#c45a7e]"
                    >
                      Salvar Resposta
                    </button>
                  </div>
                </div>
              )}

            </div>
          ))
        )}
      </div>

    </div>
  );
};
