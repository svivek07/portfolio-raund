import React, {useEffect, useRef, useState} from 'react';
import {Moon, Music, Sun, Upload} from 'lucide-react';
import {studioAmbientAudio} from '../utils/ambientAudio';

interface FloatingStudioDockProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  editMode: boolean;
}

const DEFAULT_STUDIO_TRACK_URL = '/assets/raund-jazzy-breeze.mp3';
const DEFAULT_STUDIO_TRACK_NAME = 'Jazzy Breeze';
const STUDIO_AUDIO_VOLUME = 0.22;
const DEFAULT_TRACK_PLAYBACK_RATE = 0.92; // ~112 BPM from original ~122 BPM

export function FloatingStudioDock({
  theme,
  onToggleTheme,
  editMode,
}: FloatingStudioDockProps) {
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [activeTrackUrl, setActiveTrackUrl] = useState<string>(
    DEFAULT_STUDIO_TRACK_URL,
  );
  const [activeTrackName, setActiveTrackName] = useState<string>(
    DEFAULT_STUDIO_TRACK_NAME,
  );
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadedBlobUrlRef = useRef<string | null>(null);
  const fadeRafRef = useRef<number | null>(null);

  const cancelFade = () => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  };

  const fadeAudioVolume = (
    audio: HTMLAudioElement,
    from: number,
    to: number,
    durationMs: number,
    onDone?: () => void,
  ) => {
    cancelFade();
    const startTime = performance.now();
    audio.volume = Math.max(0, Math.min(1, from));

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Smooth ease-out curve for natural volume swells
      const eased = 1 - Math.pow(1 - progress, 2);
      const next = from + (to - from) * eased;
      audio.volume = Math.max(0, Math.min(1, next));

      if (progress < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      } else {
        fadeRafRef.current = null;
        onDone?.();
      }
    };

    fadeRafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      cancelFade();
      studioAmbientAudio.stop();
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
      if (uploadedBlobUrlRef.current) {
        URL.revokeObjectURL(uploadedBlobUrlRef.current);
      }
    };
  }, []);

  const applyTrackTempo = (audio: HTMLAudioElement, url: string) => {
    const pitchAudio = audio as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
    };
    if ('preservesPitch' in pitchAudio) {
      pitchAudio.preservesPitch = true;
    }
    if ('webkitPreservesPitch' in pitchAudio) {
      pitchAudio.webkitPreservesPitch = true;
    }
    audio.playbackRate =
      url === DEFAULT_STUDIO_TRACK_URL ? DEFAULT_TRACK_PLAYBACK_RATE : 1.0;
  };

  const toggleMusic = async () => {
    const audio = audioElRef.current;

    if (musicPlaying) {
      setMusicPlaying(false);
      studioAmbientAudio.stop();
      if (audio && !audio.paused) {
        fadeAudioVolume(audio, audio.volume, 0, 450, () => {
          audio.pause();
        });
      }
      return;
    }

    if (audio && activeTrackUrl) {
      try {
        cancelFade();
        if (audio.getAttribute('src') !== activeTrackUrl) {
          audio.src = activeTrackUrl;
        }
        audio.loop = true;
        applyTrackTempo(audio, activeTrackUrl);
        audio.volume = 0.04;
        await audio.play();
        setMusicPlaying(true);
        fadeAudioVolume(audio, 0.04, STUDIO_AUDIO_VOLUME, 650);
        return;
      } catch {
        // Fall back to ambient synth if track playback fails
      }
    }

    await studioAmbientAudio.start();
    setMusicPlaying(true);
  };

  const handleAudioUpload = async (file: File) => {
    if (!file.type.startsWith('audio/')) return;
    cancelFade();
    studioAmbientAudio.stop();
    if (uploadedBlobUrlRef.current) {
      URL.revokeObjectURL(uploadedBlobUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    uploadedBlobUrlRef.current = url;
    setActiveTrackUrl(url);
    setActiveTrackName(file.name.replace(/\.[^/.]+$/, ''));

    const audio = audioElRef.current;
    if (audio) {
      audio.src = url;
      audio.loop = true;
      applyTrackTempo(audio, url);
      audio.volume = 0.001;
      try {
        await audio.play();
        setMusicPlaying(true);
        fadeAudioVolume(audio, 0.001, STUDIO_AUDIO_VOLUME, 1000);
      } catch {
        setMusicPlaying(false);
      }
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 sm:right-6 sm:bottom-6">
      <audio
        ref={audioElRef}
        src={activeTrackUrl}
        loop
        preload="none"
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleAudioUpload(file);
          e.target.value = '';
        }}
      />

      {/* Optional Upload Custom Track button visible only in Edit Studio mode */}
      {editMode && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title={
            activeTrackName
              ? `Active track: ${activeTrackName}. Click to replace audio.`
              : 'Upload custom background audio (.mp3 / .wav)'
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white/95 px-3 text-xs font-medium text-[#0A0A0A] shadow-lg backdrop-blur-md transition-colors hover:border-[#D9232E] hover:text-[#D9232E] dark:border-[#27272A] dark:bg-[#1C1C1F]/95 dark:text-[#F4F4F5] whitespace-nowrap shrink-0"
        >
          {activeTrackName ? (
            <Music className="h-3.5 w-3.5 text-[#D9232E]" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          <span className="max-w-[120px] truncate">
            {activeTrackName || 'Custom Audio'}
          </span>
        </button>
      )}

      {/* dzinrstudio-style 5-bar Studio Music Equalizer Button */}
      <button
        type="button"
        onClick={() => void toggleMusic()}
        aria-label={musicPlaying ? 'Pause ambient studio music' : 'Play ambient studio music'}
        aria-pressed={musicPlaying}
        title={musicPlaying ? 'Pause Studio Audio' : 'Play Studio Audio'}
        className={`group inline-flex h-10 w-10 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 ${
          musicPlaying
            ? 'border-[#D9232E]/40 bg-[#18181B] text-white dark:bg-[#27272A]'
            : 'border-black/10 bg-[#1C1C1E]/95 text-white hover:bg-[#0A0A0A] dark:border-white/10 dark:bg-[#202024]/95 dark:hover:bg-[#2C2C32]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`flex h-3.5 items-center gap-[2.5px] ${
            musicPlaying ? 'raund-eq-playing' : ''
          }`}
        >
          <span
            className={`raund-eq-bar block w-[1.75px] rounded-full transition-all duration-200 ${
              musicPlaying ? 'h-3 bg-[#D9232E]' : 'h-1.5 bg-white/90'
            }`}
          />
          <span
            className={`raund-eq-bar block w-[1.75px] rounded-full transition-all duration-200 ${
              musicPlaying ? 'h-3.5 bg-white' : 'h-1.5 bg-white/90'
            }`}
          />
          <span
            className={`raund-eq-bar block w-[1.75px] rounded-full transition-all duration-200 ${
              musicPlaying ? 'h-3 bg-white' : 'h-1.5 bg-white/90'
            }`}
          />
          <span
            className={`raund-eq-bar block w-[1.75px] rounded-full transition-all duration-200 ${
              musicPlaying ? 'h-3.5 bg-white' : 'h-1.5 bg-white/90'
            }`}
          />
          <span
            className={`raund-eq-bar block w-[1.75px] rounded-full transition-all duration-200 ${
              musicPlaying ? 'h-2.5 bg-[#D9232E]' : 'h-1.5 bg-white/90'
            }`}
          />
        </span>
      </button>

      {/* dzinrstudio-style Dark / Light Mode Toggle Button */}
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={
          theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        }
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-[#1C1C1E]/95 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[#0A0A0A] dark:border-white/10 dark:bg-[#202024]/95 dark:hover:bg-[#2C2C32]"
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4 text-white" />
        ) : (
          <Moon className="h-4 w-4 fill-white text-white" />
        )}
      </button>
    </div>
  );
}
