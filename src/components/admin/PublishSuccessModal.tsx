import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { formatWeddingDate } from '../../utils/dateUtils';
import { getPublicShareUrl } from '../../utils/inviteUrl';
import { 
  Sparkles, 
  CheckCircle2, 
  Eye, 
  Copy, 
  Check, 
  Share2, 
  ExternalLink, 
  X, 
  Calendar, 
  MapPin, 
  CreditCard, 
  QrCode, 
  Users 
} from 'lucide-react';

interface PublishSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PublishSuccessModal: React.FC<PublishSuccessModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { profile, lastPublishedAt, setCurrentView, setAdminTab } = useWedding();
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const publicUrl = getPublicShareUrl();

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleViewLive = () => {
    onClose();
    setCurrentView('public');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToGuests = () => {
    onClose();
    setAdminTab('convidados');
  };

  const publishedDateFormatted = lastPublishedAt
    ? new Date(lastPublishedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-pink-200 shadow-2xl p-6 sm:p-8 relative text-xs animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon */}
        <div className="text-center space-y-3 mb-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-400 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-[11px] font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Convite Republicado & No Ar</span>
          </div>

          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#3A1C24]">
            Alterações Republicadas com Sucesso! 💍
          </h3>

          <p className="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed">
            Todas as novidades, datas, locais e opções de pagamento (PIX & Cartão) foram sincronizadas e já estão disponíveis para todos os seus convidados.
          </p>

          <p className="text-[10px] text-gray-400 font-mono">
            Última republicação: hoje às {publishedDateFormatted}
          </p>
        </div>

        {/* Live Wedding Summary Card */}
        <div className="bg-[#FFF9FA] border border-pink-200 rounded-2xl p-4 space-y-2.5 mb-6 text-left">
          <div className="flex items-center justify-between pb-2 border-b border-pink-100 text-[11px] font-bold text-[#C5A059] uppercase tracking-wider">
            <span>Resumo do Convite Ativo</span>
            <span className="text-[#3A1C24] font-serif font-bold text-sm">
              {profile.partner1} & {profile.partner2}
            </span>
          </div>

          <div className="flex items-center gap-2 text-gray-700">
            <Calendar className="w-4 h-4 text-[#D87093] shrink-0" />
            <span className="font-medium">
              {formatWeddingDate(profile.weddingDate)} às {profile.ceremonyTime}
            </span>
          </div>

          <div className="flex items-start gap-2 text-gray-700">
            <MapPin className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
            <span className="leading-snug">{profile.ceremonyVenue}</span>
          </div>

          <div className="flex items-center gap-2 text-gray-700 pt-1 border-t border-pink-100/60">
            <CreditCard className="w-4 h-4 text-[#C5A059] shrink-0" />
            <span className="text-[11px]">
              Presentes: <strong>PIX</strong> ({profile.pixKey || 'Ativo'}) e <strong>Cartão até {profile.creditCardMaxInstallments || 12}x</strong>
            </span>
          </div>
        </div>

        {/* Shareable Link Box */}
        <div className="mb-6 space-y-1.5">
          <label className="block text-[11px] font-semibold text-gray-700">
            Link Público do Convite:
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={publicUrl}
              className="flex-1 px-3.5 py-2.5 text-xs font-mono bg-gray-50 border border-gray-200 rounded-xl text-gray-700 truncate select-all focus:outline-none"
            />
            <button
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-xl bg-pink-100/80 hover:bg-pink-200 text-[#4A1521] font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0"
              title="Copiar Link"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Copiado!' : 'Copiar'}</span>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={handleViewLive}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D87093] to-[#C5A059] hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Ver Convite Republicado Agora</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleGoToGuests}
            className="w-full py-3 rounded-xl bg-white border border-pink-200 hover:bg-pink-50 text-[#3A1C24] font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#C5A059]" />
            <span>Gerenciar e Disparar Convites aos Convidados</span>
          </button>
        </div>

      </div>
    </div>
  );
};
