/**
 * Hub Music - HomePage
 * Página inicial com tendências e catálogo do backend
 * Home page with music charts and backend catalog
 *
 * @languages pt-BR / en-US
 */

import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/ui/button';
import { Skeleton } from '@/ui/skeleton';
import { ScrollArea } from '@/ui/scroll-area';
import { TrackCard } from '@/components/track/TrackCard';
import { ChipsRow } from './ChipsRow';
import { api } from '@/lib/api';
import { usePlayerStore } from '@/state/playerStore';
import type { Track } from '../../types/player';

interface HomeTrack {
  id: string;
  title: string;
  artist: string | { displayName?: string; username?: string };
  coverUrl?: string;
  audioUrl?: string;
  streamUrl?: string;
  previewUrl?: string;
  durationSeconds?: number;
  source?: Track['source'];
  explicit?: boolean;
}

interface HomeGenre {
  id: string;
  name: string;
  slug: string;
  _count?: { tracks: number };
}

function toPlayerTrack(track: HomeTrack): Track | null {
  const audioUrl = track.audioUrl || track.previewUrl;
  if (!audioUrl) return null;

  return {
    id: track.id,
    title: track.title,
    artist: typeof track.artist === 'string'
      ? track.artist
      : track.artist.displayName || track.artist.username || 'Artista desconhecido',
    audioUrl,
    streamUrl: track.streamUrl,
    previewUrl: track.previewUrl,
    durationSeconds: track.durationSeconds ?? 0,
    coverUrl: track.coverUrl,
    source: track.source,
    explicit: track.explicit,
  };
}

function TrackSection({
  title,
  tracks,
  isLoading,
  isError,
  onRetry,
  onPlay,
}: {
  title: string;
  tracks: HomeTrack[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onPlay: (track: HomeTrack) => void;
}) {
  return (
    <section className="py-4" aria-label={title}>
      <h2 className="font-bold text-text-primary text-2xl px-4 mb-3">{title}</h2>
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 px-4">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="space-y-3 rounded-lg bg-background-card p-3">
              <Skeleton className="aspect-square w-full rounded-md" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="px-4 py-6 text-text-secondary" role="alert">
          <p>Não foi possível carregar esta seção.</p>
          <Button variant="ghost" size="sm" onClick={onRetry} className="mt-2">
            Tentar novamente
          </Button>
        </div>
      ) : tracks.length === 0 ? (
        <p className="px-4 py-6 text-text-secondary">Nenhuma faixa disponível no momento.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 px-4">
          {tracks.map((track) => (
            <TrackCard
              key={track.id}
              track={track}
              onPlay={() => onPlay(track)}
              onClick={() => onPlay(track)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const play = usePlayerStore((state) => state.play);
  const brazilChart = useQuery({
    queryKey: ['home', 'chart', 'br'],
    queryFn: async () => {
      const response = await api.getMusicChart('br', 10);
      return response.data.tracks as HomeTrack[];
    },
    staleTime: 1000 * 60 * 15,
  });
  const globalChart = useQuery({
    queryKey: ['home', 'chart', 'global'],
    queryFn: async () => {
      const response = await api.getMusicChart('global', 10);
      return response.data.tracks as HomeTrack[];
    },
    staleTime: 1000 * 60 * 15,
  });
  const localTracks = useQuery({
    queryKey: ['home', 'tracks'],
    queryFn: async () => {
      const response = await api.getTracks({
        page: 1,
        limit: 10,
        visibility: 'PUBLIC',
        sortBy: 'playCount',
        sortOrder: 'desc',
      });
      return response.data.tracks as HomeTrack[];
    },
    staleTime: 1000 * 60 * 5,
  });
  const genres = useQuery({
    queryKey: ['home', 'genres'],
    queryFn: async () => {
      const response = await api.getGenres();
      return response.data.genres as HomeGenre[];
    },
    staleTime: 1000 * 60 * 60,
  });

  const playTrack = (track: HomeTrack) => {
    const playableTrack = toPlayerTrack(track);
    if (playableTrack) void play(playableTrack);
  };

  const greeting = new Date().getHours() < 12
    ? 'Bom dia'
    : new Date().getHours() < 18
      ? 'Boa tarde'
      : 'Boa noite';

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <ScrollArea className="h-full">
        <div className="px-4 py-6 space-y-6">
          <header className="px-4">
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary">{greeting}</h1>
            <p className="mt-2 text-text-secondary">Descubra o que está tocando no Brasil e no mundo.</p>
          </header>

          {genres.isError ? (
            <p className="px-4 text-sm text-text-muted" role="status">Gêneros indisponíveis no momento.</p>
          ) : genres.data && genres.data.length > 0 ? (
            <ChipsRow
              title="Gêneros"
              chips={genres.data.map((genre) => ({
                id: genre.id,
                label: genre.name,
                count: genre._count?.tracks,
              }))}
              onChipClick={(chip) => navigate(`/search/${encodeURIComponent(chip.label)}`)}
              showSeeAll
              onSeeAll={() => navigate('/search')}
            />
          ) : null}

          <TrackSection
            title="Em alta no Brasil"
            tracks={brazilChart.data ?? []}
            isLoading={brazilChart.isLoading}
            isError={brazilChart.isError}
            onRetry={() => { void brazilChart.refetch(); }}
            onPlay={playTrack}
          />

          <TrackSection
            title="Tendências mundiais"
            tracks={globalChart.data ?? []}
            isLoading={globalChart.isLoading}
            isError={globalChart.isError}
            onRetry={() => { void globalChart.refetch(); }}
            onPlay={playTrack}
          />

          <TrackSection
            title="Mais tocadas no Hub Music"
            tracks={localTracks.data ?? []}
            isLoading={localTracks.isLoading}
            isError={localTracks.isError}
            onRetry={() => { void localTracks.refetch(); }}
            onPlay={playTrack}
          />
        </div>
      </ScrollArea>
    </div>
  );
}

export default HomePage;
