/**
 * Hub Music - TrackCard
 * Card de faixa para visualização em grade
 * Track card for grid view
 *
 * @languages pt-BR / en-US
 */

import { cn } from '@/lib/utils';
import { artistName, formatDuration, formatNumber } from '@/lib/utils';
import { Play, Pause, Heart, Plus, MoreHorizontal, Music, Clock, Share2, Trash2 } from 'lucide-react';
import { Button } from '@/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/ui/dropdown-menu';
import { usePlayerStore } from '@/state/playerStore';

interface TrackCardProps {
  track: any;
  variant?: 'default' | 'compact';
  onPlay?: () => void;
  onClick?: () => void;
  showArtist?: boolean;
}

export function TrackCard({ track, variant = 'default', onPlay, onClick, showArtist = true }: TrackCardProps) {
  const { queue, currentTrack, isPlaying } = usePlayerStore();
  const isInQueue = queue.some((q) => q.track.id === track.id);
  const isCurrentTrack = currentTrack?.id === track.id;
  const isCurrentAndPlaying = isCurrentTrack && isPlaying;

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlay?.();
  };

  const handleClick = (e: React.MouseEvent) => {
    if (e.currentTarget === e.target || (e.target as HTMLElement).closest('button')) return;
    onClick?.();
  };

  return (
    <article
      className={cn(
        'group relative bg-background-card rounded-lg transition-colors duration-200 hover:bg-background-hover cursor-pointer',
        variant === 'compact' ? 'p-2' : 'p-3'
      )}
      onClick={handleClick}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
    >
      {/* Cover */}
      <div className="relative aspect-square rounded-md overflow-hidden mb-3 shadow-lg">
        {track.coverUrl ? (
          <img src={track.coverUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full bg-background-tertiary flex items-center justify-center">
            <Music className={cn('text-text-muted', variant === 'compact' ? 'w-8 h-8' : 'w-12 h-12')} />
          </div>
        )}

        {/* Play button */}
        <Button
          onClick={handlePlayClick}
          className={cn(
            'absolute bottom-2 right-2 rounded-full bg-primary text-black p-0 shadow-xl',
            'opacity-100 translate-y-0 sm:opacity-0 sm:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0',
            'transition-all duration-200 hover:scale-105 hover:bg-primary-light',
            variant === 'compact' ? 'w-9 h-9' : 'w-12 h-12'
          )}
          aria-label={isCurrentAndPlaying ? 'Pausar' : 'Reproduzir'}
        >
          {isCurrentAndPlaying ? (
            <Pause className={cn(variant === 'compact' ? 'w-4 h-4' : 'w-5 h-5')} />
          ) : (
            <Play className={cn('ml-0.5', variant === 'compact' ? 'w-4 h-4' : 'w-5 h-5')} />
          )}
        </Button>
      </div>

      {/* Track Info */}
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <h3
            className={cn(
              'font-semibold truncate',
              variant === 'compact' ? 'text-sm' : 'text-base',
              isCurrentTrack && 'text-primary'
            )}
            title={track.title}
          >
            {track.title}
          </h3>
          {track.explicit && (
            <span className="flex-shrink-0 text-[9px] font-bold bg-text-muted/60 text-black rounded-sm px-1 leading-4">E</span>
          )}
        </div>
        {showArtist && track.artist && (
          <p
            className={cn('text-text-secondary truncate', variant === 'compact' ? 'text-xs' : 'text-sm')}
            title={artistName(track.artist)}
          >
            {artistName(track.artist)}
          </p>
        )}
      </div>

      {/* Actions menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 p-1 bg-black/60 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mais opções"
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onPlay}>
            <Play className="w-4 h-4 mr-2" /> {isCurrentTrack ? 'Tocando agora' : 'Reproduzir'}
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Heart className={cn('w-4 h-4 mr-2', track.userLiked && 'fill-current text-error')} />
            {track.userLiked ? 'Descurtir' : 'Curtir'}
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Plus className="w-4 h-4 mr-2" /> Adicionar à fila
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Music className="w-4 h-4 mr-2" /> Ir para o álbum
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <Share2 className="w-4 h-4 mr-2" /> Compartilhar
          </DropdownMenuItem>
          <DropdownMenuItem className="text-error">
            <Trash2 className="w-4 h-4 mr-2" /> Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </article>
  );
}
