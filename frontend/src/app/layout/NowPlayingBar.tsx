/**
 * Hub Music - NowPlayingBar
 * Barra de reprodução persistente (bottom bar), estilo Spotify
 * Persistent playback bar (bottom bar), Spotify style
 *
 * @languages pt-BR / en-US
 */

import { useEffect } from 'react';
import { cn, formatDuration } from '@/lib/utils';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Volume2,
  VolumeX,
  ListMusic,
  Maximize2,
  Music,
} from 'lucide-react';
import { Button } from '@/ui/button';
import { usePlayerStore } from '@/state/playerStore';
import { useUIStore } from '@/state/uiStore';

export function NowPlayingBar() {
  const {
    currentTrack,
    isPlaying,
    position,
    duration,
    volume,
    shuffle,
    repeatMode,
    queue,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    toggleQueuePanel,
    togglePip,
    queuePanelOpen,
  } = usePlayerStore();

  const { addToast } = useUIStore();

  const isMuted = volume === 0;
  const queueLength = queue.length;
  const progressPercent = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight':
          if (e.ctrlKey || e.metaKey) seek(position + 5);
          else next();
          break;
        case 'ArrowLeft':
          if (e.ctrlKey || e.metaKey) seek(position - 5);
          else previous();
          break;
        case 'ArrowUp':
          e.preventDefault();
          setVolume(Math.min(1, volume + 0.1));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setVolume(Math.max(0, volume - 0.1));
          break;
        case 'm':
          setVolume(isMuted ? 0.8 : 0);
          break;
        case 's':
          toggleShuffle();
          addToast({ id: Date.now().toString(), content: shuffle ? 'Aleatório desativado' : 'Aleatório ativado', type: 'info' });
          break;
        case 'r':
          toggleRepeat();
          const modes = { off: 'Repetir desativado', all: 'Repetir tudo', one: 'Repetir uma' };
          addToast({ id: Date.now().toString(), content: modes[repeatMode === 'off' ? 'all' : repeatMode === 'all' ? 'one' : 'off'], type: 'info' });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, next, previous, seek, setVolume, volume, isMuted, toggleShuffle, toggleRepeat, repeatMode, shuffle, addToast]);

  if (!currentTrack && queueLength === 0) {
    return null;
  }

  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seek(percent * duration);
  };

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 h-[72px] bg-black border-t border-[#282828] px-3 lg:px-4 flex items-center gap-3"
      role="region"
      aria-label="Player de música"
    >
      {/* Track info (30%) */}
      <div className="flex items-center gap-3 flex-1 min-w-0 md:w-[30%] md:flex-none">
        {currentTrack ? (
          <>
            <div className="relative w-14 h-14 flex-shrink-0 rounded overflow-hidden bg-background-tertiary">
              {currentTrack.coverUrl ? (
                <img src={currentTrack.coverUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Music className="w-5 h-5 text-text-muted" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className={cn('text-sm font-medium truncate', isPlaying ? 'text-primary' : 'text-text-primary')}>
                {currentTrack.title}
              </p>
              <p className="text-xs text-text-secondary truncate">{currentTrack.artist}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={cn('hidden sm:flex flex-shrink-0', currentTrack.userLiked && 'text-primary')}
              onClick={() => {}}
              aria-label={currentTrack.userLiked ? 'Descurtir' : 'Curtir'}
              aria-pressed={currentTrack.userLiked}
            >
              <Heart className={cn('w-4 h-4', currentTrack.userLiked && 'fill-current')} />
            </Button>
          </>
        ) : (
          <div className="w-14 h-14 flex-shrink-0 rounded bg-background-tertiary" />
        )}
      </div>

      {/* Controls and progress (40%) */}
      <div className="flex flex-col items-center gap-1.5 flex-shrink-0 mx-auto md:flex-1 md:max-w-[40%]">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleShuffle}
            className={cn('hidden sm:block p-1 transition-colors', shuffle ? 'text-primary' : 'text-text-secondary hover:text-text-primary')}
            aria-label="Aleatório"
            aria-pressed={shuffle}
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            onClick={previous}
            className="p-1 text-text-secondary hover:text-text-primary transition-colors disabled:opacity-40"
            aria-label="Anterior"
            disabled={queueLength === 0}
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
            aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>
          <button
            onClick={next}
            className="p-1 text-text-secondary hover:text-text-primary transition-colors disabled:opacity-40"
            aria-label="Próxima"
            disabled={queueLength === 0}
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            onClick={toggleRepeat}
            className={cn('hidden sm:block p-1 transition-colors relative', repeatMode !== 'off' ? 'text-primary' : 'text-text-secondary hover:text-text-primary')}
            aria-label={repeatMode === 'off' ? 'Repetir desativado' : repeatMode === 'all' ? 'Repetir tudo' : 'Repetir uma'}
            aria-pressed={repeatMode !== 'off'}
          >
            <Repeat className="w-4 h-4" />
            {repeatMode === 'one' && (
              <span className="absolute -top-1 -right-1 text-[9px] font-bold text-primary">1</span>
            )}
          </button>
        </div>

        <div className="hidden md:flex w-full items-center gap-2">
          <span className="text-[11px] text-text-muted font-mono w-9 text-right tabular-nums">
            {formatDuration(position)}
          </span>
          <div
            className="group relative flex-1 h-2 flex items-center cursor-pointer"
            onClick={handleSeekClick}
            role="slider"
            tabIndex={0}
            aria-label="Progresso"
            aria-valuemin={0}
            aria-valuemax={duration}
            aria-valuenow={position}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') seek(Math.max(0, position - 5));
              if (e.key === 'ArrowRight') seek(Math.min(duration, position + 5));
            }}
          >
            <div className="h-1 w-full rounded-full bg-[#4d4d4d]">
              <div
                className="h-1 rounded-full bg-white group-hover:bg-primary transition-colors"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          <span className="text-[11px] text-text-muted font-mono w-9 tabular-nums">
            {formatDuration(duration)}
          </span>
        </div>
      </div>

      {/* Volume and extras (30%) */}
      <div className="hidden md:flex items-center justify-end gap-2 w-[30%] min-w-0">
        <button
          onClick={toggleQueuePanel}
          className={cn('p-2 transition-colors', queuePanelOpen ? 'text-primary' : 'text-text-secondary hover:text-text-primary')}
          aria-label="Fila de reprodução"
          aria-expanded={queuePanelOpen}
          aria-controls="queue-panel"
        >
          <ListMusic className="w-4 h-4" />
        </button>
        <button
          onClick={togglePip}
          className="p-2 text-text-secondary hover:text-text-primary transition-colors"
          aria-label="Mini player flutuante"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 ml-1">
          <button
            onClick={() => setVolume(isMuted ? 0.8 : 0)}
            className="p-2 text-text-secondary hover:text-text-primary transition-colors"
            aria-label={isMuted ? 'Ativar som' : 'Mutar'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-24 h-1 accent-primary cursor-pointer"
            aria-label="Volume"
          />
        </div>
      </div>
    </div>
  );
}
