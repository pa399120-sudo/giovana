import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { Lock, KeyRound, X, ShieldCheck, Eye, EyeOff } from 'lucide-react';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({ isOpen, onClose }) => {
  const { loginAdmin, setCurrentView, isGuestMode } = useWedding();
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  // If in guest mode, do not allow entering admin
  if (isGuestMode) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
        <div 
          className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-[#FCE4EC] shadow-2xl relative space-y-5 text-center"
          onClick={e => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200 shadow-sm">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h3 className="font-serif text-xl font-bold text-[#3A1C24]">
              Área Restrita aos Noivos
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Você está acessando seu convite personalizado de casamento. O painel administrativo é restrito exclusivamente aos noivos.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#b08e4d] text-white font-medium text-sm transition cursor-pointer shadow-md"
          >
            Voltar ao meu Convite
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Por favor, digite o PIN de acesso dos noivos.');
      return;
    }

    const success = loginAdmin(pin.trim());
    if (success) {
      setCurrentView('admin');
      setError('');
      setPin('');
      onClose();
    } else {
      setError('PIN incorreto. Acesso restrito aos noivos.');
    }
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
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF9FA] text-[#C5A059] flex items-center justify-center border border-[#FCE4EC] shadow-inner">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-[#3A1C24]">
            Área dos Noivos
          </h3>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            Digite seu PIN de segurança para acessar o painel de gerenciamento do casamento.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2 text-center">
              PIN de Acesso
            </label>
            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                maxLength={8}
                value={pin}
                onChange={e => {
                  setPin(e.target.value);
                  setError('');
                }}
                placeholder="••••"
                autoFocus
                className="w-full text-center text-2xl font-mono tracking-widest px-10 py-3 rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 transition"
              />
              <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-4" />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3.5 top-3.5 p-1 text-gray-400 hover:text-gray-600 transition"
                title={showPin ? "Ocultar PIN" : "Mostrar PIN"}
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <p className="text-xs text-rose-500 font-medium mt-1.5 text-center">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#b08e4d] text-white font-semibold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Desbloquear Painel dos Noivos</span>
          </button>
        </form>

        <div className="pt-2 border-t border-gray-100 text-center text-[11px] text-gray-400">
          Acesso seguro e restrito aos anfitriões do evento
        </div>
      </div>
    </div>
  );
};
