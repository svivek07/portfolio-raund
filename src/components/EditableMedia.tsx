import React, {useRef, useState} from 'react';
import {Link2, Upload, Check, X} from 'lucide-react';
import {ArchiveColorId, ArtworkPreset} from '../types/portfolio';
import {readImageFileAsDataUrl} from '../utils/storage';

interface EditableMediaProps {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  artworkPreset?: ArtworkPreset;
  colorFamily?: ArchiveColorId;
  editMode: boolean;
  onImageChange: (newSrc: string) => void;
  className?: string;
  imgClassName?: string;
  compactControls?: boolean;
  naturalAspect?: boolean;
  imageFit?: 'cover' | 'contain';
}

const COLOR_MAP: Record<ArchiveColorId, {bg: string; fg: string; accent: string}> = {
  obsidian: {bg: '#111111', fg: '#F4F4F5', accent: '#D9232E'},
  vermilion: {bg: '#181414', fg: '#FAF9F6', accent: '#D9232E'},
  stone: {bg: '#EBE7DF', fg: '#141414', accent: '#D9232E'},
  cobalt: {bg: '#0E172A', fg: '#F8FAFC', accent: '#2563EB'},
  forest: {bg: '#13261F', fg: '#F5F5F0', accent: '#C68B2C'},
  ochre: {bg: '#231C12', fg: '#FAF7F0', accent: '#D99B26'},
};

function SwissArtworkCanvas({
  preset,
  colorFamily = 'obsidian',
  title = 'raund',
  subtitle = 'Design System',
}: {
  preset?: ArtworkPreset;
  colorFamily?: ArchiveColorId;
  title?: string;
  subtitle?: string;
}) {
  const palette = COLOR_MAP[colorFamily] || COLOR_MAP.obsidian;

  if (preset === 'circular-kinetic') {
    return (
      <div
        className="relative flex h-full w-full flex-col justify-between overflow-hidden p-6 md:p-8"
        style={{backgroundColor: palette.bg, color: palette.fg}}
      >
        <svg
          viewBox="0 0 600 450"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <circle
            cx="300"
            cy="225"
            r="168"
            fill="none"
            stroke={palette.fg}
            strokeOpacity="0.14"
            strokeWidth="1.5"
          />
          <circle
            cx="300"
            cy="225"
            r="128"
            fill="none"
            stroke={palette.accent}
            strokeWidth="2.5"
            strokeDasharray="10 8"
          />
          <circle
            cx="300"
            cy="225"
            r="84"
            fill={palette.accent}
            fillOpacity="0.92"
          />
          <circle
            cx="300"
            cy="225"
            r="34"
            fill={palette.bg}
          />
          <line
            x1="40"
            y1="225"
            x2="560"
            y2="225"
            stroke={palette.fg}
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <line
            x1="300"
            y1="30"
            x2="300"
            y2="420"
            stroke={palette.fg}
            strokeOpacity="0.18"
            strokeWidth="1"
          />
        </svg>
        <div className="relative z-10 flex items-center justify-between text-xs tracking-wide opacity-75">
          <span className="font-mono tabular-nums">FREQ. 01—08</span>
          <span>{subtitle}</span>
        </div>
        <div className="relative z-10 max-w-xs">
          <p className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
            {title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-6 md:p-8"
      style={{backgroundColor: palette.bg, color: palette.fg}}
    >
      <svg
        viewBox="0 0 600 450"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g stroke={palette.fg} strokeOpacity="0.14" strokeWidth="1">
          <line x1="150" y1="0" x2="150" y2="450" />
          <line x1="300" y1="0" x2="300" y2="450" />
          <line x1="450" y1="0" x2="450" y2="450" />
          <line x1="0" y1="150" x2="600" y2="150" />
          <line x1="0" y1="300" x2="600" y2="300" />
        </g>
        <rect
          x="300"
          y="75"
          width="150"
          height="150"
          fill={palette.accent}
          fillOpacity="0.9"
        />
        <rect
          x="150"
          y="225"
          width="150"
          height="150"
          fill={palette.fg}
          fillOpacity="0.12"
        />
        <circle
          cx="450"
          cy="300"
          r="56"
          fill="none"
          stroke={palette.fg}
          strokeWidth="2"
          strokeOpacity="0.45"
        />
      </svg>
      <div className="relative z-10 flex items-center justify-between text-xs opacity-75">
        <span className="font-mono tabular-nums">GRID 04/12</span>
        <span>{subtitle}</span>
      </div>
      <div className="relative z-10 max-w-xs">
        <p className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
          {title}
        </p>
      </div>
    </div>
  );
}

export function EditableMedia({
  src,
  alt,
  title,
  subtitle,
  artworkPreset,
  colorFamily = 'obsidian',
  editMode,
  onImageChange,
  className = '',
  imgClassName = '',
  compactControls = false,
  naturalAspect = false,
  imageFit = 'cover',
}: EditableMediaProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [isReading, setIsReading] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setIsReading(true);
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setImgError(false);
      onImageChange(dataUrl);
    } finally {
      setIsReading(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleFile(file);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const cleaned = urlDraft.trim();
    if (cleaned) {
      setImgError(false);
      onImageChange(cleaned);
    }
    setUrlDraft('');
    setShowUrlInput(false);
  };

  const showImage = Boolean(src) && !imgError;

  return (
    <div
      className={`relative overflow-hidden bg-[#F4F4F2] ${className} ${
        isDragging ? 'ring-2 ring-[#D9232E] ring-offset-2' : ''
      }`}
      onDragOver={(e) => {
        if (!editMode) return;
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (!editMode) return;
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`${
            naturalAspect
              ? 'block h-auto w-full'
              : imageFit === 'contain'
              ? 'h-full w-full object-contain'
              : 'h-full w-full object-cover'
          } ${imgClassName}`}
        />
      ) : (
        <div className={naturalAspect ? 'aspect-[16/9] w-full' : 'h-full w-full'}>
          <SwissArtworkCanvas
            preset={artworkPreset}
            colorFamily={colorFamily}
            title={title || alt}
            subtitle={subtitle}
          />
        </div>
      )}

      {editMode && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleFile(file);
              }
              e.target.value = '';
            }}
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute inset-x-3 top-3 z-20 flex flex-wrap items-center gap-1.5 ${
              compactControls ? 'justify-end' : 'justify-between'
            }`}
          >
            {!compactControls && (
              <span className="rounded bg-black/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                {isDragging
                  ? 'Drop image here'
                  : isReading
                  ? 'Processing image...'
                  : 'Drop image or replace'}
              </span>
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 rounded bg-white/95 px-2.5 py-1.5 text-xs font-medium text-[#0A0A0A] shadow-sm transition-colors hover:bg-[#D9232E] hover:text-white whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{compactControls ? 'Upload' : 'Replace Image'}</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowUrlInput((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded bg-black/80 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-black whitespace-nowrap shrink-0"
                title="Paste image URL"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>URL</span>
              </button>
            </div>
          </div>

          {showUrlInput && (
            <form
              onSubmit={handleUrlSubmit}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-3 top-14 z-30 flex items-center gap-1.5 rounded-md bg-white p-1.5 shadow-lg ring-1 ring-black/10"
            >
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="Paste https:// image URL..."
                autoFocus
                className="min-w-0 flex-1 px-2 py-1 text-xs text-[#0A0A0A] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#0A0A0A] text-white hover:bg-[#D9232E]"
                aria-label="Apply image URL"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowUrlInput(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#F4F4F2] text-[#0A0A0A] hover:bg-[#E4E4E7]"
                aria-label="Cancel image URL"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
