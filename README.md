# DDU Music Hub

Mạng xã hội chia sẻ âm nhạc cho CLB Âm nhạc Trường Đại học Đông Đô.
Bài tập lớn môn Nhập môn Công nghệ Phần mềm — Nhóm 4, lớp CNT421.

Phạm vi lập trình: nhóm chức năng **N2 – Đăng, nghe và tương tác với bản thu**, cùng phần đăng ký/đăng nhập/phân quyền tối thiểu.

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Frontend | Vue 3 (`<script setup>`), Vite, Vue Router, Pinia, Tailwind CSS, Axios |
| Backend | Node.js 20, Express, Prisma ORM, MySQL 8, zod, multer, music-metadata, bcrypt, jsonwebtoken |
| Lưu file | Cloudinary (bản cục bộ cho dev/test) |
| Kiểm thử | Jest + Supertest, Vitest, Postman + Newman |
| Chất lượng mã | ESLint + Prettier |

## Yêu cầu môi trường

- Node.js **20.19** trở lên (xem `.nvmrc`)
- Docker + Docker Compose (để chạy MySQL)

## Cài đặt và chạy

```bash
# 1. Cài thư viện cho cả backend và frontend (npm workspaces)
npm install

# 2. Khởi động MySQL (tạo sẵn CSDL ddu_music_hub và ddu_music_hub_test)
docker compose up -d

# 3. Tạo file môi trường cho backend
cp backend/.env.example backend/.env
cp backend/.env.test.example backend/.env.test

# 4. Tạo bảng và dữ liệu mẫu
npm run db:deploy -w backend
npm run seed

# 5. Chạy backend (http://localhost:3000) và frontend (http://localhost:5173) ở hai terminal
npm run dev:backend
npm run dev:frontend
```

> **Không có Docker?** Có thể tạm dùng MariaDB 10.4+ của XAMPP: tạo hai CSDL `ddu_music_hub` và `ddu_music_hub_test` (utf8mb4), rồi sửa `DATABASE_URL` trong `.env`/`.env.test` thành `mysql://root@localhost:3306/<ten_csdl>`. Môi trường chuẩn để chấm vẫn là MySQL 8 qua docker-compose.

Kiểm tra nhanh: mở http://localhost:3000/api/v1/health, kết quả phải là `{"success":true,"data":{"status":"ok",...}}`.

Khi chạy dev, frontend chuyển tiếp mọi request `/api` sang backend (cấu hình proxy trong `frontend/vite.config.js`).

## Lệnh thường dùng

| Lệnh (chạy ở thư mục gốc) | Tác dụng |
|---|---|
| `npm run lint` | ESLint cho backend và frontend |
| `npm test` | Jest (backend) và Vitest (frontend). Trước khi chạy Jest, migration được áp lên CSDL test trong `.env.test` |
| `npm run seed` | Xóa dữ liệu cũ và tạo lại dữ liệu mẫu |
| `npm run db:migrate` | Tạo migration mới khi sửa `backend/prisma/schema.prisma` |
| `npm run db:reset -w backend` | Xóa sạch CSDL dev, chạy lại migration và seed |
| `npm run fixtures -w backend` | Sinh lại file âm thanh mẫu trong `backend/tests/fixtures/` (cần ffmpeg) |
| `npm run test:coverage -w backend` | Đo coverage backend (báo cáo HTML trong `backend/coverage/`) |
| `npm run format` / `npm run format:check` | Định dạng / kiểm tra định dạng mã bằng Prettier |
| `npm run build -w frontend` | Build frontend |

## Dữ liệu mẫu

`npm run seed` tạo 7 tài khoản, mật khẩu chung `Ddu@12345`:

| Email | Vai trò |
|---|---|
| `admin@ddu.test` | admin (Ban Chủ nhiệm) |
| `media@ddu.test` | media (Ban Truyền thông) |
| `event@ddu.test` | event (Ban Sự kiện) |
| `leader@ddu.test` | leader (Trưởng nhóm) |
| `member1@ddu.test`, `member2@ddu.test` | member |
| `follower@ddu.test` | follower |

Kèm theo: 20 bản thu (đủ tổ hợp public/internal × approved/pending/rejected, 1 bài hidden), 11 bình luận theo mốc thời gian, 18 lượt thích, 3 playlist và 8 quan hệ theo dõi. Nội dung nằm trong `backend/prisma/seedData.js`.

File âm thanh mẫu (`backend/tests/fixtures/`) là sóng sin 12 giây tự sinh, không dùng nhạc có bản quyền: `valid.mp3`, `valid.m4a`, `valid.wav`, `fake.mp3` (file văn bản). `too-large.mp3` (> 15 MB) chỉ được tạo trong lúc chạy test rồi xóa.

## Cấu trúc thư mục

```
├── backend/
│   ├── src/
│   │   ├── config/        đọc .env
│   │   ├── routes/        khai báo route + middleware
│   │   ├── controllers/   nhận req, gọi service, trả response
│   │   ├── services/      toàn bộ logic nghiệp vụ
│   │   ├── repositories/  truy vấn Prisma
│   │   ├── storage/       interface lưu file + bản Cloudinary/local
│   │   ├── middlewares/   requestLogger, error, auth, role, validate, upload
│   │   ├── validators/    schema zod
│   │   └── utils/         AppError, errorCodes, response, logger
│   └── tests/             unit/, integration/, fixtures/
├── frontend/src/          api/, components/, composables/, stores/, views/, router/
├── docs/                  api.md, traceability.md, postman/
├── docker/mysql/init/     script khởi tạo CSDL test
└── docker-compose.yml
```

## Quy ước

- Mọi API trả về `{ success, data, meta? }` hoặc `{ success: false, error: { code, message } }`. Danh sách mã lỗi xem [docs/api.md](docs/api.md).
- Mỗi request được gán `X-Request-Id`; server ghi log JSON gồm request id, method, path, status, thời gian xử lý.
- Nhánh: `main` (đã kiểm thử), `develop` (tích hợp), `feature/FR-N2-xx-mo-ta`, `fix/BUG-xxx`.
- Commit: `<loai>(<pham-vi>): <mo ta khong dau>`, ví dụ `feat(N2): them binh luan theo moc thoi gian`.

## Kiểm thử (Phase 9)

| Lệnh | Ý nghĩa |
|---|---|
| `npm test` | Jest (backend) + Vitest (frontend) |
| `npm run test:coverage` | Jest kèm báo cáo coverage (`backend/coverage/index.html`), NFR-04 |
| `npm run postman:build -w backend` | Sinh lại Postman collection + environment vào `docs/postman/` |
| `npm run test:api` | Chạy collection bằng Newman |

Chạy Newman: `npm run seed`, rồi bật backend (`npm run dev:backend`), rồi `npm run test:api` ở terminal khác. Collection tạo thêm dữ liệu, nên chạy `npm run seed` trước mỗi lần chạy.

Ma trận FR → API → màn hình → ca kiểm thử: [`docs/traceability.md`](docs/traceability.md).
