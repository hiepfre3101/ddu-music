const {
  buildListedTrackWhere,
  buildProfileTrackWhere,
  canViewTrack,
} = require('../../src/services/trackAccess.service');

const OWNER_ID = 100;
const ROLES = ['follower', 'member', 'leader', 'media', 'event', 'admin'];
const userOf = (role, id = 1) => ({ id, role });
const trackOf = (visibility, status) => ({ id: 9, userId: OWNER_ID, visibility, status });

/** Kết quả mong đợi cho người xem không phải chủ bài: [khách, ...ROLES]. */
const EXPECTED = {
  'public + approved': [true, true, true, true, true, true, true],
  'internal + approved': [false, false, true, true, true, true, true],
  'public + pending': [false, false, false, false, true, false, true],
  'internal + pending': [false, false, false, false, true, false, true],
  'public + rejected': [false, false, false, false, true, false, true],
  'internal + rejected': [false, false, false, false, true, false, true],
  'public + hidden': [false, false, false, false, true, false, true],
};

describe('canViewTrack — quy tắc quyền xem bản thu (PLAN mục 3)', () => {
  describe.each(Object.entries(EXPECTED))('bài %s', (combo, [guestResult, ...roleResults]) => {
    const [visibility, status] = combo.split(' + ');
    const track = trackOf(visibility, status);

    it(`khách → ${guestResult}`, () => {
      expect(canViewTrack(null, track)).toBe(guestResult);
    });

    it.each(ROLES.map((role, index) => [role, roleResults[index]]))(
      'vai trò %s (không phải chủ bài) → %s',
      (role, expected) => {
        expect(canViewTrack(userOf(role), track)).toBe(expected);
      },
    );
  });

  it('nhánh "chủ bài luôn xem được": mọi vai trò, mọi trạng thái', () => {
    for (const role of ROLES) {
      for (const status of ['pending', 'approved', 'rejected', 'hidden']) {
        for (const visibility of ['public', 'internal']) {
          expect(canViewTrack(userOf(role, OWNER_ID), trackOf(visibility, status))).toBe(true);
        }
      }
    }
  });

  it('event ngang cấp media nhưng không xem được bài chưa duyệt của người khác', () => {
    expect(canViewTrack(userOf('event'), trackOf('public', 'pending'))).toBe(false);
    expect(canViewTrack(userOf('media'), trackOf('public', 'pending'))).toBe(true);
  });

  it('vai trò lạ (dữ liệu hỏng) chỉ xem được bài public đã duyệt', () => {
    expect(canViewTrack(userOf('ghost'), trackOf('public', 'approved'))).toBe(true);
    expect(canViewTrack(userOf('ghost'), trackOf('internal', 'approved'))).toBe(false);
  });
});

describe('buildListedTrackWhere — điều kiện cho danh sách khám phá', () => {
  it('khách và follower: chỉ bài public đã duyệt', () => {
    expect(buildListedTrackWhere(null)).toEqual({ status: 'approved', visibility: 'public' });
    expect(buildListedTrackWhere(userOf('follower'))).toEqual({
      status: 'approved',
      visibility: 'public',
    });
  });

  it.each(['member', 'leader', 'media', 'event', 'admin'])(
    '%s: mọi bài đã duyệt (public + internal)',
    (role) => {
      expect(buildListedTrackWhere(userOf(role))).toEqual({ status: 'approved' });
    },
  );

  it('mọi bài khớp điều kiện đều qua được canViewTrack (danh sách không lộ bài)', () => {
    const viewers = [null, ...ROLES.map((role) => userOf(role))];
    const combos = Object.keys(EXPECTED).map((combo) => trackOf(...combo.split(' + ')));
    for (const viewer of viewers) {
      const where = buildListedTrackWhere(viewer);
      const listed = combos.filter((track) =>
        Object.entries(where).every(([key, value]) => track[key] === value),
      );
      for (const track of listed) expect(canViewTrack(viewer, track)).toBe(true);
    }
  });
});

describe('buildProfileTrackWhere — bài trên trang hồ sơ (FR-N2-07)', () => {
  it('chủ hồ sơ, media, admin: mọi bài của người đó', () => {
    expect(buildProfileTrackWhere(userOf('member', OWNER_ID), OWNER_ID)).toEqual({
      userId: OWNER_ID,
    });
    expect(buildProfileTrackWhere(userOf('media'), OWNER_ID)).toEqual({ userId: OWNER_ID });
    expect(buildProfileTrackWhere(userOf('admin'), OWNER_ID)).toEqual({ userId: OWNER_ID });
  });

  it('khách, member khác, event: chỉ bài đã duyệt theo quyền xem', () => {
    expect(buildProfileTrackWhere(null, OWNER_ID)).toEqual({
      status: 'approved',
      visibility: 'public',
      userId: OWNER_ID,
    });
    expect(buildProfileTrackWhere(userOf('event'), OWNER_ID)).toEqual({
      status: 'approved',
      userId: OWNER_ID,
    });
  });
});
