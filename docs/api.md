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

_Các endpoint còn lại (tracks, comments, playlists, users, feed, moderation) sẽ được bổ sung theo từng Phase trong PLAN.md._
