const fs = require('node:fs');
const path = require('node:path');
const config = require('../../src/config');
const localStorage = require('../../src/storage/local.storage');
const cloudinaryStorage = require('../../src/storage/cloudinary.storage');
const { resolveDriver } = require('../../src/storage/storage');

describe('storage.js — chọn bản cài đặt theo STORAGE_DRIVER', () => {
  it('test luôn chạy với driver local', () => {
    expect(config.storageDriver).toBe('local');
    expect(resolveDriver()).toBe(localStorage);
  });

  it('chọn được cloudinary, tên lạ thì báo lỗi', () => {
    expect(resolveDriver('cloudinary')).toBe(cloudinaryStorage);
    expect(() => resolveDriver('s3')).toThrow(/STORAGE_DRIVER/);
  });
});

describe('local.storage', () => {
  it('upload ghi file vào thư mục lưu trữ, remove xóa được', async () => {
    const { url, publicId } = await localStorage.upload(Buffer.from('abc'), { format: 'mp3' });
    const filePath = path.join(config.localStorageDir, publicId);

    expect(url).toBe(`/uploads/${publicId}`);
    expect(publicId).toMatch(/^tracks\/[0-9a-f-]{36}\.mp3$/);
    expect(fs.readFileSync(filePath, 'utf8')).toBe('abc');

    await localStorage.remove(publicId);
    expect(fs.existsSync(filePath)).toBe(false);
  });

  it('remove file không tồn tại không báo lỗi', async () => {
    await expect(localStorage.remove('tracks/khong-co.mp3')).resolves.toBeUndefined();
  });

  it('chặn publicId thoát khỏi thư mục lưu trữ (path traversal)', async () => {
    await expect(localStorage.remove('../../package.json')).rejects.toThrow(/không hợp lệ/);
  });
});

describe('cloudinary.storage', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('signParams khớp ví dụ trong tài liệu Cloudinary', () => {
    const signature = cloudinaryStorage.signParams(
      {
        eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop',
        public_id: 'sample_image',
        timestamp: 1315060510,
      },
      'abcd',
    );

    expect(signature).toBe('bfd09f95f331f558cbd1320e67aa8d488770583e');
  });

  it('thiếu thông tin Cloudinary trong .env → báo lỗi rõ ràng, không gọi mạng', async () => {
    global.fetch = jest.fn();

    await expect(cloudinaryStorage.upload(Buffer.from('x'), { format: 'mp3' })).rejects.toThrow(
      /CLOUDINARY_CLOUD_NAME/,
    );
    expect(global.fetch).not.toHaveBeenCalled();
  });

  describe('khi đã cấu hình Cloudinary (fetch giả lập)', () => {
    const CLOUDINARY_ENV = {
      CLOUDINARY_CLOUD_NAME: 'demo-cloud',
      CLOUDINARY_API_KEY: 'key-123',
      CLOUDINARY_API_SECRET: 'secret-xyz',
    };
    let configured;

    beforeEach(() => {
      Object.assign(process.env, CLOUDINARY_ENV);
      jest.isolateModules(() => {
        configured = require('../../src/storage/cloudinary.storage');
      });
    });

    afterEach(() => {
      for (const name of Object.keys(CLOUDINARY_ENV)) delete process.env[name];
    });

    function mockFetchResponse(ok, body) {
      global.fetch = jest
        .fn()
        .mockResolvedValue({ ok, status: ok ? 200 : 400, json: async () => body });
    }

    it('upload gửi request có chữ ký tới API video/upload và trả { url, publicId }', async () => {
      mockFetchResponse(true, { secure_url: 'https://res.cloudinary.com/x.mp3', public_id: 'p/x' });

      const result = await configured.upload(Buffer.from('abc'), { format: 'mp3' });

      expect(result).toEqual({ url: 'https://res.cloudinary.com/x.mp3', publicId: 'p/x' });
      const [url, options] = global.fetch.mock.calls[0];
      expect(url).toBe('https://api.cloudinary.com/v1_1/demo-cloud/video/upload');
      const form = options.body;
      const expected = configured.signParams(
        { folder: form.get('folder'), timestamp: form.get('timestamp') },
        'secret-xyz',
      );
      expect(form.get('api_key')).toBe('key-123');
      expect(form.get('signature')).toBe(expected);
      expect(form.get('file')).toBeInstanceOf(Blob);
    });

    it('remove gọi API video/destroy với public_id', async () => {
      mockFetchResponse(true, { result: 'ok' });

      await configured.remove('p/x');

      const [url, options] = global.fetch.mock.calls[0];
      expect(url).toBe('https://api.cloudinary.com/v1_1/demo-cloud/video/destroy');
      expect(options.body.get('public_id')).toBe('p/x');
    });

    it('Cloudinary trả lỗi → ném lỗi kèm thông báo của Cloudinary', async () => {
      mockFetchResponse(false, { error: { message: 'Invalid Signature' } });

      await expect(configured.upload(Buffer.from('abc'), { format: 'wav' })).rejects.toThrow(
        /Invalid Signature/,
      );
    });
  });
});
