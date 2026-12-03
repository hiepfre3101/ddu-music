const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcrypt');
const config = require('../../src/config');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const data = require('../../prisma/seedData');

describe('Seed trên CSDL test', () => {
  let ids;

  beforeAll(async () => {
    ids = await seedDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('tạo đủ số bản ghi ở mọi bảng', async () => {
    const counts = {
      users: await prisma.user.count(),
      tracks: await prisma.track.count(),
      likes: await prisma.trackLike.count(),
      comments: await prisma.trackComment.count(),
      playlists: await prisma.playlist.count(),
      follows: await prisma.follow.count(),
    };

    expect(counts).toEqual({
      users: 7,
      tracks: 20,
      likes: data.LIKES.length,
      comments: data.COMMENTS.length,
      playlists: 3,
      follows: data.FOLLOWS.length,
    });
  });

  it('mật khẩu được băm bằng bcrypt cost 10 và khớp mật khẩu mẫu (NFR-03)', async () => {
    const admin = await prisma.user.findUnique({ where: { email: 'admin@ddu.test' } });

    expect(admin.passwordHash).not.toBe(data.SEED_PASSWORD);
    expect(bcrypt.getRounds(admin.passwordHash)).toBe(10);
    await expect(bcrypt.compare(data.SEED_PASSWORD, admin.passwordHash)).resolves.toBe(true);
  });

  it('like_count và comment_count khớp với số dòng thực tế', async () => {
    const tracks = await prisma.track.findMany({
      include: { _count: { select: { likes: true, comments: true } } },
    });

    for (const track of tracks) {
      expect(track.likeCount).toBe(track._count.likes);
      expect(track.commentCount).toBe(track._count.comments);
    }
  });

  it('mỗi bản thu có file âm thanh riêng trong thư mục lưu cục bộ', async () => {
    const tracks = await prisma.track.findMany();

    for (const track of tracks) {
      const filePath = path.join(config.localStorageDir, track.audioPublicId);
      expect(fs.statSync(filePath).size).toBe(track.sizeBytes);
    }
  });

  it('playlist lưu đúng thứ tự bài', async () => {
    const playlist = await prisma.playlist.findFirst({
      where: { name: 'Nhạc ôn thi' },
      include: { tracks: { orderBy: { position: 'asc' } } },
    });
    const expected = data.PLAYLISTS[0].tracks.map((key) => ids.trackIds[key]);

    expect(playlist.tracks.map((pt) => pt.trackId)).toEqual(expected);
  });

  it('chạy seed lần hai cho cùng số lượng bản ghi (idempotent)', async () => {
    await seedDatabase(prisma);

    expect(await prisma.user.count()).toBe(7);
    expect(await prisma.track.count()).toBe(20);
  });
});
