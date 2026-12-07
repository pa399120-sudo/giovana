import React, { useState, useEffect, useRef } from 'react';
import { useWedding } from '../../context/WeddingContext';
import { CoupleProfile } from '../../types/wedding';
import { formatWeddingDate, formatRsvpDeadline, getWeddingTargetTimestamp } from '../../utils/dateUtils';
import { 
  Palette, 
  Heart, 
  Calendar, 
  MapPin, 
  Image as ImageIcon, 
  CheckCircle2, 
  Sparkles,
  Shirt,
  Ban,
  Plus,
  Trash2,
  Lock,
  KeyRound,
  ShieldCheck,
  Eye,
  Check, 
  AlertTriangle, 
  RotateCcw, 
  Clock,
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Radio,
  ExternalLink,
  HelpCircle,
  Upload,
  AlertCircle
} from 'lucide-react';
import { weddingAudio, extractYouTubeId, AudioPlayerState } from '../../utils/audioPlayer';
import { MonogramBotanicalCrest } from '../public/BotanicalOrnaments';

export const StyleSettingsTab: React.FC = () => {
  const { profile, updateProfile, publishSite, isPublishing, setCurrentView } = useWedding();
  
  // Track if user has modified anything so polling never wipes user inputs
  const isDirtyRef = useRef(false);
  const [isDirty, setIsDirty] = useState(false);

  const [formData, setFormData] = useState<CoupleProfile>({ 
    ...profile,
    tagline: profile.tagline || 'Com grande alegria e amor, convidamos você para celebrar conosco o início do nosso para sempre.',
    receptionAddress: profile.receptionAddress || profile.ceremonyAddress || '',
    musicTitle: profile.musicTitle || 'Universo Conspirou',
    musicArtist: profile.musicArtist || 'Henrique e Juliano',
    musicUrl: profile.musicUrl || 'https://youtu.be/FpsTsW408s4?si=5XgkXk3NP2fssn3z',
    musicAutoplay: profile.musicAutoplay ?? true,
    dressCodeForbiddenPalette: profile.dressCodeForbiddenPalette || [
      { name: 'Branco / Off-White', color: '#FFFFFF', reason: 'Exclusivo da Noiva' },
      { name: 'Marfim / Champanhe', color: '#FFFDD0', reason: 'Exclusivo da Noiva' },
      { name: 'Marsala / Terracota', color: '#800020', reason: 'Reservado para as Madrinhas' },
      { name: 'Preto Total', color: '#1A1A1A', reason: 'Evitar no Altar' },
    ],
    dressCodeForbiddenNotes: profile.dressCodeForbiddenNotes || 'Pedimos com carinho a gentileza de reservar os tons de branco e champanhe exclusivamente para a noiva, e marsala para as madrinhas.'
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [uploadAudioError, setUploadAudioError] = useState<string | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = weddingAudio.subscribe((state: AudioPlayerState) => {
      setIsPlayingPreview(state.isPlaying);
      setAudioError(state.errorMessage);
    });
    return () => unsub();
  }, []);

  const musicPresets = [
    {
      title: 'Universo Conspirou',
      artist: 'Henrique e Juliano',
      url: 'https://youtu.be/FpsTsW408s4?si=5XgkXk3NP2fssn3z',
    },
    {
      title: 'A Thousand Years',
      artist: 'Christina Perri (Piano & Violoncelo)',
      url: 'https://www.youtube.com/watch?v=rtOvBOTyX00',
    },
    {
      title: "Can't Help Falling in Love",
      artist: 'Kina Grannis (Acústico Suave)',
      url: 'https://www.youtube.com/watch?v=6-wEAeNcQVw',
    },
    {
      title: 'Photograph',
      artist: 'Ed Sheeran (Orquestral Violino)',
      url: 'https://www.youtube.com/watch?v=qgmXPCX4VzU',
    },
    {
      title: 'Pra Você Guardei o Amor',
      artist: 'Nando Reis & Ana Cañas',
      url: 'https://www.youtube.com/watch?v=N6C8p33o4R0',
    },
  ];

  const handleMusicUrlChange = async (url: string) => {
    updateField('musicUrl', url);
    const ytId = extractYouTubeId(url);
    if (ytId) {
      if (ytId === 'FpsTsW408s4') {
        updateField('musicTitle', 'Universo Conspirou');
        updateField('musicArtist', 'Henrique e Juliano');
        return;
      }
      try {
        const res = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${ytId}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.title) {
            let songTitle = data.title;
            let artistName = data.author_name || '';
            if (songTitle.includes(' - ')) {
              const parts = songTitle.split(' - ');
              if (parts.length >= 2) {
                artistName = parts[0].trim();
                songTitle = parts.slice(1).join(' - ').replace(/\(.*?\)/g, '').trim();
              }
            }
            updateField('musicTitle', songTitle);
            if (artistName) updateField('musicArtist', artistName);
          }
        }
      } catch (err) {
        console.warn('Auto oembed fetch failed:', err);
      }
    }
  };

  const handleTestMusic = () => {
    if (isPlayingPreview) {
      weddingAudio.pause();
    } else {
      weddingAudio.configureTrack({
        url: formData.musicUrl,
        title: formData.musicTitle || 'Música Romântica',
        artist: formData.musicArtist || `${formData.partner1} & ${formData.partner2}`,
      });
      weddingAudio.play();
    }
  };

  const handleApplyPreset = (preset: typeof musicPresets[0]) => {
    updateField('musicTitle', preset.title);
    updateField('musicArtist', preset.artist);
    updateField('musicUrl', preset.url);
    weddingAudio.configureTrack({
      url: preset.url,
      title: preset.title,
      artist: preset.artist,
    });
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadAudioError(null);

    if (file.size > 14 * 1024 * 1024) {
      setUploadAudioError('Arquivo muito grande. O limite máximo é de 14 MB.');
      return;
    }

    setIsUploadingAudio(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Falha ao ler o arquivo de áudio.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.url) {
        throw new Error(json.error || 'Erro ao enviar áudio para o servidor.');
      }

      const cleanBaseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const nextTitle = cleanBaseTitle || formData.musicTitle || 'Música dos Noivos';
      const nextArtist = `${formData.partner1} & ${formData.partner2}`;

      updateField('musicUrl', json.url);
      updateField('musicTitle', nextTitle);
      if (!formData.musicArtist) {
        updateField('musicArtist', nextArtist);
      }

      weddingAudio.configureTrack({
        url: json.url,
        title: nextTitle,
        artist: formData.musicArtist || nextArtist,
      });
      weddingAudio.play();
    } catch (err: any) {
      setUploadAudioError(err?.message || 'Não foi possível enviar o arquivo de áudio.');
    } finally {
      setIsUploadingAudio(false);
      if (audioFileInputRef.current) {
        audioFileInputRef.current.value = '';
      }
    }
  };

  // Synchronize from server/context ONLY when the user is not actively editing
  useEffect(() => {
    if (!isDirtyRef.current) {
      setFormData(prev => ({
        ...prev,
        ...profile,
        tagline: profile.tagline || prev.tagline,
        receptionAddress: profile.receptionAddress || prev.receptionAddress,
        musicTitle: profile.musicTitle || prev.musicTitle,
        musicArtist: profile.musicArtist || prev.musicArtist,
        musicUrl: profile.musicUrl !== undefined ? profile.musicUrl : prev.musicUrl,
        musicAutoplay: profile.musicAutoplay !== undefined ? profile.musicAutoplay : prev.musicAutoplay,
        dressCodeForbiddenPalette: profile.dressCodeForbiddenPalette || prev.dressCodeForbiddenPalette,
        dressCodeForbiddenNotes: profile.dressCodeForbiddenNotes || prev.dressCodeForbiddenNotes,
      }));
    }
  }, [profile]);

  // Helper to update any field and mark as dirty
  const updateField = <K extends keyof CoupleProfile>(key: K, value: CoupleProfile[K]) => {
    isDirtyRef.current = true;
    setIsDirty(true);
    setSavedSuccess(false);
    setSaveError(null);
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  // New forbidden color state
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#D87093');
  const [newColorReason, setNewColorReason] = useState('Exclusivo da Noiva');

  const handleAddForbiddenColor = () => {
    if (!newColorName.trim()) return;
    const updated = [
      ...(formData.dressCodeForbiddenPalette || []),
      { name: newColorName.trim(), color: newColorHex, reason: newColorReason.trim() }
    ];
    updateField('dressCodeForbiddenPalette', updated);
    setNewColorName('');
    setNewColorHex('#800020');
  };

  const handleRemoveForbiddenColor = (index: number) => {
    const updated = (formData.dressCodeForbiddenPalette || []).filter((_, i) => i !== index);
    updateField('dressCodeForbiddenPalette', updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);

    try {
      // 1. Update context and disk storage via API
      const ok = await updateProfile(formData);
      
      // 2. Publish live website (without intrusive popup)
      await publishSite(formData, { showModal: false });

      if (ok) {
        isDirtyRef.current = false;
        setIsDirty(false);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 5000);
      } else {
        setSaveError('As alterações foram salvas localmente neste navegador, mas o servidor demorou para responder.');
      }
    } catch (err: any) {
      console.error('Error saving invitation:', err);
      setSaveError('Ocorreu um erro ao salvar: ' + (err?.message || 'Tente novamente.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Success Notification */}
      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-400 text-emerald-900 rounded-2xl text-xs font-semibold flex items-center justify-between gap-3 shadow-sm animate-in fade-in duration-300">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-sm">Convite Atualizado & Salvo com Sucesso! 💍</p>
              <p className="text-emerald-700 text-[11px] font-normal mt-0.5">
                Todas as alterações nos nomes, datas, locais e fotos já estão no ar na visualização pública.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('public')}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-2xs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Ver Convite</span>
          </button>
        </div>
      )}

      {/* Error Notification */}
      {saveError && (
        <div className="p-4 bg-rose-50 border border-rose-300 text-rose-900 rounded-2xl text-xs font-semibold flex items-center gap-2 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Unsaved changes indicator */}
      {isDirty && !savedSuccess && (
        <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl text-xs font-medium flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Você fez alterações no formulário que ainda não foram salvas.</span>
          </div>
          <span className="text-[11px] font-bold text-amber-700">Clique em "Salvar Alterações" abaixo</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* ======================================================== */}
        {/* 1. DADOS DOS NOIVOS & DATAS                              */}
        {/* ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-pink-100">
            <div className="flex items-center gap-2 text-[#D87093]">
              <Heart className="w-5 h-5" />
              <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                Dados dos Noivos & Data do Casamento
              </h3>
            </div>
            <span className="text-[11px] text-gray-400">Campos obrigatórios com *</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Nome do(a) Noivo(a) 1 *</label>
              <input
                type="text"
                required
                value={formData.partner1}
                onChange={e => updateField('partner1', e.target.value)}
                placeholder="Ex: Giovana"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Nome do(a) Noivo(a) 2 *</label>
              <input
                type="text"
                required
                value={formData.partner2}
                onChange={e => updateField('partner2', e.target.value)}
                placeholder="Ex: Alex"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Monograma / Iniciais</label>
              <input
                type="text"
                value={formData.monogram}
                onChange={e => updateField('monogram', e.target.value)}
                placeholder="Ex: I & M"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#D87093]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Frase de Abertura / Subtítulo do Convite</label>
            <input
              type="text"
              value={formData.tagline || ''}
              onChange={e => updateField('tagline', e.target.value)}
              placeholder="Ex: Com grande alegria e amor, convidamos você para celebrar conosco nosso casamento."
              className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Data do Casamento (Contagem Regressiva)</label>
              <input
                type="text"
                value={formData.weddingDate}
                onChange={e => updateField('weddingDate', e.target.value)}
                placeholder="Ex: 2026-10-24T16:30 ou 24/10/2026"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 font-mono"
              />
              {(() => {
                const previewTimestamp = getWeddingTargetTimestamp(formData.weddingDate, formData.ceremonyTime);
                const diffMs = previewTimestamp - Date.now();
                const previewDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
                const previewHours = Math.max(0, Math.floor((diffMs / (1000 * 60 * 60)) % 24));
                const isTargetPast = diffMs <= 0;
                return (
                  <div className="mt-1.5 p-2 bg-pink-50/70 border border-pink-100 rounded-lg text-[11px] text-[#4A1521] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#D87093]" />
                      <span>No Convite: <strong>{formatWeddingDate(formData.weddingDate)}</strong> às <strong>{formData.ceremonyTime || '16:30'}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {isTargetPast ? '🎉 O grande dia já chegou ou é hoje!' : `⏳ Contagem Regressiva ativa: faltam ${previewDays} dias e ${previewHours} horas`}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Data Limite de Confirmação (RSVP)</label>
              <input
                type="text"
                value={formData.rsvpDeadline}
                onChange={e => updateField('rsvpDeadline', e.target.value)}
                placeholder="Ex: 2026-09-24 ou 24/09/2026"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 font-mono"
              />
              <div className="mt-1.5 p-2 bg-amber-50/70 border border-amber-100 rounded-lg text-[11px] text-amber-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>No Convite: <strong>{formatRsvpDeadline(formData.rsvpDeadline)}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 2. NOSSA HISTÓRIA                                        */}
        {/* ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-pink-100 text-[#C5A059]">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
              Nossa História
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Título da Seção</label>
              <input
                type="text"
                value={formData.ourStoryTitle}
                onChange={e => updateField('ourStoryTitle', e.target.value)}
                placeholder="Ex: O destino nos uniu sob as estrelas"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Texto Narrativo da História</label>
              <textarea
                rows={4}
                value={formData.ourStoryText}
                onChange={e => updateField('ourStoryText', e.target.value)}
                placeholder="Escreva como vocês se conheceram e o significado desse momento..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 3. CERIMÔNIA & FESTA                                     */}
        {/* ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-pink-100 text-[#D87093]">
            <MapPin className="w-5 h-5" />
            <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
              Cerimônia & Festa
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Local da Cerimônia</label>
              <input
                type="text"
                value={formData.ceremonyVenue}
                onChange={e => updateField('ceremonyVenue', e.target.value)}
                placeholder="Ex: Capela dos Vinhedos & Jardins da Serra"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Horário da Cerimônia</label>
              <input
                type="text"
                value={formData.ceremonyTime}
                onChange={e => updateField('ceremonyTime', e.target.value)}
                placeholder="Ex: 16:30"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-gray-700 mb-1">Endereço Completo da Cerimônia</label>
              <input
                type="text"
                value={formData.ceremonyAddress}
                onChange={e => updateField('ceremonyAddress', e.target.value)}
                placeholder="Ex: Estrada do Sol Nascente, 1500 - Vale dos Cristais, Serra da Cantareira - SP"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Local da Recepção / Festa</label>
              <input
                type="text"
                value={formData.receptionVenue}
                onChange={e => updateField('receptionVenue', e.target.value)}
                placeholder="Ex: Espaço Villa Della Spina (Salão de Vidro)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Horário da Recepção</label>
              <input
                type="text"
                value={formData.receptionTime}
                onChange={e => updateField('receptionTime', e.target.value)}
                placeholder="Ex: 18:00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-gray-700 mb-1">Endereço da Recepção</label>
              <input
                type="text"
                value={formData.receptionAddress || ''}
                onChange={e => updateField('receptionAddress', e.target.value)}
                placeholder="Ex: Mesmo local da cerimônia (acesso pelo pórtico das cerejeiras)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 4. PAPELARIA & LAYOUT DO CONVITE (SEM FOTOS)             */}
        {/* ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-pink-100">
            <div className="flex items-center gap-2 text-[#8C6D3F]">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-serif text-lg font-bold text-[#2E1E16]">
                Identidade Visual &amp; Papelaria Copo-de-Leite (Sem Fotos)
              </h3>
            </div>
            <span className="text-[11px] font-medium text-emerald-700">
              Papelaria Marfim Ativa
            </span>
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] text-[#2E1E16] p-6 border border-[#DFD3C3] flex flex-col sm:flex-row items-center gap-6">
            <div className="shrink-0 scale-90">
              <MonogramBotanicalCrest monogram={formData.monogram || 'G & A'} />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <p className="font-sans text-[11px] tracking-[0.2em] text-[#8C6D3F] uppercase font-semibold">
                Arte Exclusiva Sem Fotos dos Noivos
              </p>
              <h4 className="font-script text-4xl text-[#2E1E16] leading-none">
                {formData.partner1} &amp; {formData.partner2}
              </h4>
              <p className="text-xs text-[#5C4435] leading-relaxed max-w-xl">
                O convite público utiliza papelaria marfim texturizada com lírios Copo-de-Leite em aquarela, tipografia caligráfica e detalhes em dourado envelhecido com ilustrações botânicas exclusivas em todas as seções.
              </p>
              <p className="text-[11px] text-[#8C6D3F]">
                Qualquer edição nos nomes, data, horário, local, frase de abertura ou cores a evitar atualiza o convite automaticamente.
              </p>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 5. DRESS CODE & PALETA DE CORES PROIBIDAS                */}
        {/* ======================================================== */}
        <div className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-pink-100 text-[#C5A059]">
            <Shirt className="w-5 h-5" />
            <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
              Código de Vestimenta (Dress Code) & Cores a Evitar
            </h3>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Estilo do Traje</label>
              <input
                type="text"
                value={formData.dressCode}
                onChange={e => updateField('dressCode', e.target.value)}
                placeholder="Ex: Passeio Completo / Traje Social / Esporte Fino"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Recomendações e Instruções aos Convidados</label>
              <textarea
                rows={2}
                value={formData.dressCodeDescription}
                onChange={e => updateField('dressCodeDescription', e.target.value)}
                placeholder="Ex: Sugerimos tons suaves e tecidos fluidos. Salto bloco recomendado para o gramado."
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
              />
            </div>

            {/* SEÇÃO DE CORES PROIBIDAS / RESERVADAS */}
            <div className="pt-4 border-t border-pink-100 space-y-4">
              <div>
                <div className="flex items-center gap-1.5 font-bold text-[#8A2644]">
                  <Ban className="w-4 h-4 text-[#D87093]" />
                  <span>Cores que NÃO Podem Ir / Cores Reservadas</span>
                </div>
                <p className="text-[11px] text-gray-500 font-light mt-0.5">
                  Configure as cores restritas aos convidados (ex: branco exclusivo da noiva, marsala das madrinhas, etc.).
                </p>
              </div>

              {/* Lista de Cores Proibidas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(formData.dressCodeForbiddenPalette || []).map((item, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-rose-50/50 border border-rose-200/80"
                  >
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-7 h-7 rounded-full border-2 border-white shadow-2xs shrink-0" 
                        style={{ backgroundColor: item.color }} 
                      />
                      <div>
                        <span className="font-semibold text-gray-800 block text-xs">{item.name}</span>
                        <span className="text-[10px] text-[#8A2644] font-medium">{item.reason}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveForbiddenColor(idx)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-white rounded-lg transition cursor-pointer"
                      title="Remover cor restrita"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Adicionar Nova Cor Proibida */}
              <div className="bg-[#FFF9FA] p-3.5 rounded-xl border border-pink-200 space-y-2.5">
                <span className="font-semibold text-gray-700 block text-[11px]">
                  + Adicionar Nova Cor Restrita / A Evitar:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-1 flex items-center justify-center">
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={e => setNewColorHex(e.target.value)}
                      className="w-9 h-9 p-0 border border-gray-300 rounded-lg cursor-pointer bg-white"
                      title="Escolher cor"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      placeholder="Nome da cor (Ex: Verde Oliva)"
                      value={newColorName}
                      onChange={e => setNewColorName(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      placeholder="Motivo (Ex: Exclusivo da Noiva)"
                      value={newColorReason}
                      onChange={e => setNewColorReason(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      onClick={handleAddForbiddenColor}
                      className="w-full py-2 px-3 bg-[#D87093] hover:bg-[#c25e80] text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-1 shadow-2xs transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Nota Explicativa */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Mensagem / Observação Carinhosa sobre as Cores
                </label>
                <textarea
                  rows={2}
                  value={formData.dressCodeForbiddenNotes || ''}
                  onChange={e => updateField('dressCodeForbiddenNotes', e.target.value)}
                  placeholder="Ex: Pedimos com carinho a gentileza de reservar tons de branco para a noiva..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200"
                />
              </div>

            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 6. MÚSICA PERSONALIZADA DO CONVITE                       */}
        {/* ======================================================== */}
        <div id="trilha-sonora" className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-pink-100">
            <div className="flex items-center gap-2 text-[#C5A059]">
              <Music className="w-5 h-5 text-[#D87093]" />
              <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                Música Personalizada do Convite (Toca ao Abrir)
              </h3>
            </div>
            
            {/* Quick Test Button */}
            <button
              type="button"
              onClick={handleTestMusic}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs ${
                isPlayingPreview
                  ? 'bg-gradient-to-r from-[#C5A059] to-[#D87093] text-white shadow-md animate-pulse'
                  : 'bg-rose-50 hover:bg-rose-100 text-[#8A2644] border border-rose-200'
              }`}
            >
              {isPlayingPreview ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pausar Teste</span>
                  <span className="flex gap-0.5 items-end h-3 pl-1">
                    <span className="w-0.5 bg-white h-2 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-0.5 bg-white h-3 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-0.5 bg-white h-1.5 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#D87093]" />
                  <span>Testar Música Agora</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-gray-600 leading-relaxed">
            Defina exatamente a música que os convidados vão ouvir ao abrir o convite. Cole um link do <strong>YouTube</strong>, link direto <strong>MP3/M4A/WAV</strong>, <strong>Google Drive</strong>, <strong>Dropbox</strong>, ou envie o <strong>arquivo de áudio diretamente do seu computador/celular</strong> (sem nenhuma melodia automática substituta).
          </p>

          {/* Autoplay Toggle */}
          <div className="bg-[#FFF9FA] border border-pink-200/80 rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <label htmlFor="musicAutoplayToggle" className="text-xs font-bold text-[#3A1C24] cursor-pointer block">
                Tocar música automaticamente ao abrir o convite
              </label>
              <p className="text-[11px] text-gray-500">
                Quando ativado, a sua música inicia automaticamente ao abrir o convite ou no primeiro toque na tela.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                id="musicAutoplayToggle"
                type="checkbox"
                checked={formData.musicAutoplay !== false}
                onChange={e => updateField('musicAutoplay', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D87093]" />
            </label>
          </div>

          {/* Direct MP3 / M4A File Upload */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-emerald-950">
                Opção Mais Confiável: Enviar Arquivo de Música (.MP3, .M4A, .WAV)
              </p>
              <p className="text-[11px] text-emerald-800/80">
                Garante reprodução instantânea da música exata sem bloqueios do YouTube (até 14 MB).
              </p>
            </div>
            <div className="shrink-0">
              <input
                ref={audioFileInputRef}
                type="file"
                accept=".mp3,.m4a,.wav,.ogg,.aac,.webm,audio/*"
                onChange={handleAudioFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploadingAudio}
                onClick={() => audioFileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 transition shadow-xs cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingAudio ? 'Enviando Áudio...' : 'Enviar Arquivo MP3 / Áudio'}</span>
              </button>
            </div>
          </div>

          {uploadAudioError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{uploadAudioError}</span>
            </div>
          )}

          {audioError && (
            <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{audioError}</p>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Se o dono do vídeo no YouTube bloqueou reprodução incorporada, escolha outro vídeo (ex: versão lyric/cover) ou use o botão "Enviar Arquivo MP3 / Áudio" acima.
                </p>
              </div>
            </div>
          )}

          {/* Music URL Input & Badge */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-gray-700">
                Link da Música (YouTube, MP3 Direto, Drive, Dropbox ou Arquivo Enviado)
              </label>
              {formData.musicUrl ? (
                extractYouTubeId(formData.musicUrl) ? (
                  <span className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    Link YouTube Reconhecido
                  </span>
                ) : formData.musicUrl.startsWith('/uploads/') ? (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Arquivo MP3 Hospedado
                  </span>
                ) : formData.musicUrl.includes('drive.google.com') ? (
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    Google Drive Stream
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Link de Áudio Direto
                  </span>
                )
              ) : (
                <span className="text-[10px] font-medium text-gray-500 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-full">
                  Nenhuma música configurada
                </span>
              )}
            </div>

            <div className="relative">
              <input
                type="text"
                value={formData.musicUrl || ''}
                onChange={e => handleMusicUrlChange(e.target.value)}
                placeholder="Ex: https://youtu.be/... ou /uploads/minha-musica.mp3"
                className="w-full px-3.5 py-2.5 pr-9 rounded-xl border border-pink-200 focus:outline-none focus:border-[#C5A059] text-xs font-mono"
              />
              {formData.musicUrl && (
                <button
                  type="button"
                  onClick={() => {
                    updateField('musicUrl', '');
                    updateField('musicTitle', '');
                    updateField('musicArtist', '');
                  }}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
                  title="Limpar link"
                >
                  ✕
                </button>
              )}
            </div>
            <p className="text-[11px] text-gray-400">
              Dica: Após escolher ou enviar a música, clique em "Salvar Alterações do Convite" no final da página para sincronizar em todos os computadores.
            </p>

            {/* Live Interactive Preview for YouTube */}
            {formData.musicUrl && extractYouTubeId(formData.musicUrl) && (
              <div className="pt-2">
                <span className="text-[11px] font-semibold text-gray-700 block mb-1">
                  Prévia do Vídeo do YouTube Selecionado:
                </span>
                <div className="rounded-xl overflow-hidden border border-pink-200 bg-black aspect-video max-w-sm shadow-sm">
                  <iframe
                    title="Prévia do YouTube"
                    src={`https://www.youtube.com/embed/${extractYouTubeId(formData.musicUrl)}?playsinline=1&rel=0`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </div>

          {/* Song Title and Artist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Nome da Música (Exibida no Convite)
              </label>
              <input
                type="text"
                value={formData.musicTitle || ''}
                onChange={e => updateField('musicTitle', e.target.value)}
                placeholder="Ex: A Thousand Years"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#C5A059] text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Artista / Intérprete
              </label>
              <input
                type="text"
                value={formData.musicArtist || ''}
                onChange={e => updateField('musicArtist', e.target.value)}
                placeholder="Ex: Christina Perri"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#C5A059] text-xs"
              />
            </div>
          </div>

          {/* Quick Presets */}
          <div className="pt-2">
            <span className="block text-xs font-semibold text-gray-700 mb-2">
              Ou escolha uma destas músicas românticas recomendadas:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {musicPresets.map((preset, idx) => {
                const isSelected = formData.musicTitle === preset.title;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className={`p-3 text-left rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-rose-50 border-[#D87093] ring-1 ring-[#D87093]/40 shadow-xs'
                        : 'bg-white hover:bg-pink-50/50 border-pink-200/70'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-semibold text-xs text-[#3A1C24] truncate">
                        {preset.title}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#D87093] shrink-0" />
                      )}
                    </div>
                    <span className="text-[10px] text-gray-500 truncate mt-0.5">
                      {preset.artist}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* ======================================================== */}
        {/* 7. SEGURANÇA & PIN DE ACESSO DOS NOIVOS                  */}
        {/* ======================================================== */}
        <div id="seguranca-pin" className="bg-white rounded-2xl border border-[#FCE4EC] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-pink-100">
            <div className="flex items-center gap-2 text-[#C5A059]">
              <Lock className="w-5 h-5" />
              <h3 className="font-serif text-lg font-bold text-[#3A1C24]">
                Segurança do Painel & PIN de Acesso dos Noivos
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              PIN Ativo
            </span>
          </div>

          <p className="text-xs text-gray-500 leading-relaxed">
            Este PIN protege o acesso administrativo ao Painel dos Noivos quando você ou seu par clica em <strong>"Acesso dos Noivos"</strong>. Convidados com links de convite não conseguem acessar este painel sem este código.
          </p>

          <div className="bg-[#FFF9FA] border border-pink-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                PIN de Acesso dos Noivos (4 a 8 dígitos)
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={8}
                  value={formData.adminPin || '2026'}
                  onChange={e => updateField('adminPin', e.target.value)}
                  placeholder="Ex: 2026"
                  className="w-full font-mono text-base tracking-widest px-3.5 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:border-[#C5A059] bg-white font-bold text-[#3A1C24]"
                />
                <KeyRound className="w-4 h-4 text-[#C5A059] absolute right-3.5 top-3" />
              </div>
              <span className="text-[10px] text-gray-400 mt-1 block">
                PIN padrão inicial: 2026. Digite o seu novo PIN personalizado aqui e clique em salvar.
              </span>
            </div>

            <div className="text-xs text-gray-600 space-y-1 bg-white p-3.5 rounded-xl border border-pink-100 shadow-2xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#4A1521]">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Proteção dos Noivos</span>
              </div>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Ao alterar o PIN e clicar em <strong>"Salvar Alterações do Convite"</strong>, a nova senha entrará em vigor imediatamente para todos os acessos futuros.
              </p>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* SUBMIT BUTTON BAR (STICKY OR PROMINENT)                  */}
        {/* ======================================================== */}
        <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="submit"
            disabled={isSaving || isPublishing}
            className="flex-1 sm:flex-none px-8 py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:opacity-95 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition cursor-pointer text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 disabled:opacity-60"
          >
            <Check className={`w-4 h-4 ${isSaving ? 'animate-pulse' : ''}`} />
            <span>{isSaving ? 'Salvando Alterações...' : 'Salvar Alterações do Convite'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('public')}
            className="px-6 py-4 bg-white border border-pink-200 hover:bg-pink-50 text-[#3A1C24] font-semibold rounded-2xl text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
          >
            <Eye className="w-4 h-4 text-[#C5A059]" />
            <span>Visualizar Convite Online</span>
          </button>
        </div>

      </form>
    </div>
  );
};
