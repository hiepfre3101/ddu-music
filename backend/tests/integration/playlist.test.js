const request = require('supertest');
const { createApp } = require('../../src/app');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { bearer, tokenForEmail } = require('../helpers/auth');

const app = createApp();
let trackIds;
let userIds;
let tokens;
let playlists; // tên → id của 3 playlist seed

function api(method, path, token) {
  const req = request(app)[method](`/api/v1${path}`);
  return token ? req.set('Authorization', bearer(token)) : req;
}

async function createPlaylist(token, body = { name: 'Playlist thử' }) {
  return (await api('post', '/playlists', token).send(body)).body.data;
}

const trackIdsOf = (res) => res.body.data.tracks.map((track) => track.id);

beforeAll(async () => {
  ({ trackIds, userIds } = await seedDatabase(prisma));
  tokens = {
    follower: await tokenForEmail('follower@ddu.test'),
    member1: await tokenForEmail('member1@ddu.test'),
    member2: await tokenForEmail('member2@ddu.test'),
    admin: await tokenForEmail('admin@ddu.test'),
  };
  const rows = await prisma.playlist.findMany();
  playlists = Object.fromEntries(rows.map((row) => [row.name, row.id]));
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('FR-N2-06 Playlist — tạo, xem, đổi tên, xóa', () => {
  it('TC-UC-N2-06-01 tạo playlist → 201, mặc định riêng tư, 0 bài', async () => {
    const res = await api('post', '/playlists', tokens.member2).send({ name: '  Nhạc chạy bộ ' });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      name: 'Nhạc chạy bộ',
      isPublic: false,
      trackCount: 0,
      owner: { id: userIds.member2 },
    });
  });

  it('TC-UC-N2-06-02 tên rỗng, tên 101 ký tự, isPublic sai kiểu → VALIDATION_ERROR', async () => {
    for (const body of [
      { name: ' ' },
      { name: 'a'.repeat(101) },
      { name: 'ok', isPublic: 'yes' },
    ]) {
      const res = await api('post', '/playlists', tokens.member2).send(body);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    }
    const maxLength = await api('post', '/playlists', tokens.member2).send({
      name: 'a'.repeat(100),
    });
    expect(maxLength.status).toBe(201);
  });

  it('TC-UC-N2-06-03 khách tạo hoặc xem "playlist của tôi" → UNAUTHORIZED', async () => {
    expect((await api('post', '/playlists').send({ name: 'x' })).status).toBe(401);
    expect((await api('get', '/playlists')).status).toBe(401);
  });

  it('TC-UC-N2-06-04 GET /playlists chỉ trả playlist của chính mình, kèm số bài', async () => {
    const res = await api('get', '/playlists', tokens.member1);

    expect(res.status).toBe(200);
    expect(res.body.data.map((playlist) => playlist.name).sort()).toEqual([
      'Góc acoustic',
      'Nhạc ôn thi',
    ]);
    const onThi = res.body.data.find((playlist) => playlist.name === 'Nhạc ôn thi');
    expect(onThi.trackCount).toBe(4);
  });

  it('TC-UC-N2-06-05 xem playlist công khai: khách xem được, bài theo đúng thứ tự', async () => {
    const res = await api('get', `/playlists/${playlists['Nhạc ôn thi']}`);

    expect(res.status).toBe(200);
    expect(trackIdsOf(res)).toEqual([trackIds.t09, trackIds.t15, trackIds.t20, trackIds.t01]);
    expect(res.body.data.tracks[0]).toMatchObject({ position: 1, title: 'Piano buổi sáng' });
  });

  it('TC-UC-N2-06-06 playlist riêng tư: chủ xem được, người khác và khách → NOT_FOUND', async () => {
    const id = playlists['Góc acoustic'];

    expect((await api('get', `/playlists/${id}`, tokens.member1)).status).toBe(200);
    expect((await api('get', `/playlists/${id}`, tokens.member2)).status).toBe(404);
    expect((await api('get', `/playlists/${id}`)).body.error.code).toBe('NOT_FOUND');
  });

  it('TC-UC-N2-06-07 chi tiết không lộ bài người xem không có quyền xem', async () => {
    const id = playlists['Góc acoustic']; // t02 public, t16 + t06 internal
    await api('patch', `/playlists/${id}`, tokens.member1).send({ isPublic: true });

    const asGuest = await api('get', `/playlists/${id}`);
    const asOwner = await api('get', `/playlists/${id}`, tokens.member1);

    expect(trackIdsOf(asGuest)).toEqual([trackIds.t02]);
    expect(trackIdsOf(asOwner)).toEqual([trackIds.t02, trackIds.t16, trackIds.t06]);
  });

  it('TC-UC-N2-06-08 đổi tên + chuyển công khai/riêng tư → 200', async () => {
    const created = await createPlaylist(tokens.member2);

    const res = await api('patch', `/playlists/${created.id}`, tokens.member2).send({
      name: 'Tên mới',
      isPublic: true,
    });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ name: 'Tên mới', isPublic: true });
  });

  it('TC-UC-N2-06-09 sửa không gửi trường nào → VALIDATION_ERROR', async () => {
    const created = await createPlaylist(tokens.member2);

    const res = await api('patch', `/playlists/${created.id}`, tokens.member2).send({});

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TC-UC-N2-06-10 người khác sửa/xóa playlist công khai → FORBIDDEN (kể cả admin)', async () => {
    const id = playlists['Nhạc ôn thi'];

    expect(
      (await api('patch', `/playlists/${id}`, tokens.member2).send({ name: 'x' })).status,
    ).toBe(403);
    expect((await api('delete', `/playlists/${id}`, tokens.admin)).body.error.code).toBe(
      'FORBIDDEN',
    );
  });

  it('TC-UC-N2-06-11 chủ xóa playlist → 200, bài trong playlist bị xóa theo, bản thu vẫn còn', async () => {
    const id = playlists['Yêu thích của tôi'];

    const res = await api('delete', `/playlists/${id}`, tokens.follower);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id });
    expect(await prisma.playlistTrack.count({ where: { playlistId: id } })).toBe(0);
    expect(await prisma.track.findUnique({ where: { id: trackIds.t19 } })).not.toBeNull();
    expect((await api('get', `/playlists/${id}`, tokens.follower)).status).toBe(404);
  });
});

describe('FR-N2-06 Playlist — thêm, bớt, sắp xếp bài', () => {
  it('TC-UC-N2-06-12 thêm bài → 201, bài nằm cuối danh sách', async () => {
    const created = await createPlaylist(tokens.member2);

    await api('post', `/playlists/${created.id}/tracks`, tokens.member2).send({
      trackId: trackIds.t01,
    });
    const res = await api('post', `/playlists/${created.id}/tracks`, tokens.member2).send({
      trackId: trackIds.t02,
    });

    expect(res.status).toBe(201);
    expect(trackIdsOf(res)).toEqual([trackIds.t01, trackIds.t02]);
    expect(res.body.data.trackCount).toBe(2);
  });

  it('TC-UC-N2-06-13 thêm trùng bài → DUPLICATE_TRACK_IN_PLAYLIST (409)', async () => {
    const res = await api(
      'post',
      `/playlists/${playlists['Nhạc ôn thi']}/tracks`,
      tokens.member1,
    ).send({ trackId: trackIds.t09 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_TRACK_IN_PLAYLIST');
  });

  it('TC-UC-N2-06-14 thêm bài không xem được (follower thêm bài internal) → NOT_FOUND', async () => {
    const created = await createPlaylist(tokens.follower);

    const res = await api('post', `/playlists/${created.id}/tracks`, tokens.follower).send({
      trackId: trackIds.t03,
    });

    expect(res.status).toBe(404);
  });

  it('TC-UC-N2-06-15 người khác thêm bài vào playlist → FORBIDDEN; trackId sai → VALIDATION_ERROR', async () => {
    const id = playlists['Nhạc ôn thi'];

    const other = await api('post', `/playlists/${id}/tracks`, tokens.member2).send({
      trackId: trackIds.t02,
    });
    const invalid = await api('post', `/playlists/${id}/tracks`, tokens.member1).send({
      trackId: 'abc',
    });

    expect(other.body.error.code).toBe('FORBIDDEN');
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TC-UC-N2-06-16 thêm bài thứ 201 → PLAYLIST_FULL (422); bài thứ 200 vẫn được', async () => {
    const created = await createPlaylist(tokens.member2, { name: 'Playlist đầy' });
    await prisma.track.createMany({
      data: Array.from({ length: 201 }, (_, index) => ({
        userId: userIds.member2,
        title: `Bài số ${index + 1}`,
        genre: 'other',
        instrumentGroup: 'other',
        visibility: 'public',
        status: 'approved',
        audioUrl: '/uploads/seed/t01.mp3',
        audioPublicId: `test/full-${index}.mp3`,
        format: 'mp3',
        sizeBytes: 1000,
        durationSec: 12,
      })),
    });
    const bulk = await prisma.track.findMany({
      where: { title: { startsWith: 'Bài số ' } },
      orderBy: { id: 'asc' },
    });
    await prisma.playlistTrack.createMany({
      data: bulk.slice(0, 199).map((track, index) => ({
        playlistId: created.id,
        trackId: track.id,
        position: index + 1,
      })),
    });
    const url = `/playlists/${created.id}/tracks`;

    const the200th = await api('post', url, tokens.member2).send({ trackId: bulk[199].id });
    const the201st = await api('post', url, tokens.member2).send({ trackId: bulk[200].id });

    expect(the200th.status).toBe(201);
    expect(the200th.body.data.trackCount).toBe(200);
    expect(the201st.status).toBe(422);
    expect(the201st.body.error.code).toBe('PLAYLIST_FULL');
  });

  it('TC-UC-N2-06-17 bớt bài → 200; bớt bài không có trong playlist → NOT_FOUND', async () => {
    const id = playlists['Nhạc ôn thi'];

    const res = await api('delete', `/playlists/${id}/tracks/${trackIds.t20}`, tokens.member1);
    const again = await api('delete', `/playlists/${id}/tracks/${trackIds.t20}`, tokens.member1);

    expect(res.status).toBe(200);
    expect(trackIdsOf(res)).toEqual([trackIds.t09, trackIds.t15, trackIds.t01]);
    expect(again.status).toBe(404);
  });

  it('TC-UC-N2-06-18 sắp xếp lại đúng thứ tự gửi lên', async () => {
    const id = playlists['Nhạc ôn thi']; // hiện tại: t09, t15, t01
    const order = [trackIds.t01, trackIds.t09, trackIds.t15];

    const res = await api('put', `/playlists/${id}/tracks/order`, tokens.member1).send({
      trackIds: order,
    });
    const reloaded = await api('get', `/playlists/${id}`);

    expect(res.status).toBe(200);
    expect(trackIdsOf(res)).toEqual(order);
    expect(trackIdsOf(reloaded)).toEqual(order);
    expect(reloaded.body.data.tracks.map((track) => track.position)).toEqual([1, 2, 3]);
  });

  it('TC-UC-N2-06-19 sắp xếp thiếu bài, thừa bài, trùng bài → VALIDATION_ERROR, thứ tự giữ nguyên', async () => {
    const id = playlists['Nhạc ôn thi'];
    const url = `/playlists/${id}/tracks/order`;
    const bodies = [
      { trackIds: [trackIds.t01, trackIds.t09] },
      { trackIds: [trackIds.t01, trackIds.t09, trackIds.t15, trackIds.t02] },
      { trackIds: [trackIds.t01, trackIds.t01, trackIds.t09] },
      { trackIds: 'abc' },
    ];

    for (const body of bodies) {
      const res = await api('put', url, tokens.member1).send(body);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    }
    expect(trackIdsOf(await api('get', `/playlists/${id}`))).toEqual([
      trackIds.t01,
      trackIds.t09,
      trackIds.t15,
    ]);
  });

  it('TC-UC-N2-06-20 người khác sắp xếp → FORBIDDEN', async () => {
    const res = await api(
      'put',
      `/playlists/${playlists['Nhạc ôn thi']}/tracks/order`,
      tokens.member2,
    ).send({ trackIds: [trackIds.t09, trackIds.t15, trackIds.t01] });

    expect(res.status).toBe(403);
  });
});
