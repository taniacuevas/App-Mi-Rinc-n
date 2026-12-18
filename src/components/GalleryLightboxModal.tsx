import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MediaGalleryItem } from '../types';
import { MediaArtwork } from './MediaArtwork';

interface GalleryLightboxModalProps {
  kind: 'movie' | 'book' | 'game';
  items: MediaGalleryItem[];
  activeIndex: number;
  titlePrefix: string;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

export function GalleryLightboxModal({
  kind,
  items,
  activeIndex,
  titlePrefix,
  onSelectIndex,
  onClose,
}: GalleryLightboxModalProps) {
  const current = items[activeIndex];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
      if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visor de imagen a pantalla completa: ${current.label}`}
      className="fixed inset-0 z-[70] flex flex-col bg-[#0A0510]/95 p-4 backdrop-blur-md sm:p-6"
    >
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-pink-300 truncate">{titlePrefix}</p>
          <p className="font-display text-base font-bold text-white truncate sm:text-lg">
            {current.label} · {activeIndex + 1} / {items.length}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar pantalla completa"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#46305E] bg-[#1E1329] text-white hover:border-pink-400"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative mx-auto my-4 flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center">
        <button
          type="button"
          onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
          aria-label="Imagen anterior"
          className="absolute left-2 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#46305E] bg-[#130B1A]/85 text-white hover:border-pink-400 sm:left-4"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="h-full max-h-[70vh] w-full overflow-hidden rounded-3xl border border-[#3A274F] bg-[#140C1D]">
          <MediaArtwork
            kind={kind}
            title={current.label}
            subtitle={current.caption}
            imageUrl={current.imageUrl}
            artworkVariant={current.artworkVariant}
            palette={current.palette}
            className="h-full w-full"
            imgClassName="object-contain bg-[#0E0715]"
          />
        </div>

        <button
          type="button"
          onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
          aria-label="Imagen siguiente"
          className="absolute right-2 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#46305E] bg-[#130B1A]/85 text-white hover:border-pink-400 sm:right-4"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-3">
        <p className="text-center text-xs text-[#D7C9E6] sm:text-sm">{current.caption}</p>
        <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              aria-label={`Ver ${item.label}`}
              aria-pressed={idx === activeIndex}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border transition-all ${
                idx === activeIndex
                  ? 'border-pink-400 ring-2 ring-pink-400/50'
                  : 'border-[#3A274F] opacity-65 hover:opacity-100'
              }`}
            >
              <MediaArtwork
                kind={kind}
                title={item.label}
                imageUrl={item.imageUrl}
                artworkVariant={item.artworkVariant}
                palette={item.palette}
                compactFallback
                className="h-full w-full"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
