import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { KeyRound, Lock, Eye, EyeOff, Check, X, ShieldCheck, Sparkles, Copy } from 'lucide-react';

interface ChangePinModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangePinModal: React.FC<ChangePinModalProps> = ({ isOpen, onClose }) => {
  const { profile, updateAdminPin } = useWedding();
  const currentPin = profile.adminPin || '2026';

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showCurrentPin, setShowCurrentPin] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyCurrentPin = () => {
    navigator.clipboard.writeText(currentPin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanNewPin = newPin.trim();
    const cleanConfirmPin = confirmPin.trim();

    if (!cleanNewPin) {
      setError('Por favor, informe o novo PIN de segurança.');
      return;
    }

    if (cleanNewPin.length < 4) {
      setError('O PIN deve conter no mínimo 4 dígitos ou caracteres.');
      return;
    }

    if (cleanNewPin !== cleanConfirmPin) {
      setError('A confirmação do PIN não confere. Digite o mesmo PIN em ambos os campos.');
      return;
    }

    updateAdminPin(cleanNewPin);
    setSuccessMessage(`PIN alterado com sucesso para "${cleanNewPin}"!`);
    setNewPin('');
    setConfirmPin('');

    setTimeout(() => {
      setSuccessMessage('');
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-[#FCE4EC] shadow-2xl relative space-y-6"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-[#3A1C24] to-[#C5A059] flex items-center justify-center text-white shadow-lg shadow-[#C5A059]/20">
            <KeyRound className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#3A1C24]">
            Alterar PIN dos Noivos
          </h2>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            Defina uma senha numérica segura para desbloquear o Painel Administrativo.
          </p>
        </div>

        {/* Current PIN Card */}
        <div className="bg-[#FFF9FA] border border-pink-200/80 rounded-2xl p-4 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
              PIN Atual em Uso
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-[#3A1C24] tracking-widest">
                {showCurrentPin ? currentPin : '••••'}
              </span>
              <button
                type="button"
                onClick={() => setShowCurrentPin(!showCurrentPin)}
                className="text-gray-400 hover:text-[#4A1521] transition p-1 cursor-pointer"
                title={showCurrentPin ? "Ocultar PIN" : "Ver PIN"}
              >
                {showCurrentPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyCurrentPin}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-pink-200 text-xs text-[#D87093] hover:bg-pink-50 transition cursor-pointer shadow-2xs font-medium"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-semibold">Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2 shadow-2xs animate-fadeIn">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Novo PIN de Acesso (4 a 6 dígitos)
            </label>
            <div className="relative">
              <input
                type={showNewPin ? 'text' : 'password'}
                maxLength={8}
                value={newPin}
                onChange={e => {
                  setNewPin(e.target.value);
                  setError('');
                }}
                placeholder="Ex: 2410 ou 1995"
                className="w-full text-center text-lg font-mono tracking-widest px-4 py-3 rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition"
              />
              <button
                type="button"
                onClick={() => setShowNewPin(!showNewPin)}
                className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                {showNewPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Confirmar Novo PIN
            </label>
            <input
              type={showNewPin ? 'text' : 'password'}
              maxLength={8}
              value={confirmPin}
              onChange={e => {
                setConfirmPin(e.target.value);
                setError('');
              }}
              placeholder="Digite o mesmo código novamente"
              className="w-full text-center text-lg font-mono tracking-widest px-4 py-3 rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-500 font-medium text-center bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              {error}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#b08e4d] text-white font-semibold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Novo PIN</span>
            </button>
          </div>
        </form>

        <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/60 text-[11px] text-amber-900 leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Dica de Segurança:</strong> Este PIN é salvo com segurança e impede que convidados entrem no seu painel administrativo. Você pode alterá-lo quantas vezes desejar.
          </span>
        </div>
      </div>
    </div>
  );
};
