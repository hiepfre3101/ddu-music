const fs = require('node:fs');
const { detectFormat, probeAudio } = require('../../src/utils/audioProbe');
const { FIXTURE_DURATION_SEC, fixturePath } = require('../helpers/fixtureFiles');

describe('audioProbe', () => {
  it.each([
    ['valid.mp3', 'mp3'],
    ['valid.m4a', 'm4a'],
    ['valid.wav', 'wav'],
  ])('%s → định dạng %s, thời lượng %s giây', async (fileName, format) => {
    const result = await probeAudio(fs.readFileSync(fixturePath(fileName)));

    expect(result).toEqual({ format, durationSec: FIXTURE_DURATION_SEC });
  });

  it('file văn bản đổi đuôi .mp3 → UNSUPPORTED_FORMAT', async () => {
    await expect(probeAudio(fs.readFileSync(fixturePath('fake.mp3')))).rejects.toMatchObject({
      code: 'UNSUPPORTED_FORMAT',
    });
  });

  it('buffer rỗng → UNSUPPORTED_FORMAT', async () => {
    await expect(probeAudio(Buffer.alloc(0))).rejects.toMatchObject({ code: 'UNSUPPORTED_FORMAT' });
  });

  it.each([
    [{ container: 'WAVE', codec: 'PCM' }, 'wav'],
    [{ container: 'MPEG', codec: 'MPEG 1 Layer 3' }, 'mp3'],
    [{ container: 'MPEG', codec: 'MPEG 1 Layer 2' }, null],
    [{ container: 'M4A/isom/iso2', codec: 'MPEG-4/AAC' }, 'm4a'],
    [{ container: 'Ogg', codec: 'Vorbis I' }, null],
    [{ container: 'FLAC', codec: 'FLAC' }, null],
    [undefined, null],
  ])('detectFormat(%j) → %s', (input, expected) => {
    expect(detectFormat(input)).toBe(expected);
  });
});
