# Tài liệu API — DDU Music Hub

Tiền tố chung: `/api/v1`. Body gửi lên dạng JSON (trừ upload file dùng `multipart/form-data`).

## 1. Định dạng response

**Thành công**

```json
{ "success": true, "data": { "...": "..." } }
```

Khi phân trang có thêm `meta`:

```json
{ "success": true, "data": [], "meta": { "page": 1, "pageSize": 20, "total": 57, "totalPages": 3 } }
```

**Lỗi**

```json
{ "success": false, "error": { "code": "FILE_TOO_LARGE", "message": "File vượt quá dung lượng cho phép (15 MB)" } }
```

## 2. Header chung

| Header | Chiều | Ý nghĩa |
|---|---|---|
| `X-Request-Id` | Response | Mã định danh request (UUID), trùng với `requestId` trong log server. Dùng khi báo lỗi |
| `Authorization: Bearer <token>` | Request | JWT, bắt buộc với các API cần đăng nhập (từ Phase 2) |

## 3. Bảng mã lỗi

Nguồn duy nhất: [`backend/src/utils/errorCodes.js`](../backend/src/utils/errorCodes.js).

| Mã lỗi | HTTP | Thông báo mặc định |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Dữ liệu không hợp lệ |
| `UNAUTHORIZED` | 401 | Bạn cần đăng nhập để thực hiện thao tác này |
| `FORBIDDEN` | 403 | Bạn không có quyền thực hiện thao tác này |
| `NOT_FOUND` | 404 | Không tìm thấy tài nguyên |
| `EMAIL_EXISTS` | 409 | Email đã được sử dụng |
| `INVALID_CREDENTIALS` | 401 | Email hoặc mật khẩu không đúng |
| `FILE_REQUIRED` | 400 | Vui lòng chọn file âm thanh |
| `FILE_TOO_LARGE` | 413 | File vượt quá dung lượng cho phép (15 MB) |
| `UNSUPPORTED_FORMAT` | 415 | Chỉ hỗ trợ file MP3, M4A hoặc WAV |
| `INVALID_TIMESTAMP` | 400 | Mốc thời gian không hợp lệ |
| `ALREADY_LIKED` | 409 | Bạn đã thích bản thu này |
| `DUPLICATE_TRACK_IN_PLAYLIST` | 409 | Bản thu đã có trong playlist |
| `PLAYLIST_FULL` | 422 | Playlist đã đạt tối đa 200 bài |
| `CANNOT_FOLLOW_SELF` | 400 | Bạn không thể tự theo dõi chính mình |
| `TRACK_NOT_PENDING` | 409 | Bản thu không ở trạng thái chờ duyệt |
| `INTERNAL_ERROR` | 500 | Đã có lỗi xảy ra, vui lòng thử lại sau |

Ghi chú: frontend có thêm mã `NETWORK_ERROR` (chỉ ở client) khi không nhận được response đúng định dạng từ server.

## 4. Endpoint

### GET /health

Kiểm tra server còn hoạt động. Không cần đăng nhập.

Response `200`:

```json
{ "success": true, "data": { "status": "ok", "uptimeSec": 42 } }
```

### POST /auth/register — FR-N1-01

Đăng ký tài khoản. Không cần đăng nhập. Tài khoản mới luôn có vai trò `follower` (trường `role` gửi lên bị bỏ qua).

| Trường | Kiểu | Ràng buộc |
|---|---|---|
| `email` | string | bắt buộc, đúng định dạng email, chưa tồn tại (không phân biệt hoa thường) |
| `password` | string | bắt buộc, 8–72 ký tự |
| `displayName` | string | bắt buộc, 1–100 ký tự (đã cắt khoảng trắng) |

```json
{ "email": "tan.sinh.vien@ddu.test", "password": "MatKhau123", "displayName": "Tân SV" }
```

Response `201`:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 8, "email": "tan.sinh.vien@ddu.test", "displayName": "Tân SV",
      "avatarUrl": null, "bio": null, "role": "follower", "instrumentGroup": null,
      "createdAt": "2026-12-03T13:49:14.390Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

Lỗi: `VALIDATION_ERROR` (400), `EMAIL_EXISTS` (409).

### POST /auth/login — FR-N1-02

| Trường | Kiểu | Ràng buộc |
|---|---|---|
| `email` | string | bắt buộc |
| `password` | string | bắt buộc |

Response `200`: giống `/auth/register` (`data.user`, `data.token`). JWT ký HS256 bằng `JWT_SECRET`, hạn 7 ngày (`JWT_EXPIRES_IN`).

Lỗi: `VALIDATION_ERROR` (400), `INVALID_CREDENTIALS` (401) — sai email hay sai mật khẩu đều trả cùng lỗi này.

**Đăng xuất:** JWT không lưu ở server, client chỉ cần xóa token.

### GET /auth/me — FR-N1-02

Cần header `Authorization: Bearer <token>`. Trả về người dùng hiện tại; vai trò luôn đọc từ CSDL, không lấy từ token.

Response `200`:

```json
{
  "success": true,
  "data": {
    "id": 5, "email": "member1@ddu.test", "displayName": "Minh Anh", "avatarUrl": null,
    "bio": "Thích hát ballad và acoustic", "role": "member", "instrumentGroup": "vocal",
    "createdAt": "2026-12-03T13:49:14.390Z"
  }
}
```

Lỗi: `UNAUTHORIZED` (401) khi thiếu token, token sai chữ ký, hết hạn, hoặc tài khoản đã bị xóa.

## 5. Phân quyền

Thứ bậc vai trò: `follower` < `member` < `leader` < `media` | `event` < `admin` (`media` và `event` ngang cấp). Khách là người chưa đăng nhập.

| Middleware | Dùng cho | Lỗi |
|---|---|---|
| `requireAuth` | API bắt buộc đăng nhập | `UNAUTHORIZED` |
| `optionalAuth` | API khách vẫn gọi được (có token thì nhận diện người dùng) | `UNAUTHORIZED` nếu token gửi lên không hợp lệ |
| `requireMinRole(role)` | vd. tải bản thu: từ `member` trở lên | `FORBIDDEN` |
| `requireAnyRole(...roles)` | vd. duyệt bài: chỉ `media`, `admin` | `FORBIDDEN` |

## 6. Bản thu

Đối tượng bản thu trả về (dùng chung cho mọi endpoint bên dưới):

```json
{
  "id": 21, "title": "Gió qua hành lang", "description": "Bản thu acoustic",
  "genre": "acoustic", "instrumentGroup": "guitar", "visibility": "public", "status": "pending",
  "audioUrl": "/uploads/tracks/25aa4d86-8953-4d2f-a764-c7a3d65bb1d1.m4a",
  "format": "m4a", "sizeBytes": 73421, "durationSec": 12,
  "playCount": 0, "likeCount": 0, "commentCount": 0,
  "createdAt": "2026-12-03T14:10:00.000Z", "updatedAt": "2026-12-03T14:10:00.000Z",
  "owner": { "id": 5, "displayName": "Minh Anh", "avatarUrl": null }
}
```

`audioUrl` là URL Cloudinary (`STORAGE_DRIVER=cloudinary`) hoặc `/uploads/...` do backend phục vụ (`STORAGE_DRIVER=local`, hỗ trợ Range request để tua).

### Quyền xem bản thu (`canViewTrack`)

Đặt trong `services/trackAccess.service.js`:

| Bài | Ai xem được |
|---|---|
| `public` + `approved` | mọi người, kể cả khách |
| `internal` + `approved` | từ `member` trở lên |
| `pending`, `rejected`, `hidden` | chỉ chủ bài, `media`, `admin` |
| mọi bài | chủ bài, `media`, `admin` luôn xem được |

Không có quyền xem thì API trả `NOT_FOUND` (không để lộ sự tồn tại của bài nội bộ hoặc chưa duyệt).

### GET /tracks?genre=&instrumentGroup=&sort=newest|popular&page=1 — FR-N2-02

Không bắt buộc đăng nhập (gửi token thì thấy thêm bài nội bộ; token sai → `UNAUTHORIZED`).

| Tham số | Giá trị | Mặc định |
|---|---|---|
| `genre` | enum thể loại; rỗng = tất cả | — |
| `instrumentGroup` | enum nhóm nhạc cụ; rỗng = tất cả | — |
| `sort` | `newest` (mới nhất) hoặc `popular` (nhiều lượt nghe, bằng nhau thì mới hơn trước) | `newest` |
| `page` | số nguyên ≥ 1 | 1 |

Danh sách **chỉ gồm bài `approved`**: khách và `follower` thấy bài `public`; từ `member` trở lên thấy thêm bài `internal`. Bài chờ duyệt / bị từ chối không lên danh sách chung (xem ở trang duyệt bài hoặc chi tiết). 20 bài/trang.

Response `200`: mảng đối tượng bản thu + `meta` phân trang. Lỗi: `VALIDATION_ERROR`, `UNAUTHORIZED`.

### GET /tracks/:id — FR-N2-03

Không bắt buộc đăng nhập; theo `canViewTrack`. Response `200`: đối tượng bản thu, thêm trường `likedByMe` (boolean; khách luôn `false`).

Lỗi: `NOT_FOUND` (không tồn tại hoặc không có quyền xem), `VALIDATION_ERROR` (id không phải số nguyên dương), `UNAUTHORIZED` (token sai).

### POST /tracks/:id/plays — FR-N2-03

Ghi 1 lượt nghe. Client (`useAudioPlayer`) gọi khi người dùng **đã nghe thực sự đủ 10 giây** (không tính đoạn tua qua, không tính lúc tạm dừng). Không cần body.

- Đã đăng nhập: chống trùng theo người dùng; khách: theo IP (lưu SHA-256 của IP trộn secret, không lưu IP thô). Server tin `X-Forwarded-For` từ proxy chạy cùng máy (`trust proxy: loopback`).
- Cùng người (hoặc IP) nghe lại cùng bài trong 30 phút → không cộng.
- Lượt nghe được ghi vào `play_events` và tăng `play_count` trong cùng transaction.

Response `200`:

```json
{ "success": true, "data": { "counted": true, "playCount": 87 } }
```

`counted: false` khi bị chống trùng (`playCount` giữ nguyên). Lỗi: `NOT_FOUND`, `VALIDATION_ERROR`, `UNAUTHORIZED` (token sai).

### POST /tracks — FR-N2-01

Quyền: `member` trở lên. Body `multipart/form-data`:

| Trường | Kiểu | Ràng buộc |
|---|---|---|
| `audio` | file | bắt buộc; MP3, M4A hoặc WAV (nhận diện theo **nội dung** file, không theo đuôi); tối đa 15 MB |
| `title` | string | bắt buộc, 1–150 ký tự |
| `description` | string | không bắt buộc, ≤ 1000 ký tự |
| `genre` | enum | `pop`, `ballad`, `rock`, `indie`, `acoustic`, `rap`, `edm`, `other` |
| `instrumentGroup` | enum | `vocal`, `guitar`, `piano`, `band`, `other` |
| `visibility` | enum | `public` (→ `status: pending`) hoặc `internal` (→ `status: approved`) |

Server tự đọc `format`, `durationSec` (làm tròn tới giây) và `sizeBytes`. Response `201`: đối tượng bản thu.

Lỗi: `UNAUTHORIZED` (401), `FORBIDDEN` (403, vai trò `follower`), `VALIDATION_ERROR` (400), `FILE_REQUIRED` (400), `FILE_TOO_LARGE` (413), `UNSUPPORTED_FORMAT` (415).

### PATCH /tracks/:id — FR-N2-09

Quyền: chỉ chủ bài. Body JSON, gửi ít nhất một trường: `title`, `description` (chuỗi hoặc `null`), `genre`, `visibility`. Trường khác (vd. `status`) bị bỏ qua.

Nếu `visibility` đổi từ `internal` sang `public` thì `status` quay về `pending`. Response `200`: đối tượng bản thu.

Lỗi: `UNAUTHORIZED`, `FORBIDDEN` (không phải chủ bài, kể cả admin), `NOT_FOUND`, `VALIDATION_ERROR`.

### DELETE /tracks/:id — FR-N2-09

Quyền: chủ bài hoặc `admin`. Xóa bản thu cùng lượt thích, bình luận, bài trong playlist, lượt nghe, và file trên storage.

Response `200`: `{ "success": true, "data": { "id": 21 } }`

Lỗi: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`.

### POST /tracks/:id/likes — FR-N2-04

Cần đăng nhập; bài phải xem được theo `canViewTrack`. Thêm lượt thích và tăng `like_count` trong cùng transaction.

Response `201`: `{ "success": true, "data": { "liked": true, "likeCount": 4 } }`

Lỗi: `UNAUTHORIZED`, `NOT_FOUND` (bài không tồn tại / không có quyền xem), `ALREADY_LIKED` (409), `VALIDATION_ERROR`.

### DELETE /tracks/:id/likes — FR-N2-04

Bỏ thích và giảm `like_count` trong cùng transaction. Response `200`: `{ "liked": false, "likeCount": 3 }`.

Lỗi: `UNAUTHORIZED`, `NOT_FOUND` (bài không xem được, hoặc "Bạn chưa thích bản thu này"), `VALIDATION_ERROR`.

### GET /tracks/:id/comments — FR-N2-05

Không bắt buộc đăng nhập; theo `canViewTrack`. Trả **toàn bộ** bình luận (không phân trang, để vẽ đủ dấu mốc trên thanh tiến trình), xếp theo `timestampSec` tăng dần rồi thời điểm viết.

```json
{ "success": true, "data": [
  { "id": 1, "trackId": 1, "content": "Đoạn mở đầu nghe rất cuốn!", "timestampSec": 2,
    "createdAt": "2026-12-05T10:00:00.000Z",
    "author": { "id": 7, "displayName": "Bạn Theo Dõi", "avatarUrl": null } }
] }
```

Lỗi: `NOT_FOUND`, `VALIDATION_ERROR`.

### POST /tracks/:id/comments — FR-N2-05

Cần đăng nhập; bài phải xem được. Body JSON:

| Trường | Kiểu | Ràng buộc |
|---|---|---|
| `content` | string | 1–500 ký tự (đã cắt khoảng trắng) → sai thì `VALIDATION_ERROR` |
| `timestampSec` | số nguyên (giây) | không phải số nguyên → `VALIDATION_ERROR`; âm hoặc lớn hơn `durationSec` của bài → `INVALID_TIMESTAMP` |

Ghi bình luận và tăng `comment_count` trong cùng transaction. Response `201`: đối tượng bình luận.

Lỗi: `UNAUTHORIZED`, `NOT_FOUND`, `VALIDATION_ERROR`, `INVALID_TIMESTAMP` (400).

### DELETE /comments/:id — FR-N2-05

Quyền: người viết, `media`, `admin` (chủ bài, `leader`, `event` **không** được xóa bình luận của người khác). Giảm `comment_count` trong cùng transaction.

Response `200`: `{ "success": true, "data": { "id": 12 } }`. Lỗi: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`.

## 6b. Playlist — FR-N2-06

Đối tượng playlist (tóm tắt):

```json
{ "id": 1, "name": "Nhạc ôn thi", "isPublic": true, "trackCount": 4,
  "createdAt": "...", "updatedAt": "...",
  "owner": { "id": 5, "displayName": "Minh Anh", "avatarUrl": null } }
```

Chi tiết playlist = đối tượng trên + `tracks`: mảng đối tượng bản thu, thêm `position` (bắt đầu từ 1) và `addedAt`, xếp theo `position`. **Chỉ gồm những bài người xem có quyền xem** (`canViewTrack`); `trackCount` vẫn đếm mọi bài.

Quyền chung: playlist riêng tư của người khác → `NOT_FOUND`; playlist công khai của người khác mà gọi thao tác sửa → `FORBIDDEN` (kể cả `admin`).

| Method | Đường dẫn | Quyền | Body | Response |
|---|---|---|---|---|
| GET | /playlists | đăng nhập | — | `200` mảng playlist của tôi, mới cập nhật trước |
| POST | /playlists | đăng nhập | `{ "name": "1–100 ký tự", "isPublic": false }` (`isPublic` mặc định `false`) | `201` playlist |
| GET | /playlists/:id | chủ playlist; mọi người nếu công khai | — | `200` chi tiết |
| PATCH | /playlists/:id | chủ playlist | ít nhất một trong `name`, `isPublic` | `200` playlist |
| DELETE | /playlists/:id | chủ playlist | — | `200` `{ "id": 1 }` (bản thu không bị xóa) |
| POST | /playlists/:id/tracks | chủ playlist | `{ "trackId": 9 }` | `201` chi tiết; bài được thêm vào cuối |
| DELETE | /playlists/:id/tracks/:trackId | chủ playlist | — | `200` chi tiết |
| PUT | /playlists/:id/tracks/order | chủ playlist | `{ "trackIds": [1, 9, 15] }` | `200` chi tiết, `position` = 1..n theo thứ tự gửi |

Lỗi:

- `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR` (tên rỗng / > 100 ký tự, `isPublic` không phải boolean, id sai).
- `POST /tracks`: `DUPLICATE_TRACK_IN_PLAYLIST` (409), `PLAYLIST_FULL` (422, đã đủ 200 bài), `NOT_FOUND` nếu chủ playlist không xem được bài đó.
- `DELETE /tracks/:trackId`: `NOT_FOUND` nếu bài không có trong playlist.
- `PUT /tracks/order`: `VALIDATION_ERROR` nếu `trackIds` không phải đúng hoán vị các bài đang có (thiếu, thừa hoặc trùng).

## 6c. Người dùng, theo dõi, bảng tin — FR-N2-07, FR-N2-08

### GET /users/:id?page=1 — FR-N2-07

Không bắt buộc đăng nhập. Hồ sơ công khai (**không** có `email`, `passwordHash`) và bài của người đó, 20 bài/trang, mới nhất trước.

- Chủ hồ sơ, `media`, `admin`: thấy mọi bài của người đó (kể cả chờ duyệt, bị từ chối, ẩn).
- Người khác: chỉ bài đã duyệt mà mình được xem (giống danh sách khám phá).

```json
{ "success": true,
  "data": { "id": 5, "displayName": "Minh Anh", "avatarUrl": null, "bio": "...", "role": "member",
            "instrumentGroup": "vocal", "createdAt": "...",
            "followerCount": 3, "followingCount": 2, "isFollowing": false,
            "tracks": [ { "id": 1, "title": "...", "...": "..." } ] },
  "meta": { "page": 1, "pageSize": 20, "total": 3, "totalPages": 1 } }
```

`isFollowing`: người xem đang theo dõi người này (khách luôn `false`). Lỗi: `NOT_FOUND`, `VALIDATION_ERROR`, `UNAUTHORIZED` (token sai).

### POST /users/:id/follow, DELETE /users/:id/follow — FR-N2-07

Cần đăng nhập. Idempotent: theo dõi khi đã theo dõi (hoặc bỏ theo dõi khi chưa theo dõi) vẫn trả `200`, không tạo bản ghi trùng.

Response `200`: `{ "success": true, "data": { "following": true, "followerCount": 4 } }`

Lỗi: `UNAUTHORIZED`, `CANNOT_FOLLOW_SELF` (400), `NOT_FOUND`, `VALIDATION_ERROR`.

### GET /feed?page=1 — FR-N2-08

Cần đăng nhập. Bài **đã duyệt** của những người mình theo dõi, chỉ gồm bài mình có quyền xem (`follower` chỉ thấy bài `public`; từ `member` thấy thêm `internal`), mới nhất trước, 20 bài/trang.

Response `200`: mảng đối tượng bản thu + `meta`. Lỗi: `UNAUTHORIZED`, `VALIDATION_ERROR`.

## 7. Duyệt bài

Quyền: chỉ `media` và `admin` (vai trò `event` dù ngang cấp `media` cũng không được duyệt).

### GET /moderation/tracks?status=pending&page=1 — FR-N2-10

`status`: `pending` (mặc định), `approved`, `rejected`, `hidden`. 20 bài/trang, bài gửi trước xếp trước.

Response `200`:

```json
{ "success": true, "data": [ { "id": 5, "title": "...", "status": "pending", "...": "..." } ],
  "meta": { "page": 1, "pageSize": 20, "total": 4, "totalPages": 1 } }
```

### PATCH /moderation/tracks/:id — FR-N2-10

Body: `{ "status": "approved" }` hoặc `{ "status": "rejected" }`. Chỉ duyệt được bài đang `pending`. Response `200`: đối tượng bản thu.

Lỗi: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `TRACK_NOT_PENDING` (409).

