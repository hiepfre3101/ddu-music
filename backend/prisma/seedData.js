/**
 * Dữ liệu mẫu cố định (deterministic) cho `npm run seed` và cho kiểm thử.
 * Các bản ghi tham chiếu nhau bằng `key` thay vì id để không phụ thuộc auto-increment.
 */

const SEED_PASSWORD = 'Ddu@12345';

const USERS = [
  {
    key: 'admin',
    email: 'admin@ddu.test',
    displayName: 'Ban Chủ nhiệm',
    role: 'admin',
    bio: 'Tài khoản Ban Chủ nhiệm CLB Âm nhạc Đại học Đông Đô',
  },
  {
    key: 'media',
    email: 'media@ddu.test',
    displayName: 'Ban Truyền thông',
    role: 'media',
    bio: 'Duyệt bài công khai và quản lý nội dung',
  },
  {
    key: 'event',
    email: 'event@ddu.test',
    displayName: 'Ban Sự kiện',
    role: 'event',
  },
  {
    key: 'leader',
    email: 'leader@ddu.test',
    displayName: 'Trưởng nhóm Guitar',
    role: 'leader',
    instrumentGroup: 'guitar',
    bio: 'Phụ trách nhóm Guitar, Ban Chuyên môn',
  },
  {
    key: 'member1',
    email: 'member1@ddu.test',
    displayName: 'Minh Anh',
    role: 'member',
    instrumentGroup: 'vocal',
    bio: 'Thích hát ballad và acoustic',
  },
  {
    key: 'member2',
    email: 'member2@ddu.test',
    displayName: 'Quốc Bảo',
    role: 'member',
    instrumentGroup: 'piano',
  },
  {
    key: 'follower',
    email: 'follower@ddu.test',
    displayName: 'Người hâm mộ',
    role: 'follower',
  },
];

// Cột: key, owner, title, genre, instrumentGroup, visibility, status, format, playCount, daysAgo
// prettier-ignore
const TRACK_ROWS = [
  ['t01', 'member1', 'Chiều sân trường', 'ballad', 'vocal', 'public', 'approved', 'mp3', 128, 1],
  ['t02', 'member1', 'Gió qua hành lang', 'acoustic', 'guitar', 'public', 'approved', 'm4a', 86, 2],
  ['t03', 'member1', 'Bản nháp số 7', 'pop', 'vocal', 'internal', 'approved', 'wav', 12, 3],
  ['t04', 'member1', 'Đêm Open Mic đầu tiên', 'indie', 'band', 'public', 'approved', 'mp3', 240, 5],
  ['t05', 'member1', 'Thử giọng mùa thu', 'ballad', 'vocal', 'public', 'pending', 'mp3', 0, 0],
  ['t06', 'member1', 'Lời ru phòng tập', 'acoustic', 'vocal', 'internal', 'approved', 'm4a', 40, 8],
  ['t07', 'member1', 'Cover chưa ổn', 'pop', 'vocal', 'public', 'rejected', 'mp3', 0, 10],
  ['t08', 'member1', 'Tập hát bè', 'other', 'vocal', 'internal', 'pending', 'wav', 0, 1],
  ['t09', 'member2', 'Piano buổi sáng', 'ballad', 'piano', 'public', 'approved', 'wav', 175, 4],
  ['t10', 'member2', 'Nhịp phím đen', 'edm', 'piano', 'public', 'approved', 'mp3', 64, 6],
  ['t11', 'member2', 'Etude cho người mới', 'other', 'piano', 'internal', 'approved', 'mp3', 22, 7],
  ['t12', 'member2', 'Bản phối thử nghiệm', 'edm', 'piano', 'public', 'pending', 'm4a', 0, 0],
  ['t13', 'member2', 'Mưa trên mái tôn', 'ballad', 'piano', 'internal', 'rejected', 'mp3', 0, 12],
  ['t14', 'member2', 'Đoạn intro bị ẩn', 'pop', 'piano', 'public', 'hidden', 'mp3', 15, 15],
  ['t15', 'leader', 'Riff mở màn', 'rock', 'guitar', 'public', 'approved', 'mp3', 310, 9],
  ['t16', 'leader', 'Hướng dẫn quạt chả', 'acoustic', 'guitar', 'internal', 'approved', 'm4a', 95, 11],
  ['t17', 'leader', 'Phòng tập tầng 3', 'rock', 'band', 'public', 'approved', 'wav', 150, 13],
  ['t18', 'leader', 'Rap về deadline', 'rap', 'vocal', 'public', 'pending', 'mp3', 0, 2],
  ['t19', 'media', 'Teaser đêm nhạc cuối năm', 'pop', 'band', 'public', 'approved', 'm4a', 420, 3],
  ['t20', 'admin', 'Lời chào tân sinh viên', 'acoustic', 'vocal', 'public', 'approved', 'mp3', 205, 14],
];

const TRACKS = TRACK_ROWS.map(
  ([
    key,
    owner,
    title,
    genre,
    instrumentGroup,
    visibility,
    status,
    format,
    playCount,
    daysAgo,
  ]) => ({
    key,
    owner,
    title,
    description: `Bản thu mẫu "${title}" của CLB Âm nhạc Đông Đô.`,
    genre,
    instrumentGroup,
    visibility,
    status,
    format,
    playCount,
    daysAgo,
  }),
);

// [user, track, timestampSec, content]
const COMMENT_ROWS = [
  ['follower', 't01', 2, 'Đoạn mở đầu nghe rất cuốn!'],
  ['member2', 't01', 5, 'Chỗ này lên nốt hơi chênh một chút'],
  ['leader', 't01', 9, 'Điệp khúc ổn rồi, giữ hơi thêm nhé'],
  ['leader', 't03', 4, 'Bản nháp nhưng hướng đi tốt'],
  ['member2', 't04', 0, 'Không khí đêm đó vui quá'],
  ['follower', 't04', 7, 'Ước gì được đi xem trực tiếp'],
  ['member1', 't09', 3, 'Tiếng piano trong veo'],
  ['admin', 't09', 10, 'Đề xuất bài này cho đêm nhạc cuối năm'],
  ['member1', 't15', 1, 'Riff này phải xin tab mới được'],
  ['member2', 't15', 6, 'Đoạn solo đỉnh'],
  ['follower', 't19', 11, 'Hóng đêm nhạc!'],
];

const COMMENTS = COMMENT_ROWS.map(([user, track, timestampSec, content]) => ({
  user,
  track,
  timestampSec,
  content,
}));

// [user, track]
const LIKES = [
  ['follower', 't01'],
  ['follower', 't04'],
  ['follower', 't09'],
  ['follower', 't15'],
  ['follower', 't19'],
  ['follower', 't20'],
  ['member1', 't09'],
  ['member1', 't15'],
  ['member1', 't17'],
  ['member2', 't01'],
  ['member2', 't04'],
  ['member2', 't15'],
  ['leader', 't01'],
  ['leader', 't03'],
  ['leader', 't09'],
  ['media', 't04'],
  ['admin', 't15'],
  ['admin', 't19'],
].map(([user, track]) => ({ user, track }));

const PLAYLISTS = [
  { owner: 'member1', name: 'Nhạc ôn thi', isPublic: true, tracks: ['t09', 't15', 't20', 't01'] },
  { owner: 'member1', name: 'Góc acoustic', isPublic: false, tracks: ['t02', 't16', 't06'] },
  { owner: 'follower', name: 'Yêu thích của tôi', isPublic: true, tracks: ['t19', 't01', 't04'] },
];

// [follower, following]
const FOLLOWS = [
  ['follower', 'member1'],
  ['follower', 'member2'],
  ['follower', 'leader'],
  ['member1', 'member2'],
  ['member2', 'member1'],
  ['member1', 'leader'],
  ['leader', 'admin'],
  ['media', 'member1'],
].map(([follower, following]) => ({ follower, following }));

module.exports = { SEED_PASSWORD, USERS, TRACKS, COMMENTS, LIKES, PLAYLISTS, FOLLOWS };
