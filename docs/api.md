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

_Các endpoint nghiệp vụ (auth, tracks, comments, playlists, users, feed, moderation) sẽ được bổ sung theo từng Phase trong PLAN.md._
