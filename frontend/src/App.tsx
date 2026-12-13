/**
 * Hub Music - App Component
 * Componente raiz: rotas e provedor de autenticação
 * Root component: routes and auth provider
 *
 * @languages pt-BR / en-US
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './app/hooks/auth/useAuth';
import { PanelSection } from './app/layout/PanelSection';

import Home from './app/routes/home/HomePage';
import SearchPage from './app/routes/search/SearchPage';
import SearchResultsPage from './app/routes/search/SearchResultsPage';
import TrackPage from './app/routes/track/TrackPage';
import AlbumPage from './app/routes/album/AlbumPage';
import ArtistPage from './app/routes/artist/ArtistPage';
import PlaylistPage from './app/routes/playlist/PlaylistPage';
import PlaylistEditor from './app/routes/playlist/PlaylistEditor';
import ShowPage from './app/routes/show/ShowPage';
import EpisodePage from './app/routes/episode/EpisodePage';
import LibraryHub from './app/routes/library/LibraryHub';
import { TracksTab } from './app/routes/library/tabs/TracksTab';
import { AlbumsTab } from './app/routes/library/tabs/AlbumsTab';
import { ArtistsTab } from './app/routes/library/tabs/ArtistsTab';
import { PlaylistsTab } from './app/routes/library/tabs/PlaylistsTab';
import { EpisodesTab } from './app/routes/library/tabs/EpisodesTab';
import { RecentsTab } from './app/routes/library/tabs/RecentsTab';
import ProfilePage from './app/routes/profile/ProfilePage';
import SettingsPage from './app/routes/profile/SettingsPage';
import LoginPage from './app/routes/auth/LoginPage';
import RegisterPage from './app/routes/auth/RegisterPage';
import ForgotPasswordPage from './app/routes/auth/ForgotPasswordPage';
import BuddyFeedPage from './app/routes/social/BuddyFeedPage';
import BlendPage from './app/routes/social/BlendPage';
import NotFoundPage from './app/routes/NotFoundPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return user ? <Navigate to="/" replace /> : <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={
        <PublicRoute>
          <LoginPage />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <RegisterPage />
        </PublicRoute>
      } />
      <Route path="/forgot-password" element={
        <PublicRoute>
          <ForgotPasswordPage />
        </PublicRoute>
      } />

      {/* Protected routes with PanelSection layout */}
      <Route element={
        <PrivateRoute>
          <PanelSection />
        </PrivateRoute>
      }>
        {/* Home/Discovery */}
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search/:query" element={<SearchResultsPage />} />

        {/* Library (hub with nested tabs) */}
        <Route path="/library" element={<LibraryHub />}>
          <Route index element={<Navigate to="tracks" replace />} />
          <Route path="tracks" element={<TracksTab />} />
          <Route path="albums" element={<AlbumsTab />} />
          <Route path="artists" element={<ArtistsTab />} />
          <Route path="playlists" element={<PlaylistsTab />} />
          <Route path="episodes" element={<EpisodesTab />} />
          <Route path="recents" element={<RecentsTab />} />
        </Route>

        {/* Entity routes */}
        <Route path="/track/:id" element={<TrackPage />} />
        <Route path="/album/:id" element={<AlbumPage />} />
        <Route path="/artist/:id" element={<ArtistPage />} />
        <Route path="/show/:id" element={<ShowPage />} />
        <Route path="/episode/:id" element={<EpisodePage />} />
        <Route path="/playlist/:id" element={<PlaylistPage />} />
        <Route path="/playlist/:id/edit" element={<PlaylistEditor />} />
        <Route path="/playlist/create" element={<PlaylistEditor />} />

        {/* Profile/Social */}
        <Route path="/profile/:username" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/feed" element={<BuddyFeedPage />} />
        <Route path="/blend/:id" element={<BlendPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
