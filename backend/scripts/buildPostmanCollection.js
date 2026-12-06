/**
 * Sinh Postman collection + environment cho Newman (Phase 9).
 * Chạy: npm run postman:build -w backend  → docs/postman/*.json
 * Yêu cầu khi chạy Newman: backend đang chạy trên CSDL vừa `npm run seed`.
 */
const fs = require('node:fs');
const path = require('node:path');

const OUT_DIR = path.resolve(__dirname, '../../docs/postman');
const FIXTURE = 'backend/tests/fixtures/valid.mp3'; // đường dẫn tính từ thư mục gốc repo

const json = (value) => ({
  mode: 'raw',
  raw: JSON.stringify(value),
  options: { raw: { language: 'json' } },
});

/** Script kiểm tra: status + định dạng response chuẩn (+ mã lỗi nếu có). */
function checks(status, errorCode, extra = []) {
  const lines = [
    `pm.test('HTTP ${status}', () => pm.response.to.have.status(${status}));`,
    `const body = pm.response.json();`,
    errorCode
      ? `pm.test('Lỗi ${errorCode}', () => { pm.expect(body.success).to.eql(false); pm.expect(body.error.code).to.eql('${errorCode}'); });`
      : `pm.test('success = true', () => pm.expect(body.success).to.eql(true));`,
    `pm.test('Có header X-Request-Id', () => pm.response.to.have.header('X-Request-Id'));`,
    ...extra,
  ];
  return [{ listen: 'test', script: { type: 'text/javascript', exec: lines } }];
}

function request(name, method, url, { token, body, status = 200, error, extra } = {}) {
  const header = [];
  if (token) header.push({ key: 'Authorization', value: `Bearer {{${token}}}` });
  if (body && body.mode === 'raw') header.push({ key: 'Content-Type', value: 'application/json' });
  return {
    name,
    event: checks(status, error, extra),
    request: { method, header, body, url: `{{baseUrl}}${url}` },
  };
}

const login = (email, tokenVar) =>
  request(`Đăng nhập ${email}`, 'POST', '/auth/login', {
    body: json({ email, password: '{{password}}' }),
    extra: [`pm.environment.set('${tokenVar}', body.data.token);`],
  });

const folders = [
  {
    name: 'FR-N1 Xác thực',
    item: [
      request('Health', 'GET', '/health'),
      login('member1@ddu.test', 'memberToken'),
      login('follower@ddu.test', 'followerToken'),
      login('media@ddu.test', 'mediaToken'),
      request('TC-UC-N1-02 sai mật khẩu', 'POST', '/auth/login', {
        body: json({ email: 'member1@ddu.test', password: 'SaiMatKhau1' }),
        status: 401,
        error: 'INVALID_CREDENTIALS',
      }),
      request('TC-UC-N1-01 mật khẩu 7 ký tự', 'POST', '/auth/register', {
        body: json({ email: 'moi@ddu.test', password: '1234567', displayName: 'Mới' }),
        status: 400,
        error: 'VALIDATION_ERROR',
      }),
      request('GET /auth/me', 'GET', '/auth/me', { token: 'memberToken' }),
    ],
  },
  {
    name: 'FR-N2-01/09/10 Tải lên, sửa, duyệt',
    item: [
      request('TC-UC-N2-01 member tải MP3 công khai → pending', 'POST', '/tracks', {
        token: 'memberToken',
        status: 201,
        body: {
          mode: 'formdata',
          formdata: [
            { key: 'audio', type: 'file', src: FIXTURE },
            { key: 'title', value: 'Bản thu từ Newman', type: 'text' },
            { key: 'genre', value: 'pop', type: 'text' },
            { key: 'instrumentGroup', value: 'vocal', type: 'text' },
            { key: 'visibility', value: 'public', type: 'text' },
          ],
        },
        extra: [
          `pm.test('pending', () => pm.expect(body.data.status).to.eql('pending'));`,
          `pm.environment.set('newTrackId', body.data.id);`,
        ],
      }),
      request('TC-UC-N2-01 follower tải lên → FORBIDDEN', 'POST', '/tracks', {
        token: 'followerToken',
        status: 403,
        error: 'FORBIDDEN',
      }),
      request('TC-UC-N2-09 chủ bài sửa tiêu đề', 'PATCH', '/tracks/{{newTrackId}}', {
        token: 'memberToken',
        body: json({ title: 'Đã sửa bởi Newman' }),
      }),
      request('TC-UC-N2-10 danh sách chờ duyệt', 'GET', '/moderation/tracks', {
        token: 'mediaToken',
      }),
      request('TC-UC-N2-10 duyệt bài', 'PATCH', '/moderation/tracks/{{newTrackId}}', {
        token: 'mediaToken',
        body: json({ status: 'approved' }),
      }),
    ],
  },
  {
    name: 'FR-N2-02/03 Khám phá, chi tiết, lượt nghe',
    item: [
      request('TC-UC-N2-02 khám phá (khách)', 'GET', '/tracks?sort=popular', {
        extra: [
          `pm.test('Có meta phân trang', () => pm.expect(body.meta.pageSize).to.eql(20));`,
          `pm.environment.set('trackId', body.data[0].id);`,
        ],
      }),
      request('TC-UC-N2-02 genre sai', 'GET', '/tracks?genre=jazz', {
        status: 400,
        error: 'VALIDATION_ERROR',
      }),
      request('TC-UC-N2-03 chi tiết', 'GET', '/tracks/{{trackId}}', { token: 'followerToken' }),
      request('TC-UC-N2-03 lượt nghe lần 1', 'POST', '/tracks/{{trackId}}/plays', {
        token: 'followerToken',
      }),
      request(
        'TC-UC-N2-03 lượt nghe lần 2 trong 30 phút → không cộng',
        'POST',
        '/tracks/{{trackId}}/plays',
        {
          token: 'followerToken',
          extra: [`pm.test('counted = false', () => pm.expect(body.data.counted).to.eql(false));`],
        },
      ),
    ],
  },
  {
    name: 'FR-N2-04/05 Thích, bình luận',
    item: [
      request('TC-UC-N2-04 thích', 'POST', '/tracks/{{newTrackId}}/likes', {
        token: 'followerToken',
        status: 201,
      }),
      request('TC-UC-N2-04 thích lại → ALREADY_LIKED', 'POST', '/tracks/{{newTrackId}}/likes', {
        token: 'followerToken',
        status: 409,
        error: 'ALREADY_LIKED',
      }),
      request('TC-UC-N2-05 bình luận tại giây 3', 'POST', '/tracks/{{newTrackId}}/comments', {
        token: 'followerToken',
        status: 201,
        body: json({ content: 'Newman nghe thử', timestampSec: 3 }),
        extra: [`pm.environment.set('commentId', body.data.id);`],
      }),
      request(
        'TC-UC-N2-05 mốc vượt thời lượng → INVALID_TIMESTAMP',
        'POST',
        '/tracks/{{newTrackId}}/comments',
        {
          token: 'followerToken',
          status: 400,
          body: json({ content: 'Quá mốc', timestampSec: 9999 }),
          error: 'INVALID_TIMESTAMP',
        },
      ),
      request('TC-UC-N2-05 người khác xóa → FORBIDDEN', 'DELETE', '/comments/{{commentId}}', {
        token: 'memberToken',
        status: 403,
        error: 'FORBIDDEN',
      }),
    ],
  },
  {
    name: 'FR-N2-06 Playlist',
    item: [
      request('TC-UC-N2-06 tạo playlist', 'POST', '/playlists', {
        token: 'followerToken',
        status: 201,
        body: json({ name: 'Playlist Newman', isPublic: true }),
        extra: [`pm.environment.set('playlistId', body.data.id);`],
      }),
      request('TC-UC-N2-06 thêm bài', 'POST', '/playlists/{{playlistId}}/tracks', {
        token: 'followerToken',
        status: 201,
        body: json({ trackId: '{{trackId}}' }),
      }),
      request(
        'TC-UC-N2-06 thêm trùng → DUPLICATE_TRACK_IN_PLAYLIST',
        'POST',
        '/playlists/{{playlistId}}/tracks',
        {
          token: 'followerToken',
          status: 409,
          body: json({ trackId: '{{trackId}}' }),
          error: 'DUPLICATE_TRACK_IN_PLAYLIST',
        },
      ),
    ],
  },
  {
    name: 'FR-N2-07/08 Theo dõi, bảng tin',
    item: [
      request('TC-UC-N2-07 hồ sơ', 'GET', '/users/{{memberId}}'),
      request(
        'TC-UC-N2-07 tự theo dõi → CANNOT_FOLLOW_SELF',
        'POST',
        '/users/{{memberId}}/follow',
        {
          token: 'memberToken',
          status: 400,
          error: 'CANNOT_FOLLOW_SELF',
        },
      ),
      request('TC-UC-N2-08 bảng tin', 'GET', '/feed', { token: 'followerToken' }),
    ],
  },
];

// trackId trong body JSON phải là số: Postman thay biến trong chuỗi → bỏ dấu nháy
for (const folder of folders) {
  for (const item of folder.item) {
    const body = item.request.body;
    if (body?.mode === 'raw') body.raw = body.raw.replace('"{{trackId}}"', '{{trackId}}');
  }
}

// Lấy id của member1 từ /auth/me
folders[0].item[6].event[0].script.exec.push(`pm.environment.set('memberId', body.data.id);`);

const collection = {
  info: {
    name: 'DDU Music Hub — N2',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  item: folders,
};
const environment = {
  name: 'DDU Music Hub — local',
  values: [
    { key: 'baseUrl', value: 'http://localhost:3000/api/v1', enabled: true },
    { key: 'password', value: 'Ddu@12345', enabled: true },
  ],
};

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(
  path.join(OUT_DIR, 'ddu-music-hub.postman_collection.json'),
  `${JSON.stringify(collection, null, 2)}\n`,
);
fs.writeFileSync(
  path.join(OUT_DIR, 'local.postman_environment.json'),
  `${JSON.stringify(environment, null, 2)}\n`,
);
console.log(`Đã ghi collection + environment vào ${OUT_DIR}`);
