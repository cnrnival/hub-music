/**
 * Apple Music chart feed service.
 */

import { getOrSet } from './cache.js';

const APPLE_RSS_API = 'https://itunes.apple.com';
const CACHE_TTL = 240;
const WORLD_CHART_COUNTRIES = ['us', 'gb', 'ca', 'au', 'de', 'jp', 'br'] as const;

interface AppleRSSAttribute {
  href?: string;
  rel?: string;
  'im:assetType'?: string;
  'im:id'?: string;
}

interface AppleRSSLink {
  attributes?: AppleRSSAttribute;
}

interface AppleRSSField {
  label?: string;
  attributes?: AppleRSSAttribute;
}

interface AppleRSSImage {
  label?: string;
}

interface AppleRSSItem {
  id?: AppleRSSField;
  'im:name'?: AppleRSSField;
  'im:artist'?: AppleRSSField;
  'im:collection'?: {
    'im:name'?: AppleRSSField;
    link?: AppleRSSLink;
  };
  'im:image'?: AppleRSSImage[];
  link?: AppleRSSLink[] | AppleRSSLink;
  category?: {
    attributes?: {
      term?: string;
    };
  };
}

interface AppleRSSResponse {
  feed?: {
    entry?: AppleRSSItem[];
  };
}

export interface AppleMusicChartTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSeconds: number;
  previewUrl?: string;
  coverUrl?: string;
  link?: string;
  artistLink?: string;
  albumLink?: string;
  genre?: string;
  rank: number;
  source: 'APPLE';
  chartAppearances?: number;
}

export interface AppleMusicChart {
  market: 'global' | 'br';
  tracks: AppleMusicChartTrack[];
  markets: string[];
  failedMarkets: string[];
  updatedAt: string;
}

function getLinks(item: AppleRSSItem): AppleRSSLink[] {
  if (!item.link) return [];
  return Array.isArray(item.link) ? item.link : [item.link];
}

function transformAppleTrack(item: AppleRSSItem, rank: number): AppleMusicChartTrack | null {
  const title = item['im:name']?.label?.trim();
  const artist = item['im:artist']?.label?.trim();
  if (!title || !artist) return null;

  const links = getLinks(item);
  const trackId = item.id?.attributes?.['im:id'];
  const trackLink = links.find((link) => link.attributes?.rel === 'alternate')?.attributes?.href;
  const previewUrl = links.find((link) => link.attributes?.['im:assetType'] === 'preview')?.attributes?.href;
  const coverUrl = item['im:image']?.[item['im:image'].length - 1]?.label;

  return {
    id: `apple:${trackId ?? `${artist}:${title}`}`,
    title,
    artist,
    album: item['im:collection']?.['im:name']?.label ?? '',
    durationSeconds: 30,
    previewUrl,
    coverUrl,
    link: trackLink,
    artistLink: item['im:artist']?.attributes?.href,
    albumLink: item['im:collection']?.link?.attributes?.href,
    genre: item.category?.attributes?.term,
    rank,
    source: 'APPLE'
  };
}

async function getCountryChart(country: string, limit: number): Promise<AppleMusicChartTrack[]> {
  const cacheKey = `apple:chart:${country}:${limit}`;
  return getOrSet(cacheKey, async () => {
    const url = `${APPLE_RSS_API}/${country}/rss/topsongs/limit=${limit}/explicit=true/json`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'HubMusic/1.0'
      }
    });

    if (!response.ok) {
      throw new Error(`Apple Music chart API error (${country}): ${response.status}`);
    }

    const data: AppleRSSResponse = await response.json();
    if (!Array.isArray(data.feed?.entry)) {
      throw new Error(`Apple Music returned an invalid chart for ${country}`);
    }

    return data.feed.entry
      .map((item, index) => transformAppleTrack(item, index + 1))
      .filter((track): track is AppleMusicChartTrack => track !== null);
  }, { ttl: CACHE_TTL });
}

function normalizeTrackPart(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export async function getAppleMusicChart(
  market: 'global' | 'br',
  limit = 30
): Promise<AppleMusicChart> {
  if (market === 'br') {
    const tracks = await getCountryChart('br', limit);
    return {
      market,
      tracks,
      markets: ['br'],
      failedMarkets: [],
      updatedAt: new Date().toISOString()
    };
  }

  const results = await Promise.allSettled(
    WORLD_CHART_COUNTRIES.map(async (country) => ({
      country,
      tracks: await getCountryChart(country, limit)
    }))
  );
  const available = results.flatMap((result) => result.status === 'fulfilled' ? [result.value] : []);
  const failedMarkets = results.flatMap((result, index) =>
    result.status === 'rejected' ? [WORLD_CHART_COUNTRIES[index]] : []
  );

  if (available.length === 0) {
    throw new Error('Apple Music charts are unavailable in all configured markets');
  }

  if (failedMarkets.length > 0) {
    console.warn(`Apple Music global chart is partial; unavailable markets: ${failedMarkets.join(', ')}`);
  }

  const aggregate = new Map<string, {
    track: AppleMusicChartTrack;
    score: number;
    markets: Set<string>;
  }>();

  for (const { country, tracks } of available) {
    for (const track of tracks) {
      const key = `${normalizeTrackPart(track.title)}|${normalizeTrackPart(track.artist)}`;
      const existing = aggregate.get(key);
      if (existing) {
        existing.score += limit + 1 - track.rank;
        existing.markets.add(country);
      } else {
        aggregate.set(key, {
          track,
          score: limit + 1 - track.rank,
          markets: new Set([country])
        });
      }
    }
  }

  const tracks = Array.from(aggregate.values())
    .sort((left, right) =>
      right.score - left.score
      || right.markets.size - left.markets.size
      || left.track.title.localeCompare(right.track.title)
    )
    .slice(0, limit)
    .map(({ track, markets }, index) => ({
      ...track,
      rank: index + 1,
      chartAppearances: markets.size
    }));

  return {
    market,
    tracks,
    markets: available.map(({ country }) => country),
    failedMarkets,
    updatedAt: new Date().toISOString()
  };
}
