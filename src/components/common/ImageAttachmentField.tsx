import React, { useRef, useState } from 'react';
import { Upload, RotateCcw, AlertCircle, Link as LinkIcon, CheckCircle2, Loader2 } from 'lucide-react';
import { compressImageFileToDataUrl } from '../../utils/imageUtils';

export interface ImageAttachmentFieldProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  fallbackSrc: string;
  placeholder?: string;
  maxWidth?: number;
  maxHeight?: number;
  maxChars?: number;
  previewHeightClassName?: string;
}

export const ImageAttachmentField: React.FC<ImageAttachmentFieldProps> = ({
  label,
  value,
  onChange,
  fallbackSrc,
  placeholder = 'https://... ou anexe uma foto acima',
  maxWidth = 1200,
  maxHeight = 900,
  maxChars = 240000,
  previewHeightClassName = 'h-32',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAttachedDataUrl = Boolean(value && value.startsWith('data:image/'));
  const isDefaultImage = !value || value === fallbackSrc;
  const displaySrc = value || fallbackSrc;

  const processFile = async (file: File) => {
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file, {
        maxWidth,
        maxHeight,
        maxChars,
      });
      onChange(compressedDataUrl);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Não foi possível anexar esta imagem.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block font-semibold text-gray-700 text-xs">{label}</label>
        {isAttachedDataUrl ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
            <CheckCircle2 className="w-2.5 h-2.5" />
            <span>Imagem anexada</span>
          </span>
        ) : isDefaultImage ? (
          <span className="text-[10px] font-medium text-gray-500 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-full shrink-0">
            Padrão
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full shrink-0">
            <LinkIcon className="w-2.5 h-2.5" />
            <span>Link externo</span>
          </span>
        )}
      </div>

      {/* Preview & Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isProcessing && fileInputRef.current?.click()}
        title="Clique ou arraste uma imagem para anexar"
        className={`${previewHeightClassName} w-full rounded-xl overflow-hidden bg-gray-100 border-2 relative shadow-inner cursor-pointer group transition ${
          isDragging
            ? 'border-[#D87093] ring-2 ring-[#D87093]/30'
            : 'border-pink-100 hover:border-[#D87093]/70'
        }`}
      >
        <img
          src={displaySrc}
          alt={label}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={(e) => {
            const img = e.currentTarget as HTMLImageElement;
            if (img.src !== fallbackSrc && !img.src.endsWith(fallbackSrc)) {
              img.src = fallbackSrc;
            }
          }}
        />
        <div
          className={`absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white transition-opacity ${
            isProcessing || isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin mb-1" />
              <span className="text-[11px] font-semibold">Otimizando imagem...</span>
            </>
          ) : (
            <>
              <Upload className="w-5 h-5 mb-1" />
              <span className="text-[11px] font-semibold px-2 text-center">
                {isDragging ? 'Solte a imagem aqui' : 'Clique ou arraste uma foto'}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isProcessing}
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 min-w-[130px] px-3 py-2 rounded-lg bg-[#FFF9FA] hover:bg-pink-50 border border-pink-200 text-[#4A1521] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
        >
          {isProcessing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D87093]" />
          ) : (
            <Upload className="w-3.5 h-3.5 text-[#D87093]" />
          )}
          <span>{isProcessing ? 'Processando...' : 'Anexar Imagem'}</span>
        </button>

        {!isDefaultImage && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => {
              setErrorMsg(null);
              onChange(fallbackSrc);
            }}
            title="Restaurar imagem padrão"
            className="px-2.5 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 text-[11px] font-medium flex items-center gap-1 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Padrão</span>
          </button>
        )}
      </div>

      {/* Inline Error */}
      {errorMsg && (
        <div className="p-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-[11px] flex items-start gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Optional URL Input */}
      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">
          Ou cole o link da imagem (URL):
        </label>
        <input
          type="text"
          value={isAttachedDataUrl ? '' : value}
          onChange={(e) => {
            setErrorMsg(null);
            onChange(e.target.value);
          }}
          placeholder={
            isAttachedDataUrl
              ? 'Foto anexada do dispositivo (cole um link para substituir)'
              : placeholder
          }
          className="w-full px-3 py-1.5 text-[11px] rounded-lg border border-pink-200 font-mono bg-white focus:outline-none focus:border-[#D87093]"
        />
      </div>
    </div>
  );
};
