/**
 * Hub Music - SearchResultsPage
 * Página de resultados de busca com abas por tipo
 * Search results page with type-separated tabs
 *
 * @languages pt-BR / en-US
 */

import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, X, ChevronRight, Music, User, ListMusic, Mic, Loader2, Disc } from 'lucide-react';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/ui/tabs';
import { ScrollArea } from '@/ui/scroll-area';
import { Badge } from '@/ui/badge';
import { TrackCard } from '@/components/track/TrackCard';
import { TrackRow } from '@/components/track/TrackRow';
import { ArtistCard } from '@/components/artist/ArtistCard';
import { AlbumCard } from '@/components/album/AlbumCard';
import { AlbumRow } from '@/components/album/AlbumRow';
import { PlaylistCard } from '@/components/playlist/PlaylistCard';
import { PlaylistRow } from '@/components/playlist/PlaylistRow';
import { TrackSkeleton } from '@/components/track/TrackSkeleton';
import { ArtistSkeleton } from '@/components/artist/ArtistSkeleton';
import { AlbumSkeleton } from '@/components/album/AlbumSkeleton';
import { PlaylistSkeleton } from '@/components/playlist/PlaylistSkeleton';
import { EmptyState } from '@/common/EmptyState';
import { useSearchStore } from '@/state/searchStore';
import { useLibraryStore } from '@/state/libraryStore';
import { usePlayerStore } from '@/state/playerStore';
import { api } from '@/lib/api';

type SearchTab = 'all' | 'tracks' | 'artists' | 'albums' | 'playlists' | 'shows';

const TABS: { id: SearchTab; label: string; icon: React.ReactNode; count?: number }[] = [
  { id: 'all', label: 'Todos', icon: <Search className="w-4 h-4" /> },
  { id: 'tracks', label: 'Músicas', icon: <Music className="w-4 h-4" /> },
  { id: 'artists', label: 'Artistas', icon: <User className="w-4 h-4" /> },
  { id: 'albums', label: 'Álbuns', icon: <Disc className="w-4 h-4" /> },
  { id: 'playlists', label: 'Playlists', icon: <ListMusic className="w-4 h-4" /> },
  { id: 'shows', label: 'Podcasts', icon: <Mic className="w-4 h-4" /> },
];

export function SearchResultsPage() {
  const { query } = useParams<{ query: string }>();
  const navigate = useNavigate();
  const decodedQuery = query ? decodeURIComponent(query) : '';
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('type') as SearchTab | null;
  const [activeTab, setActiveTab] = useState<SearchTab>(
    requestedTab && TABS.some((tab) => tab.id === requestedTab) ? requestedTab : 'all'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  // Search results state
  const [tracks, setTracks] = useState<any[]>([]);
  const [artists, setArtists] = useState<any[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [shows, setShows] = useState<any[]>([]);

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState(decodedQuery);

  const { addRecentSearch } = useSearchStore();
  const { viewMode: libraryViewMode, setViewMode: setLibraryViewMode } = useLibraryStore();
  const { play } = usePlayerStore();

  useEffect(() => {
    setSearchInput(decodedQuery);
  }, [decodedQuery]);

  // Sync view mode with library store
  useEffect(() => {
    setViewMode(libraryViewMode);
  }, [libraryViewMode]);

  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    setLibraryViewMode(mode);
  };

  const performSearch = useCallback(async (searchQuery: string, requestedPage = 1, append = false) => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setSearchError(null);
    if (!append) {
      setTracks([]);
      setArtists([]);
      setAlbums([]);
      setPlaylists([]);
    }

    try {
      const response = await api.search({
        q: searchQuery.trim(),
        source: requestedPage === 1 ? 'all' : 'local',
        page: requestedPage,
        limit: 20,
      });
      const results = response.data;
      const local = results.local || {};
      const deezer = results.deezer || {};
      const nextTracks = [
        ...(local.tracks || []),
        ...(requestedPage === 1 ? deezer.tracks || [] : []),
      ];

      setTracks((previous) => append
        ? Array.from(new Map([...previous, ...nextTracks].map((track) => [String(track.id), track])).values())
        : nextTracks
      );
      if (!append) {
        setArtists(deezer.artists || []);
        setAlbums(deezer.albums || []);
        setPlaylists(local.playlists || []);
        setShows([]);
      }
      setHasMore(requestedPage < (results.pagination?.totalPages || 0));
    } catch (error) {
      console.error('Search failed:', error);
      setSearchError('Não foi possível carregar os resultados. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (query) {
      const searchQuery = decodeURIComponent(query);
      addRecentSearch(searchQuery);
      setPage(1);
      performSearch(searchQuery);
    }
  }, [query, performSearch, addRecentSearch]);

  const handleTabChange = (value: string) => {
    if (!TABS.some((tab) => tab.id === value)) return;
    const tab = value as SearchTab;
    setActiveTab(tab);
    setSearchParams(tab === 'all' ? {} : { type: tab }, { replace: true });
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    performSearch(decodeURIComponent(query || ''), nextPage, true);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const newQuery = formData.get('q') as string;
    if (newQuery.trim()) {
      navigate(`/search/${encodeURIComponent(newQuery.trim())}`);
    }
  };

  const clearSearch = () => {
    navigate('/search');
  };

  const handlePlay = (track: any) => {
    const artist = typeof track.artist === 'string'
      ? track.artist
      : track.artist?.name || track.artist?.displayName || 'Artista desconhecido';
    void play({
      ...track,
      artist,
      audioUrl: track.audioUrl || track.previewUrl || '',
      durationSeconds: track.durationSeconds ?? track.duration ?? 0,
    });
  };

  return (
    <div className="flex-1 overflow-hidden bg-background flex flex-col">
      {/* Top Bar - Search Input */}
      <div className="border-b border-border-primary bg-background/95 backdrop-blur-sm sticky top-0 z-40">
        <form id="search-form" onSubmit={handleSearchSubmit} className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/search')}
            className="text-text-secondary hover:text-primary"
            aria-label="Voltar"
          >
            <ChevronRight className="w-5 h-5 rotate-180" />
          </Button>

          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <Input
              name="q"
              type="text"
              placeholder="Buscar músicas, artistas, álbuns..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="pl-11 pr-11 py-2.5 bg-background-tertiary/50 border-border-primary focus:border-primary"
              autoFocus
            />
            {decodedQuery && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary"
                onClick={clearSearch}
                aria-label="Limpar busca"
              >
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>

          <Button type="submit" variant="primary" className="hidden sm:flex gap-1">
            <Search className="w-4 h-4" />
            Buscar
          </Button>
        </form>

        {/* Mobile search button */}
        <div className="sm:hidden px-4 pb-3">
          <Button type="submit" form="search-form" variant="primary" className="w-full gap-1">
            <Search className="w-4 h-4" />
            Buscar
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border-primary bg-background/95 backdrop-blur-sm sticky top-14 z-30">
        <div className="max-w-4xl mx-auto px-4">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid grid-cols-4 md:grid-cols-7 gap-1 bg-transparent p-0">
              {TABS.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="gap-1.5 px-3 py-2 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-glow"
                >
                  {tab.icon}
                  {tab.label}
                  {tab.count !== undefined && (
                    <Badge variant="secondary" className="text-[10px] px-1.5">
                      {tab.count}
                    </Badge>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Toolbar */}
      <div className="border-b border-border-primary bg-background/95 backdrop-blur-sm sticky top-52 z-20 px-4 py-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-text-secondary text-sm">
            {decodedQuery ? `Resultados para "${decodedQuery}"` : 'Resultados da busca'}
          </span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* View Mode Toggle */}
          <div className="flex bg-background-tertiary rounded-lg p-1" role="group" aria-label="Modo de visualização">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              className="p-1.5"
              onClick={() => handleViewModeChange('grid')}
              aria-label="Grade"
              aria-pressed={viewMode === 'grid'}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              className="p-1.5"
              onClick={() => handleViewModeChange('list')}
              aria-label="Lista"
              aria-pressed={viewMode === 'list'}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>

          {/* Filters */}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <ScrollArea className="h-full">
          <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
            <div className="space-y-6">
              {searchError && (
                <EmptyState
                  icon={Search}
                  title="Erro ao buscar"
                  description={searchError}
                  action={<Button onClick={() => performSearch(decodedQuery)}>Tentar novamente</Button>}
                />
              )}

              {/* All Tab */}
              {activeTab === 'all' && !searchError && <div>
                <div className="space-y-8">
                  {tracks.length > 0 && (
                    <section>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-text-primary flex items-center gap-2">
                          <Music className="w-5 h-5" />
                          Músicas
                        </h3>
                        <Button variant="ghost" size="sm" onClick={() => handleTabChange('tracks')}>
                          Ver todos <ChevronRight className="w-3 h-3" />
                        </Button>
                      </div>
                      {viewMode === 'grid' ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                          {tracks.slice(0, 12).map((track) => (
                            <TrackCard key={track.id} track={track} onPlay={() => handlePlay(track)} />
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {tracks.slice(0, 10).map((track, index) => (
                            <TrackRow key={track.id} track={track} number={index + 1} onPlay={() => handlePlay(track)} />
                          ))}
                        </div>
                      )}
                    </section>
                  )}

                  {artists.length > 0 && (
                    <section>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-text-primary flex items-center gap-2">
                          <User className="w-5 h-5" />
                          Artistas
                        </h3>
                        <Button variant="ghost" size="sm" onClick={() => handleTabChange('artists')}>
                          Ver todos <ChevronRight className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                        {artists.slice(0, 12).map((artist) => (
                          <ArtistCard key={artist.id} artist={artist} />
                        ))}
                      </div>
                    </section>
                  )}

                  {albums.length > 0 && (
                    <section>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-text-primary flex items-center gap-2">
                          <Disc className="w-5 h-5" />
                          Álbuns
                        </h3>
                        <Button variant="ghost" size="sm" onClick={() => handleTabChange('albums')}>
                          Ver todos <ChevronRight className="w-3 h-3" />
                        </Button>
                      </div>
                      {viewMode === 'grid' ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                          {albums.slice(0, 12).map((album) => (
                            <AlbumCard key={album.id} album={album} />
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {albums.slice(0, 10).map((album, index) => (
                            <AlbumRow key={album.id} album={album} number={index + 1} />
                          ))}
                        </div>
                      )}
                    </section>
                  )}

                  {playlists.length > 0 && (
                    <section>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-text-primary flex items-center gap-2">
                          <ListMusic className="w-5 h-5" />
                          Playlists
                        </h3>
                        <Button variant="ghost" size="sm" onClick={() => handleTabChange('playlists')}>
                          Ver todos <ChevronRight className="w-3 h-3" />
                        </Button>
                      </div>
                      {viewMode === 'grid' ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                          {playlists.slice(0, 12).map((playlist) => (
                            <PlaylistCard key={playlist.id} playlist={playlist} />
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {playlists.slice(0, 10).map((playlist, index) => (
                            <PlaylistRow key={playlist.id} playlist={playlist} number={index + 1} />
                          ))}
                        </div>
                      )}
                    </section>
                  )}

                  {tracks.length === 0 && artists.length === 0 && albums.length === 0 && playlists.length === 0 && !isLoading && (
                    <EmptyState
                      icon={Search}
                      title="Nenhum resultado encontrado"
                      description={`Não encontramos nada para "${decodedQuery}"`}
                      action={<Button onClick={() => navigate('/search')}>Tentar outra busca</Button>}
                    />
                  )}
                </div>
              </div>}

              {/* Tracks Tab */}
              {activeTab === 'tracks' && !searchError && <div>
                {isLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <TrackSkeleton key={i} />
                    ))}
                  </div>
                ) : tracks.length > 0 ? (
                  <>
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                        {tracks.map((track) => (
                          <TrackCard key={track.id} track={track} onPlay={() => handlePlay(track)} />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {tracks.map((track, index) => (
                          <TrackRow key={track.id} track={track} number={index + 1} onPlay={() => handlePlay(track)} />
                        ))}
                      </div>
                    )}
                    {hasMore && (
                      <Button
                        variant="outline"
                        className="w-full mt-4"
                        onClick={handleLoadMore}
                        disabled={isLoading}
                      >
                        <Loader2 className="w-4 h-4 mr-2" />
                        {isLoading ? 'Carregando...' : 'Carregar mais'}
                      </Button>
                    )}
                  </>
                ) : (
                  <EmptyState
                    icon={Music}
                    title="Nenhuma música encontrada"
                    description={`Nenhuma música corresponde a "${decodedQuery}"`}
                  />
                )}
              </div>}

              {/* Artists Tab */}
              {activeTab === 'artists' && !searchError && <div>
                {isLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <ArtistSkeleton key={i} />
                    ))}
                  </div>
                ) : artists.length > 0 ? (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                      {artists.map((artist) => (
                        <ArtistCard key={artist.id} artist={artist} />
                      ))}
                    </div>
                  </>
                ) : (
                  <EmptyState
                    icon={User}
                    title="Nenhum artista encontrado"
                    description={`Nenhum artista corresponde a "${decodedQuery}"`}
                  />
                )}
              </div>}

              {/* Albums Tab */}
              {activeTab === 'albums' && !searchError && <div>
                {isLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <AlbumSkeleton key={i} />
                    ))}
                  </div>
                ) : albums.length > 0 ? (
                  <>
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                        {albums.map((album) => (
                          <AlbumCard key={album.id} album={album} />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {albums.map((album, index) => (
                          <AlbumRow key={album.id} album={album} number={index + 1} />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <EmptyState
                    icon={Disc}
                    title="Nenhum álbum encontrado"
                    description={`Nenhum álbum corresponde a "${decodedQuery}"`}
                  />
                )}
              </div>}

              {/* Playlists Tab */}
              {activeTab === 'playlists' && !searchError && <div>
                {isLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <PlaylistSkeleton key={i} />
                    ))}
                  </div>
                ) : playlists.length > 0 ? (
                  <>
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                        {playlists.map((playlist) => (
                          <PlaylistCard key={playlist.id} playlist={playlist} />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {playlists.map((playlist, index) => (
                          <PlaylistRow key={playlist.id} playlist={playlist} number={index + 1} />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <EmptyState
                    icon={ListMusic}
                    title="Nenhuma playlist encontrada"
                    description={`Nenhuma playlist corresponde a "${decodedQuery}"`}
                  />
                )}
              </div>}

              {/* Shows Tab */}
              {activeTab === 'shows' && !searchError && <div>
                <EmptyState
                  icon={Mic}
                  title="Nenhum podcast encontrado"
                  description="A busca de podcasts ainda não está conectada a um provedor."
                />
              </div>}
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

import { Grid, List } from 'lucide-react';export default SearchResultsPage;
