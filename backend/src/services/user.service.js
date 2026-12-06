const AppError = require('../utils/AppError');
const followRepository = require('../repositories/follow.repository');
const trackRepository = require('../repositories/track.repository');
const userRepository = require('../repositories/user.repository');
const { buildPaginationMeta, toSkipTake } = require('../utils/pagination');
const { toTrackDto } = require('../utils/trackPresenter');
const { buildListedTrackWhere, buildProfileTrackWhere } = require('./trackAccess.service');

const NEWEST_FIRST = Object.freeze([{ createdAt: 'desc' }, { id: 'desc' }]);

async function findProfileOrThrow(userId) {
  const profile = await userRepository.findProfileById(userId);
  if (!profile) throw new AppError('NOT_FOUND', 'Không tìm thấy người dùng');
  return profile;
}

/** FR-N2-07: hồ sơ + số người theo dõi / đang theo dõi + bài của họ (theo quyền xem). */
async function getProfile({ viewer, userId, page }) {
  const { _count: counts, ...profile } = await findProfileOrThrow(userId);
  const isFollowing = viewer
    ? await followRepository.exists({ followerId: viewer.id, followingId: userId })
    : false;
  const { items, total } = await trackRepository.findPage({
    where: buildProfileTrackWhere(viewer, userId),
    orderBy: NEWEST_FIRST,
    ...toSkipTake(page),
  });
  return {
    profile: {
      ...profile,
      followerCount: counts.followers,
      followingCount: counts.following,
      isFollowing,
    },
    tracks: items.map(toTrackDto),
    meta: buildPaginationMeta({ page, total }),
  };
}

/** FR-N2-07: theo dõi / bỏ theo dõi (idempotent). Không tự theo dõi mình. */
async function setFollowing({ viewer, userId, following }) {
  if (viewer.id === userId) throw new AppError('CANNOT_FOLLOW_SELF');
  await findProfileOrThrow(userId);
  const pair = { followerId: viewer.id, followingId: userId };
  if (following) await followRepository.create(pair);
  else await followRepository.remove(pair);
  return { following, followerCount: await followRepository.countFollowers(userId) };
}

/** FR-N2-08: bài mới của người mình theo dõi, chỉ bài mình được xem, mới nhất trước. */
async function getFeed({ viewer, page }) {
  const followingIds = await followRepository.findFollowingIds(viewer.id);
  const { items, total } = await trackRepository.findPage({
    where: { ...buildListedTrackWhere(viewer), userId: { in: followingIds } },
    orderBy: NEWEST_FIRST,
    ...toSkipTake(page),
  });
  return { items: items.map(toTrackDto), meta: buildPaginationMeta({ page, total }) };
}

module.exports = { getProfile, setFollowing, getFeed };
