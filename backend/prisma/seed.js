/**
 * Tạo dữ liệu mẫu: `npm run seed` (ở thư mục gốc hoặc backend).
 * Xóa toàn bộ dữ liệu cũ rồi tạo lại, nên chạy bao nhiêu lần cũng cho cùng kết quả.
 */
const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcrypt');
const config = require('../src/config');
const prisma = require('../src/repositories/prismaClient');
const { fixturePath, FIXTURE_DURATION_SEC } = require('../tests/helpers/fixtureFiles');
const data = require('./seedData');

const BCRYPT_COST = 10;
const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const SEED_AUDIO_SUBDIR = 'seed';
// Đường dẫn công khai của file lưu cục bộ (STORAGE_DRIVER=local)
const LOCAL_PUBLIC_PREFIX = '/uploads';

async function clearDatabase(db) {
  // Xóa bảng con trước bảng cha
  await db.playEvent.deleteMany();
  await db.playlistTrack.deleteMany();
  await db.playlist.deleteMany();
  await db.trackComment.deleteMany();
  await db.trackLike.deleteMany();
  await db.follow.deleteMany();
  await db.track.deleteMany();
  await db.user.deleteMany();
}

async function createUsers(db) {
  const passwordHash = await bcrypt.hash(data.SEED_PASSWORD, BCRYPT_COST);
  const userIds = {};
  for (const { key, ...fields } of data.USERS) {
    const user = await db.user.create({ data: { ...fields, passwordHash } });
    userIds[key] = user.id;
  }
  return userIds;
}

function prepareSeedAudioDir() {
  const dir = path.join(config.localStorageDir, SEED_AUDIO_SUBDIR);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

/** Sao chép file mẫu thành file riêng của từng bản thu, để xóa một bài không ảnh hưởng bài khác. */
function copySeedAudio(audioDir, trackKey, format) {
  const fileName = `${trackKey}.${format}`;
  const target = path.join(audioDir, fileName);
  fs.copyFileSync(fixturePath(`valid.${format}`), target);
  const publicId = `${SEED_AUDIO_SUBDIR}/${fileName}`;
  return {
    audioUrl: `${LOCAL_PUBLIC_PREFIX}/${publicId}`,
    audioPublicId: publicId,
    sizeBytes: fs.statSync(target).size,
  };
}

function countByTrack(items) {
  const counts = {};
  for (const { track } of items) counts[track] = (counts[track] || 0) + 1;
  return counts;
}

async function createTracks(db, userIds, now) {
  const audioDir = prepareSeedAudioDir();
  const likeCounts = countByTrack(data.LIKES);
  const commentCounts = countByTrack(data.COMMENTS);
  const trackIds = {};
  for (const { key, owner, daysAgo, ...fields } of data.TRACKS) {
    const track = await db.track.create({
      data: {
        ...fields,
        ...copySeedAudio(audioDir, key, fields.format),
        userId: userIds[owner],
        durationSec: FIXTURE_DURATION_SEC,
        likeCount: likeCounts[key] || 0,
        commentCount: commentCounts[key] || 0,
        createdAt: new Date(now - daysAgo * DAY_MS),
      },
    });
    trackIds[key] = track.id;
  }
  return trackIds;
}

async function createInteractions(db, userIds, trackIds, now) {
  await db.trackLike.createMany({
    data: data.LIKES.map(({ user, track }) => ({
      userId: userIds[user],
      trackId: trackIds[track],
    })),
  });
  await db.trackComment.createMany({
    data: data.COMMENTS.map(({ user, track, ...fields }, index) => ({
      ...fields,
      userId: userIds[user],
      trackId: trackIds[track],
      createdAt: new Date(now - (data.COMMENTS.length - index) * MINUTE_MS),
    })),
  });
  await db.follow.createMany({
    data: data.FOLLOWS.map(({ follower, following }) => ({
      followerId: userIds[follower],
      followingId: userIds[following],
    })),
  });
}

async function createPlaylists(db, userIds, trackIds) {
  for (const { owner, tracks, ...fields } of data.PLAYLISTS) {
    await db.playlist.create({
      data: {
        ...fields,
        userId: userIds[owner],
        tracks: {
          create: tracks.map((trackKey, index) => ({
            trackId: trackIds[trackKey],
            position: index + 1, // position bắt đầu từ 1, giống API sắp xếp
          })),
        },
      },
    });
  }
}

const SEED_TRANSACTION_TIMEOUT_MS = 60_000;

/**
 * Tạo toàn bộ dữ liệu mẫu, trả về map key → id để test dùng lại.
 * Chạy trong một transaction: lỗi giữa chừng không để lại dữ liệu dở dang,
 * và chỉ ghi đĩa (fsync) một lần nên seed nhanh hơn nhiều so với ~45 lần commit riêng lẻ.
 */
function seedDatabase(db = prisma) {
  const now = Date.now();
  return db.$transaction(
    async (tx) => {
      await clearDatabase(tx);
      const userIds = await createUsers(tx);
      const trackIds = await createTracks(tx, userIds, now);
      await createInteractions(tx, userIds, trackIds, now);
      await createPlaylists(tx, userIds, trackIds);
      return { userIds, trackIds };
    },
    { timeout: SEED_TRANSACTION_TIMEOUT_MS, maxWait: SEED_TRANSACTION_TIMEOUT_MS },
  );
}

if (require.main === module) {
  seedDatabase()
    .then(({ userIds, trackIds }) => {
      const userCount = Object.keys(userIds).length;
      const trackCount = Object.keys(trackIds).length;
      console.log(`Seed xong: ${userCount} tài khoản, ${trackCount} bản thu.`);
      console.log(`Mật khẩu chung: ${data.SEED_PASSWORD}`);
    })
    .catch((error) => {
      console.error('Seed thất bại:', error);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}

module.exports = { seedDatabase, clearDatabase };
