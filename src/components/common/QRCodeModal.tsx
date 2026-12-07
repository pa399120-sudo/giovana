import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { useWedding } from '../../context/WeddingContext';
import { formatWeddingDate } from '../../utils/dateUtils';
import { Guest } from '../../types/wedding';
import { getGuestInvitationUrl, getPublicShareUrl } from '../../utils/inviteUrl';
import { 
  QrCode, 
  Download, 
  Printer, 
  Copy, 
  Check, 
  Share2, 
  X, 
  Sparkles, 
  Lock, 
  ExternalLink,
  Heart,
  Palette
} from 'lucide-react';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  guest?: Guest | null; // If provided, generates a personalized QR code for this guest
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  guest = null
}) => {
  const { profile, guests } = useWedding();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [qrType, setQrType] = useState<'invite' | 'pix'>( 'invite');
  const [qrColor, setQrColor] = useState<'dark' | 'gold' | 'rose'>('dark');
  const [selectedGuestId, setSelectedGuestId] = useState<string>(guest ? guest.id : '');

  const printRef = useRef<HTMLDivElement>(null);

  // Active guest reference if nominal
  const activeGuest = selectedGuestId
    ? guests.find(g => g.id === selectedGuestId) || guest
    : guest;

  // Build target URL
  const baseUrl = getPublicShareUrl();
  const targetUrl = activeGuest
    ? `${getGuestInvitationUrl(activeGuest)}#rsvp`
    : baseUrl;

  const contentToEncode = qrType === 'pix'
    ? profile.pixKey || 'casamento-isa-matheus@pix.com.br'
    : targetUrl;

  const colorMap = {
    dark: { dark: '#3A1C24', light: '#FFFFFF' },
    gold: { dark: '#8C6D28', light: '#FFFFFF' },
    rose: { dark: '#8A2644', light: '#FFFFFF' },
  };

  useEffect(() => {
    if (!isOpen) return;

    QRCode.toDataURL(contentToEncode, {
      width: 600,
      margin: 2,
      color: colorMap[qrColor],
      errorCorrectionLevel: 'H',
    })
      .then(url => setQrDataUrl(url))
      .catch(err => console.error('Erro ao gerar QR Code:', err));
  }, [isOpen, contentToEncode, qrColor]);

  // Copy link
  const handleCopyLink = () => {
    navigator.clipboard.writeText(contentToEncode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download PNG HD
  const handleDownloadImage = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    const filename = activeGuest
      ? `qrcode_convite_${activeGuest.name.replace(/\s+/g, '_').toLowerCase()}.png`
      : `qrcode_casamento_${profile.partner1}_${profile.partner2}.png`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Card
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const guestTitle = activeGuest ? activeGuest.name : 'Convite Especial';
    const guestAllowed = activeGuest?.allowedMembers?.join(' e ') || '';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>QR Code do Convite - ${profile.partner1} & ${profile.partner2}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Cormorant+Garamond:wght@400;600;700&family=Montserrat:wght@400;500;600&display=swap');
            body {
              font-family: 'Montserrat', sans-serif;
              margin: 0;
              padding: 40px 20px;
              background: #fff;
              color: #3A1C24;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 90vh;
            }
            .card {
              border: 2px solid #C5A059;
              border-radius: 24px;
              padding: 40px 30px;
              max-width: 420px;
              text-align: center;
              background: #FFF9FA;
              box-shadow: 0 4px 20px rgba(0,0,0,0.08);
            }
            .monogram {
              font-family: 'Cinzel', serif;
              font-size: 20px;
              color: #C5A059;
              letter-spacing: 2px;
              margin-bottom: 8px;
            }
            .couple {
              font-family: 'Cormorant Garamond', serif;
              font-size: 32px;
              font-weight: 700;
              color: #3A1C24;
              margin: 0;
            }
            .date {
              font-size: 12px;
              letter-spacing: 2px;
              text-transform: uppercase;
              color: #C5A059;
              font-weight: 600;
              margin-top: 6px;
              margin-bottom: 24px;
            }
            .qr-frame {
              background: #fff;
              padding: 16px;
              border-radius: 16px;
              display: inline-block;
              border: 1px solid #FCE4EC;
              box-shadow: 0 2px 10px rgba(0,0,0,0.05);
            }
            .qr-frame img {
              width: 220px;
              height: 220px;
              display: block;
            }
            .instructions {
              font-size: 13px;
              color: #555;
              margin-top: 20px;
              line-height: 1.5;
            }
            .guest-name {
              font-family: 'Cormorant Garamond', serif;
              font-size: 20px;
              font-weight: 700;
              color: #D87093;
              margin-top: 16px;
              margin-bottom: 4px;
            }
            .guest-nominal {
              font-size: 11px;
              color: #777;
            }
            @media print {
              body { padding: 0; }
              .card { border: 1.5px solid #C5A059; box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="monogram">${profile.monogram || 'I & M'}</div>
            <h1 class="couple">${profile.partner1} & ${profile.partner2}</h1>
            <div class="date">${formatWeddingDate(profile.weddingDate)}</div>

            <div class="qr-frame">
              <img src="${qrDataUrl}" alt="QR Code Convite" />
            </div>

            ${activeGuest ? `
              <div class="guest-name">${guestTitle}</div>
              ${guestAllowed ? `<div class="guest-nominal">Reservado para: ${guestAllowed}</div>` : ''}
            ` : ''}

            <p class="instructions">
              Aponte a câmera do seu celular para abrir o convite digital, confirmar sua presença (RSVP) e conferir todos os detalhes!
            </p>
          </div>
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-[#FCE4EC] shadow-2xl p-6 sm:p-8 relative my-8 text-xs">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F7E1A0] via-[#C5A059] to-[#8C6D28] p-[1px] shadow-sm">
            <div className="w-full h-full rounded-2xl bg-[#3A1C24] flex items-center justify-center text-[#F7E1A0]">
              <QrCode className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#3A1C24]">
              {activeGuest ? `QR Code de ${activeGuest.name}` : 'QR Code do Convite'}
            </h3>
            <p className="text-[11px] text-gray-500">
              {activeGuest
                ? 'Convite nominal exclusivo com link direto e pessoas autorizadas.'
                : 'Ideal para imprimir em convites físicos, tags de lembrança ou Save the Date.'}
            </p>
          </div>
        </div>

        {/* Guest Selector if multiple guests and opened from general */}
        {!guest && (
          <div className="mb-4">
            <label className="block text-[11px] font-semibold text-gray-700 mb-1">
              Personalizar para Convidado Nominal (Opcional):
            </label>
            <select
              value={selectedGuestId}
              onChange={e => setSelectedGuestId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 bg-[#FFF9FA] focus:outline-none focus:border-[#D87093]"
            >
              <option value="">🌐 Convite Geral do Casamento (Para todos)</option>
              {guests.map(g => (
                <option key={g.id} value={g.id}>
                  🔒 {g.name} ({g.allowedMembers?.join(', ') || 'Nominal'})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* QR Code Type Selector & Color Palette */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={() => setQrType('invite')}
            className={`py-2 px-3 rounded-xl border font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              qrType === 'invite'
                ? 'bg-pink-50 border-[#D87093] text-[#4A1521] ring-1 ring-[#D87093]'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Heart className="w-3.5 h-3.5 text-[#D87093]" />
            <span>Link do Convite (RSVP)</span>
          </button>

          <button
            onClick={() => setQrType('pix')}
            className={`py-2 px-3 rounded-xl border font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              qrType === 'pix'
                ? 'bg-amber-50 border-[#C5A059] text-[#4A1521] ring-1 ring-[#C5A059]'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Chave PIX de Presentes</span>
          </button>
        </div>

        {/* Visual QR Code Display Card */}
        <div 
          ref={printRef}
          className="bg-[#FFF9FA] border-2 border-[#C5A059]/40 rounded-3xl p-6 text-center space-y-3 relative overflow-hidden shadow-inner"
        >
          {/* Couple Monogram & Title */}
          <div className="space-y-0.5">
            <span className="font-cinzel text-xs font-bold text-[#C5A059] tracking-widest uppercase">
              {profile.monogram || 'I & M'}
            </span>
            <h4 className="font-serif text-2xl font-bold text-[#3A1C24]">
              {profile.partner1} & {profile.partner2}
            </h4>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">
              {formatWeddingDate(profile.weddingDate)}
            </p>
          </div>

          {/* QR Code Image Container */}
          <div className="bg-white p-4 rounded-2xl border border-pink-200 inline-block shadow-md my-1">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR Code do Convite"
                className="w-48 h-48 sm:w-56 sm:h-56 mx-auto rounded-lg"
              />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-gray-400">
                Gerando QR Code...
              </div>
            )}
          </div>

          {/* Nominal Guest Badge */}
          {activeGuest && (
            <div className="bg-white/80 border border-pink-200 rounded-xl p-2.5 max-w-xs mx-auto text-left shadow-2xs">
              <div className="flex items-center gap-1 text-[10px] font-bold text-[#C5A059] uppercase">
                <Lock className="w-3 h-3 text-[#D87093]" />
                <span>Convite Nominal Exclusivo</span>
              </div>
              <p className="font-serif font-bold text-sm text-[#3A1C24]">{activeGuest.name}</p>
              {activeGuest.allowedMembers && activeGuest.allowedMembers.length > 0 && (
                <p className="text-[10px] text-gray-500">
                  Pessoas autorizadas: {activeGuest.allowedMembers.join(' e ')}
                </p>
              )}
            </div>
          )}

          <p className="text-[11px] text-gray-600 font-light max-w-xs mx-auto leading-relaxed">
            {qrType === 'pix'
              ? 'Aponte a câmera no app do seu banco para transferir o presente via PIX.'
              : 'Aponte a câmera do celular para acessar o convite online e confirmar sua presença.'}
          </p>
        </div>

        {/* Color Switcher */}
        <div className="flex items-center justify-between mt-4 px-1">
          <span className="text-[11px] text-gray-500 flex items-center gap-1">
            <Palette className="w-3.5 h-3.5 text-[#C5A059]" />
            Cor do QR Code:
          </span>
          <div className="flex items-center gap-1.5">
            {[
              { id: 'dark', label: 'Vinho Clássico', color: 'bg-[#3A1C24]' },
              { id: 'gold', label: 'Dourado Nobre', color: 'bg-[#C5A059]' },
              { id: 'rose', label: 'Rosa Seco', color: 'bg-[#D87093]' },
            ].map(c => (
              <button
                key={c.id}
                onClick={() => setQrColor(c.id as any)}
                title={c.label}
                className={`w-6 h-6 rounded-full ${c.color} transition transform ${
                  qrColor === c.id ? 'ring-2 ring-offset-2 ring-[#C5A059] scale-110' : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Action Buttons: Download, Print, Copy */}
        <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-gray-100">
          
          <button
            onClick={handleDownloadImage}
            className="py-2.5 px-2 bg-gradient-to-r from-[#D87093] to-[#C5A059] hover:opacity-95 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Baixar PNG</span>
          </button>

          <button
            onClick={handlePrint}
            className="py-2.5 px-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-gray-600" />
            <span>Imprimir</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="py-2.5 px-2 bg-[#FFF0F3] hover:bg-[#FCE4EC] text-[#D87093] border border-pink-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar Link</span>
              </>
            )}
          </button>

        </div>

      </div>
    </div>
  );
};
