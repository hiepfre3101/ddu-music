const fs = require('node:fs');
const {
  fixturePath,
  createTooLargeFile,
  removeTooLargeFile,
  MAX_FILE_SIZE_BYTES,
} = require('../helpers/fixtureFiles');
const { buildSineWav } = require('../../scripts/generateFixtures');

function readHead(fileName, length = 12) {
  return fs.readFileSync(fixturePath(fileName)).subarray(0, length);
}

describe('File âm thanh mẫu (tests/fixtures)', () => {
  it('valid.wav là file RIFF/WAVE', () => {
    const head = readHead('valid.wav');

    expect(head.toString('ascii', 0, 4)).toBe('RIFF');
    expect(head.toString('ascii', 8, 12)).toBe('WAVE');
  });

  it('valid.mp3 bắt đầu bằng thẻ ID3 hoặc khung MPEG', () => {
    const head = readHead('valid.mp3');
    const isId3 = head.toString('ascii', 0, 3) === 'ID3';
    const isFrameSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;

    expect(isId3 || isFrameSync).toBe(true);
  });

  it('valid.m4a là container MP4 (có hộp ftyp)', () => {
    expect(readHead('valid.m4a').toString('ascii', 4, 8)).toBe('ftyp');
  });

  it('fake.mp3 thực chất là văn bản, không phải âm thanh', () => {
    const content = fs.readFileSync(fixturePath('fake.mp3'), 'utf8');

    expect(content).toMatch(/van ban/);
    expect(content.startsWith('ID3')).toBe(false);
  });

  it('các file hợp lệ đều nhỏ hơn giới hạn 15 MB', () => {
    for (const name of ['valid.mp3', 'valid.m4a', 'valid.wav']) {
      expect(fs.statSync(fixturePath(name)).size).toBeLessThan(MAX_FILE_SIZE_BYTES);
    }
  });

  it('createTooLargeFile tạo file > 15 MB và removeTooLargeFile xóa được', () => {
    const filePath = createTooLargeFile();
    try {
      expect(fs.statSync(filePath).size).toBeGreaterThan(MAX_FILE_SIZE_BYTES);
    } finally {
      removeTooLargeFile();
    }
    expect(fs.existsSync(filePath)).toBe(false);
  });

  it('buildSineWav sinh đúng kích thước dữ liệu PCM 16-bit mono', () => {
    const wav = buildSineWav({ durationSec: 1, sampleRate: 1000, frequency: 100 });

    expect(wav.length).toBe(44 + 1000 * 2);
    expect(wav.readUInt32LE(40)).toBe(1000 * 2);
  });
});
