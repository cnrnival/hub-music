import { create } from 'zustand';

export interface HomeSessionProfile {
  totalPlays: number;
  artistPlayCounts: Record<string, number>;
  recentTrackKeys: string[];
  likedTrackKeys: string[];
  lastQueueEntryId?: string;
}

interface HomeSessionState {
  profiles: Record<string, HomeSessionProfile>;
  hydrate: (userKey: string) => void;
  recordPlay: (userKey: string, queueEntryId: string, trackKey: string, artist: string) => void;
  toggleLike: (userKey: string, trackKey: string) => boolean;
}

function isHomeSessionProfile(profile: unknown): profile is HomeSessionProfile {
  if (typeof profile !== 'object' || profile === null) return false;
  if (
    !('totalPlays' in profile)
    || !('artistPlayCounts' in profile)
    || !('recentTrackKeys' in profile)
    || !('likedTrackKeys' in profile)
    || typeof profile.totalPlays !== 'number'
    || !Number.isFinite(profile.totalPlays)
    || typeof profile.artistPlayCounts !== 'object'
    || profile.artistPlayCounts === null
    || Array.isArray(profile.artistPlayCounts)
    || !Array.isArray(profile.recentTrackKeys)
    || !profile.recentTrackKeys.every((key) => typeof key === 'string')
    || !Array.isArray(profile.likedTrackKeys)
    || !profile.likedTrackKeys.every((key) => typeof key === 'string')
    || ('lastQueueEntryId' in profile && typeof profile.lastQueueEntryId !== 'string')
  ) {
    return false;
  }

  return Object.values(profile.artistPlayCounts).every((count) => typeof count === 'number' && Number.isFinite(count));
}

export const EMPTY_HOME_SESSION_PROFILE: HomeSessionProfile = {
  totalPlays: 0,
  artistPlayCounts: {},
  recentTrackKeys: [],
  likedTrackKeys: []
};

function storageKey(userKey: string): string {
  return `hubmusic:home-session:v1:${encodeURIComponent(userKey)}`;
}

function readProfile(userKey: string): HomeSessionProfile {
  try {
    const stored = sessionStorage.getItem(storageKey(userKey));
    if (!stored) return EMPTY_HOME_SESSION_PROFILE;

    const profile: unknown = JSON.parse(stored);
    if (!isHomeSessionProfile(profile)) {
      throw new Error('Invalid home session profile format');
    }

    return profile;
  } catch (error) {
    console.error('Could not read the home session profile:', error);
    return EMPTY_HOME_SESSION_PROFILE;
  }
}

function saveProfile(userKey: string, profile: HomeSessionProfile): void {
  try {
    sessionStorage.setItem(storageKey(userKey), JSON.stringify(profile));
  } catch (error) {
    console.error('Could not save the home session profile:', error);
  }
}

export function normalizeTasteValue(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function getTasteTrackKey(title: string, artist: string): string {
  return `${normalizeTasteValue(title)}|${normalizeTasteValue(artist)}`;
}

export const useHomeSessionStore = create<HomeSessionState>((set, get) => ({
  profiles: {},

  hydrate: (userKey) => {
    if (get().profiles[userKey]) return;
    set((state) => ({
      profiles: { ...state.profiles, [userKey]: readProfile(userKey) }
    }));
  },

  recordPlay: (userKey, queueEntryId, trackKey, artist) => {
    const current = get().profiles[userKey] ?? readProfile(userKey);
    if (current.lastQueueEntryId === queueEntryId) return;

    const artistKey = normalizeTasteValue(artist);
    const updated: HomeSessionProfile = {
      ...current,
      totalPlays: current.totalPlays + 1,
      artistPlayCounts: {
        ...current.artistPlayCounts,
        [artistKey]: (current.artistPlayCounts[artistKey] ?? 0) + 1
      },
      recentTrackKeys: [trackKey, ...current.recentTrackKeys.filter((key) => key !== trackKey)].slice(0, 40),
      lastQueueEntryId: queueEntryId
    };

    saveProfile(userKey, updated);
    set((state) => ({
      profiles: { ...state.profiles, [userKey]: updated }
    }));
  },

  toggleLike: (userKey, trackKey) => {
    const current = get().profiles[userKey] ?? readProfile(userKey);
    const wasLiked = current.likedTrackKeys.includes(trackKey);
    const updated: HomeSessionProfile = {
      ...current,
      likedTrackKeys: wasLiked
        ? current.likedTrackKeys.filter((key) => key !== trackKey)
        : [trackKey, ...current.likedTrackKeys]
    };

    saveProfile(userKey, updated);
    set((state) => ({
      profiles: { ...state.profiles, [userKey]: updated }
    }));

    return !wasLiked;
  }
}));
