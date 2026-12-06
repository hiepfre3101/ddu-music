# Ma trận truy vết — DDU Music Hub (nhóm chức năng N2)

Liên kết mỗi yêu cầu với API, màn hình và ca kiểm thử. Ca `TC-UC-...` nằm trong `describe`/`it` của Jest; ca Postman nằm trong `docs/postman/ddu-music-hub.postman_collection.json`.

## Yêu cầu chức năng

| Mã YC | Yêu cầu | API | Màn hình | Ca kiểm thử (Jest) | File test |
|---|---|---|---|---|---|
| FR-N1-01 | Đăng ký | POST /auth/register | SCR-N1-01 RegisterView | TC-UC-N1-01-01 → 08 | integration/auth.test.js |
| FR-N1-02 | Đăng nhập, đăng xuất | POST /auth/login, GET /auth/me | SCR-N1-01 LoginView | TC-UC-N1-02-01 → 10 | integration/auth.test.js |
| FR-N2-01 | Tải bản thu lên | POST /tracks | SCR-N2-02 TrackUploadForm | TC-UC-N2-01-01 → 14 | integration/track.upload.test.js |
| FR-N2-02 | Khám phá bản thu | GET /tracks | SCR-N2-01 DiscoverView, TrackCard, TrackFilterBar | TC-UC-N2-02-01 → 11 | integration/track.discover.test.js |
| FR-N2-03 | Chi tiết, trình phát, lượt nghe | GET /tracks/:id, POST /tracks/:id/plays | SCR-N2-03 TrackPlayer, MiniPlayerBar | TC-UC-N2-03-01 → 13 | integration/track.discover.test.js, integration/track.play.test.js |
| FR-N2-04 | Thích / bỏ thích | POST, DELETE /tracks/:id/likes | SCR-N2-03 LikeButton | TC-UC-N2-04-01 → 09 | integration/like.test.js |
| FR-N2-05 | Bình luận theo mốc thời gian | GET, POST /tracks/:id/comments; DELETE /comments/:id | SCR-N2-03 CommentTimeline, CommentList | TC-UC-N2-05-01 → 14 | integration/comment.test.js |
| FR-N2-06 | Playlist cá nhân | /playlists, /playlists/:id, /playlists/:id/tracks[/:trackId \| /order] | SCR-N2-04 PlaylistListView, PlaylistDetailView, AddToPlaylistMenu | TC-UC-N2-06-01 → 20 | integration/playlist.test.js |
| FR-N2-07 | Theo dõi, hồ sơ | GET /users/:id, POST/DELETE /users/:id/follow | SCR-N2-05 UserProfileHeader, FollowButton | TC-UC-N2-07-01 → 09 | integration/user.feed.test.js |
| FR-N2-08 | Bảng tin | GET /feed | SCR-N2-06 FeedList | TC-UC-N2-08-01 → 05 | integration/user.feed.test.js |
| FR-N2-09 | Sửa, xóa bản thu | PATCH, DELETE /tracks/:id | — | TC-UC-N2-09-01 → 13 | integration/track.manage.test.js |
| FR-N2-10 | Duyệt bài công khai | GET, PATCH /moderation/tracks[/:id] | SCR-N2-07 ModerationQueue | TC-UC-N2-10-01 → 10 | integration/moderation.test.js |

## Logic và yêu cầu phi chức năng

| Mã | Nội dung | Kiểm thử |
|---|---|---|
| canViewTrack (PLAN mục 3) | Quyền xem bản thu, 5 nhánh × khách + 6 vai trò | unit/trackAccess.service.test.js (61 ca) |
| FR-N2-03 (client) | `useAudioPlayer`: phát, dừng, tua, âm lượng, gọi API lượt nghe đúng lúc 10 giây | frontend/src/composables/useAudioPlayer.test.js (17 ca, Vitest) |
| NFR-01 | Responsive từ 360 px: menu ☰ trên điện thoại, lưới bộ lọc 1 cột → 3 cột, chữ dài tự cắt | Kiểm thử thủ công, xem mục "NFR-01" bên dưới |
| NFR-02 | `preload="metadata"`, phát trực tiếp từ URL | useAudioPlayer.test.js (kiểm tra `preload`) |
| NFR-03 | bcrypt cost 10, không trả `password_hash` | TC-UC-N1-01-01, 02; TC-UC-N2-07-01 |
| NFR-04 | Statement coverage backend ≥ 60% | `npm run test:coverage` → **97,69%** statements, 87,73% branches (289 test) |
| Định dạng response, `X-Request-Id` | Mọi API | integration/app.test.js; mọi request trong Postman collection |

## Kiểm thử API bằng Newman

28 request, 87 assertion, chia thư mục theo nhóm FR. Cách chạy: xem README, mục "Kiểm thử".

## NFR-01 — kiểm thử giao diện thủ công

Kiểm tra bằng thiết bị thật, hoặc chế độ giả lập thiết bị của DevTools với độ rộng 360 px, 768 px và 1280 px. Mỗi ô ghi Đạt hoặc Lỗi, kèm người kiểm tra và ngày kiểm tra.

| Kịch bản | Chrome máy tính | Edge máy tính | Chrome Android | Safari iOS |
|---|---|---|---|---|
| Header: menu ☰ mở/đóng ở < 768 px, menu ngang ở ≥ 768 px | | | | |
| Khám phá: bộ lọc 1 cột (< 640 px), 3 cột (≥ 640 px); không cuộn ngang | | | | |
| Chi tiết bản thu: phát, tua, nhảy tới mốc bình luận | | | | |
| MiniPlayerBar cố định cuối màn hình, không che nội dung cuối trang | | | | |
| Playlist: kéo-thả (máy tính) hoặc nút ↑↓ (cảm ứng) để sắp xếp | | | | |
| Trạng thái "Đang tải...", danh sách rỗng, thông báo lỗi hiển thị đúng | | | | |

Lưu ý: Safari iOS không cho trang web chỉnh `audio.volume`, nên thanh âm lượng không có tác dụng trên iPhone. Người dùng chỉnh âm lượng bằng phím cứng của máy.
