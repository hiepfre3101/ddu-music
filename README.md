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

# 4. Chạy backend (http://localhost:3000) và frontend (http://localhost:5173) ở hai terminal
npm run dev:backend
npm run dev:frontend
```

Kiểm tra nhanh: mở http://localhost:3000/api/v1/health, kết quả phải là `{"success":true,"data":{"status":"ok",...}}`.

Khi chạy dev, frontend chuyển tiếp mọi request `/api` sang backend (cấu hình proxy trong `frontend/vite.config.js`).

## Lệnh thường dùng

| Lệnh (chạy ở thư mục gốc) | Tác dụng |
|---|---|
| `npm run lint` | ESLint cho backend và frontend |
| `npm test` | Jest (backend) và Vitest (frontend) |
| `npm run test:coverage -w backend` | Đo coverage backend (báo cáo HTML trong `backend/coverage/`) |
| `npm run format` / `npm run format:check` | Định dạng / kiểm tra định dạng mã bằng Prettier |
| `npm run build -w frontend` | Build frontend |

## Dữ liệu mẫu

_Có từ Phase 1 (`npm run seed -w backend`)._ Mật khẩu chung `Ddu@12345`:

`admin@ddu.test`, `media@ddu.test`, `event@ddu.test`, `leader@ddu.test`, `member1@ddu.test`, `member2@ddu.test`, `follower@ddu.test`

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
