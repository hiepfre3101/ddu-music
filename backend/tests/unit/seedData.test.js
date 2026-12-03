const data = require('../../prisma/seedData');
const { FIXTURE_DURATION_SEC } = require('../helpers/fixtureFiles');

const UPLOADER_ROLES = ['member', 'leader', 'media', 'event', 'admin'];
const MAX_PLAYLIST_TRACKS = 200;

const userByKey = Object.fromEntries(data.USERS.map((u) => [u.key, u]));
const trackByKey = Object.fromEntries(data.TRACKS.map((t) => [t.key, t]));

describe('Dữ liệu seed (prisma/seedData.js)', () => {
  it('có đủ 7 tài khoản cố định với vai trò đúng', () => {
    const accounts = data.USERS.map((u) => [u.email, u.role]);

    expect(accounts).toEqual([
      ['admin@ddu.test', 'admin'],
      ['media@ddu.test', 'media'],
      ['event@ddu.test', 'event'],
      ['leader@ddu.test', 'leader'],
      ['member1@ddu.test', 'member'],
      ['member2@ddu.test', 'member'],
      ['follower@ddu.test', 'follower'],
    ]);
    expect(data.SEED_PASSWORD).toBe('Ddu@12345');
  });

  it('có 20 bản thu, key không trùng', () => {
    expect(data.TRACKS).toHaveLength(20);
    expect(new Set(data.TRACKS.map((t) => t.key)).size).toBe(20);
  });

  it('phủ đủ tổ hợp public/internal × approved/pending/rejected và có bài hidden', () => {
    const combos = new Set(data.TRACKS.map((t) => `${t.visibility}:${t.status}`));

    for (const visibility of ['public', 'internal']) {
      for (const status of ['approved', 'pending', 'rejected']) {
        expect(combos).toContain(`${visibility}:${status}`);
      }
    }
    expect(data.TRACKS.some((t) => t.status === 'hidden')).toBe(true);
  });

  it('dùng nhiều thể loại, nhóm nhạc cụ và đủ 3 định dạng', () => {
    expect(new Set(data.TRACKS.map((t) => t.genre)).size).toBeGreaterThanOrEqual(5);
    expect(new Set(data.TRACKS.map((t) => t.instrumentGroup)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(data.TRACKS.map((t) => t.format))).toEqual(new Set(['mp3', 'm4a', 'wav']));
  });

  it('bản thu chỉ thuộc tài khoản từ member trở lên, tiêu đề ≤ 150 ký tự', () => {
    for (const track of data.TRACKS) {
      expect(UPLOADER_ROLES).toContain(userByKey[track.owner].role);
      expect(track.title.length).toBeLessThanOrEqual(150);
      expect(track.description.length).toBeLessThanOrEqual(1000);
    }
  });

  it('bài pending/rejected chưa từng hiển thị nên có 0 lượt nghe', () => {
    for (const track of data.TRACKS.filter((t) => ['pending', 'rejected'].includes(t.status))) {
      expect(track.playCount).toBe(0);
    }
  });

  it('bình luận: nội dung 1–500 ký tự, mốc thời gian trong [0, thời lượng]', () => {
    for (const comment of data.COMMENTS) {
      expect(trackByKey[comment.track]).toBeDefined();
      expect(userByKey[comment.user]).toBeDefined();
      expect(comment.content.length).toBeGreaterThanOrEqual(1);
      expect(comment.content.length).toBeLessThanOrEqual(500);
      expect(comment.timestampSec).toBeGreaterThanOrEqual(0);
      expect(comment.timestampSec).toBeLessThanOrEqual(FIXTURE_DURATION_SEC);
    }
  });

  it('bình luận và lượt thích chỉ nằm trên bài đã duyệt', () => {
    for (const item of [...data.COMMENTS, ...data.LIKES]) {
      expect(trackByKey[item.track].status).toBe('approved');
    }
  });

  it('mỗi người thích một bài tối đa 1 lần', () => {
    const pairs = data.LIKES.map((l) => `${l.user}:${l.track}`);

    expect(new Set(pairs).size).toBe(pairs.length);
  });

  it('có 3 playlist, không trùng bài, không vượt 200 bài', () => {
    expect(data.PLAYLISTS).toHaveLength(3);
    for (const playlist of data.PLAYLISTS) {
      expect(playlist.name.length).toBeLessThanOrEqual(100);
      expect(playlist.tracks.length).toBeLessThanOrEqual(MAX_PLAYLIST_TRACKS);
      expect(new Set(playlist.tracks).size).toBe(playlist.tracks.length);
    }
  });

  it('playlist của follower chỉ chứa bài public đã duyệt (follower có quyền xem)', () => {
    const followerPlaylists = data.PLAYLISTS.filter((p) => p.owner === 'follower');

    for (const trackKey of followerPlaylists.flatMap((p) => p.tracks)) {
      expect(trackByKey[trackKey]).toMatchObject({ visibility: 'public', status: 'approved' });
    }
  });

  it('quan hệ theo dõi: không tự theo dõi mình, không trùng', () => {
    const pairs = data.FOLLOWS.map((f) => `${f.follower}:${f.following}`);

    expect(new Set(pairs).size).toBe(pairs.length);
    for (const follow of data.FOLLOWS) {
      expect(follow.follower).not.toBe(follow.following);
    }
  });
});
