import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create genres
  const genres = [
    { name: 'Eletrônica', slug: 'eletronica' },
    { name: 'Rock', slug: 'rock' },
    { name: 'Pop', slug: 'pop' },
    { name: 'Hip Hop / Rap', slug: 'hip-hop-rap' },
    { name: 'Jazz', slug: 'jazz' },
    { name: 'Clássica', slug: 'classica' },
    { name: 'Ambient', slug: 'ambient' },
    { name: 'Lo-Fi', slug: 'lo-fi' },
    { name: 'Indie', slug: 'indie' },
    { name: 'Metal', slug: 'metal' },
    { name: 'Funk / Soul', slug: 'funk-soul' },
    { name: 'Reggae', slug: 'reggae' },
    { name: 'Country', slug: 'country' },
    { name: 'Folk', slug: 'folk' },
    { name: 'R&B', slug: 'rnb' },
    { name: 'World', slug: 'world' },
    { name: 'Soundtrack', slug: 'soundtrack' },
    { name: 'Experimental', slug: 'experimental' }
  ];

  for (const genre of genres) {
    await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: {},
      create: genre
    });
  }
  console.log('✅ Genres created');

  // Create demo users
  // Use the same hashing as the login route (scrypt)
  const passwordHash = await hashPassword('demo1234');

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@hubmusic.local' },
    update: { passwordHash },
    create: {
      username: 'demo',
      email: 'demo@hubmusic.local',
      passwordHash,
      displayName: 'Demo User',
      bio: 'Usuário de demonstração do Hub Music',
      accountType: 'BOTH'
    }
  });

  const artistUser = await prisma.user.upsert({
    where: { email: 'artist@hubmusic.local' },
    update: { passwordHash },
    create: {
      username: 'artist',
      email: 'artist@hubmusic.local',
      passwordHash,
      displayName: 'Demo Artist',
      bio: 'Artista independente no Hub Music',
      accountType: 'ARTIST'
    }
  });

  console.log('✅ Demo users created');

  // Sample tracks (áudio público de exemplo, para testar o player)
  const sampleTracks = [
    {
      title: 'Horizonte Verde',
      artist: 'Demo Artist',
      description: 'Faixa de demonstração do seed',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      coverUrl: 'https://picsum.photos/seed/hubmusic-1/600/600',
      durationSeconds: 372,
    },
    {
      title: 'Noite de Vidro',
      artist: 'Demo Artist',
      description: 'Faixa de demonstração do seed',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      coverUrl: 'https://picsum.photos/seed/hubmusic-2/600/600',
      durationSeconds: 425,
    },
    {
      title: 'Rua Sem Fim',
      artist: 'Demo Artist',
      description: 'Faixa de demonstração do seed',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      coverUrl: 'https://picsum.photos/seed/hubmusic-3/600/600',
      durationSeconds: 396,
    },
  ];

  const createdTracks = [];
  for (const track of sampleTracks) {
    const existing = await prisma.track.findFirst({
      where: { userId: demoUser.id, title: track.title },
    });

    createdTracks.push(
      existing ??
        (await prisma.track.create({
          data: {
            ...track,
            userId: demoUser.id,
            format: 'mp3',
            visibility: 'PUBLIC',
            source: 'LOCAL',
          },
        }))
    );
  }

  console.log('✅ Sample tracks created');

  // Create some sample playlists
  const playlist1 =
    (await prisma.playlist.findFirst({ where: { userId: demoUser.id, name: 'Minhas Favoritas' } })) ??
    (await prisma.playlist.create({
      data: {
        userId: demoUser.id,
        name: 'Minhas Favoritas',
        description: 'Playlist com minhas músicas favoritas',
        visibility: 'PUBLIC',
      },
    }));

  const existingPlaylist2 = await prisma.playlist.findFirst({
    where: { userId: demoUser.id, name: 'Chill Vibes' },
  });

  if (!existingPlaylist2) {
    await prisma.playlist.create({
      data: {
        userId: demoUser.id,
        name: 'Chill Vibes',
        description: 'Músicas relaxantes para estudar/trabalhar',
        visibility: 'PUBLIC',
      },
    });
  }

  // Add the sample tracks to the first playlist (sem duplicar)
  for (const [index, track] of createdTracks.entries()) {
    const item = await prisma.playlistTrack.findFirst({
      where: { playlistId: playlist1.id, trackId: track.id },
    });
    if (!item) {
      await prisma.playlistTrack.create({
        data: { playlistId: playlist1.id, trackId: track.id, position: index },
      });
    }
  }

  console.log('✅ Sample playlists created');

  // Create follow relationship
  await prisma.follow.upsert({
    where: {
      followerId_followedId: {
        followerId: demoUser.id,
        followedId: artistUser.id
      }
    },
    update: {},
    create: {
      followerId: demoUser.id,
      followedId: artistUser.id
    }
  });

  console.log('✅ Follow relationships created');

  console.log('🎉 Seed completed successfully!');
  console.log(`
  Demo credentials:
  - Email: demo@hubmusic.local | Password: demo1234
  - Email: artist@hubmusic.local | Password: demo1234
  `);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });