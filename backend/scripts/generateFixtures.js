/**
 * Sinh file âm thanh mẫu cho kiểm thử trong tests/fixtures/:
 *   valid.wav  — sóng sin, tạo bằng JS thuần (PCM 16-bit mono)
 *   valid.mp3  — sóng sin, mã hóa bằng ffmpeg (libmp3lame)
 *   valid.m4a  — sóng sin, mã hóa bằng ffmpeg (AAC)
 *   fake.mp3   — thực chất là file văn bản
 * Không dùng nhạc có bản quyền. File sinh ra được commit, nên chỉ người cập nhật
 * fixtures mới cần cài ffmpeg (hoặc đặt FFMPEG_PATH).
 *
 * Chạy: npm run fixtures -w backend
 */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { FIXTURES_DIR, FIXTURE_DURATION_SEC } = require('../tests/helpers/fixtureFiles');

const SINE_FREQUENCY_HZ = 440;
const WAV_SAMPLE_RATE = 8000;
const WAV_AMPLITUDE = 0.3;
const WAV_HEADER_SIZE = 44;
const BYTES_PER_SAMPLE = 2;
const INT16_MAX = 32767;
const ENCODER_SAMPLE_RATE = 22050;
const ENCODED_BITRATE = '48k';
const FFMPEG_BIN = process.env.FFMPEG_PATH || 'ffmpeg';

function writeWavHeader(buffer, sampleRate, dataSize) {
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(WAV_HEADER_SIZE - 8 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // kích thước chunk fmt
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * BYTES_PER_SAMPLE, 28);
  buffer.writeUInt16LE(BYTES_PER_SAMPLE, 32);
  buffer.writeUInt16LE(16, 34); // bit/sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
}

function buildSineWav({ durationSec, sampleRate, frequency }) {
  const sampleCount = durationSec * sampleRate;
  const dataSize = sampleCount * BYTES_PER_SAMPLE;
  const buffer = Buffer.alloc(WAV_HEADER_SIZE + dataSize);
  writeWavHeader(buffer, sampleRate, dataSize);
  for (let i = 0; i < sampleCount; i += 1) {
    const sample = Math.sin((2 * Math.PI * frequency * i) / sampleRate) * WAV_AMPLITUDE;
    buffer.writeInt16LE(Math.round(sample * INT16_MAX), WAV_HEADER_SIZE + i * BYTES_PER_SAMPLE);
  }
  return buffer;
}

function encodeSineWithFfmpeg(outputName, codecArgs) {
  const source = `sine=frequency=${SINE_FREQUENCY_HZ}:duration=${FIXTURE_DURATION_SEC}:sample_rate=${ENCODER_SAMPLE_RATE}`;
  const args = ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', source, '-ac', '1'];
  const outputArgs = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact'];
  execFileSync(
    FFMPEG_BIN,
    [...args, ...codecArgs, ...outputArgs, path.join(FIXTURES_DIR, outputName)],
    {
      stdio: 'inherit',
    },
  );
}

function generateFixtures() {
  fs.mkdirSync(FIXTURES_DIR, { recursive: true });

  const wav = buildSineWav({
    durationSec: FIXTURE_DURATION_SEC,
    sampleRate: WAV_SAMPLE_RATE,
    frequency: SINE_FREQUENCY_HZ,
  });
  fs.writeFileSync(path.join(FIXTURES_DIR, 'valid.wav'), wav);

  encodeSineWithFfmpeg('valid.mp3', ['-c:a', 'libmp3lame', '-b:a', ENCODED_BITRATE]);
  encodeSineWithFfmpeg('valid.m4a', ['-c:a', 'aac', '-b:a', ENCODED_BITRATE]);

  fs.writeFileSync(
    path.join(FIXTURES_DIR, 'fake.mp3'),
    'Day la file van ban doi duoi .mp3, dung de kiem thu UNSUPPORTED_FORMAT.\n',
  );

  for (const name of ['valid.wav', 'valid.mp3', 'valid.m4a', 'fake.mp3']) {
    const sizeKb = (fs.statSync(path.join(FIXTURES_DIR, name)).size / 1024).toFixed(1);
    console.log(`${name.padEnd(10)} ${sizeKb} KB`);
  }
}

if (require.main === module) {
  generateFixtures();
}

module.exports = { buildSineWav };
