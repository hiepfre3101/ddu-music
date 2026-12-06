import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PLAY_COUNT_THRESHOLD_SEC, useAudioPlayer } from './useAudioPlayer';

/** Bản giả của HTMLAudioElement: đủ cho play/pause/tua/âm lượng và sự kiện. */
class FakeAudio {
  constructor() {
    this.listeners = {};
    this.currentTime = 0;
    this.duration = NaN;
    this.volume = 1;
    this.src = '';
    this.playError = null;
  }

  addEventListener(type, handler) {
    (this.listeners[type] ||= []).push(handler);
  }

  emit(type) {
    for (const handler of this.listeners[type] || []) handler();
  }

  play() {
    if (this.playError) return Promise.reject(this.playError);
    this.emit('play');
    return Promise.resolve();
  }

  pause() {
    this.emit('pause');
  }

  /** Giả lập trình duyệt phát liên tục tới `seconds`, bắn timeupdate mỗi 0,25 giây. */
  playUntil(seconds) {
    while (this.currentTime + 0.25 <= seconds + 1e-9) {
      this.currentTime += 0.25;
      this.emit('timeupdate');
    }
  }
}

const TRACK_A = { id: 1, audioUrl: '/uploads/a.mp3', durationSec: 60 };
const TRACK_B = { id: 2, audioUrl: '/uploads/b.mp3', durationSec: 30 };

let audio;
let onPlayCounted;
let player;

beforeEach(() => {
  audio = new FakeAudio();
  onPlayCounted = vi.fn().mockResolvedValue({});
  player = useAudioPlayer({ createAudio: () => audio, onPlayCounted });
});

describe('useAudioPlayer — phát, dừng (FR-N2-03)', () => {
  it('unload(): dừng phát và bỏ bài hiện tại (bài vừa bị xóa)', async () => {
    await player.play(TRACK_A);
    audio.playUntil(3);

    player.unload();

    expect(player.isPlaying.value).toBe(false);
    expect(player.currentTrack.value).toBeNull();
    expect(player.currentTime.value).toBe(0);
    expect(player.duration.value).toBe(0);
  });

  it('play(track): nạp URL, preload metadata, chuyển sang đang phát', async () => {
    await player.play(TRACK_A);

    expect(audio.src).toBe('/uploads/a.mp3');
    expect(audio.preload).toBe('metadata');
    expect(player.isPlaying.value).toBe(true);
    expect(player.currentTrack.value).toEqual(TRACK_A);
    expect(player.duration.value).toBe(60);
  });

  it('pause(): dừng phát; toggle() phát tiếp', async () => {
    await player.play(TRACK_A);
    player.pause();
    expect(player.isPlaying.value).toBe(false);

    await player.toggle();
    expect(player.isPlaying.value).toBe(true);
    await player.toggle();
    expect(player.isPlaying.value).toBe(false);
  });

  it('play() khi chưa chọn bài → không làm gì', async () => {
    await player.play();
    expect(player.isPlaying.value).toBe(false);
  });

  it('trình duyệt chặn phát → báo lỗi tiếng Việt, không ở trạng thái phát', async () => {
    audio.playError = new Error('NotAllowedError');

    await player.play(TRACK_A);

    expect(player.isPlaying.value).toBe(false);
    expect(player.error.value).toMatch(/Không phát được/);
  });

  it('kết thúc bài → isPlaying = false; lỗi tải file → báo lỗi', async () => {
    await player.play(TRACK_A);
    audio.emit('ended');
    expect(player.isPlaying.value).toBe(false);

    audio.emit('error');
    expect(player.error.value).toMatch(/Không tải được/);
  });

  it('loadedmetadata cập nhật thời lượng thật của file', async () => {
    await player.play(TRACK_A);
    audio.duration = 61.5;
    audio.emit('loadedmetadata');

    expect(player.duration.value).toBe(61.5);
  });
});

describe('useAudioPlayer — tua, âm lượng, thời gian', () => {
  it('seek(): đặt currentTime, giới hạn trong [0, thời lượng]', async () => {
    await player.play(TRACK_A);

    player.seek(42);
    expect(audio.currentTime).toBe(42);
    expect(player.currentTime.value).toBe(42);

    player.seek(999);
    expect(player.currentTime.value).toBe(60);
    player.seek(-5);
    expect(player.currentTime.value).toBe(0);
  });

  it('seek() khi chưa có bài → bỏ qua', () => {
    player.seek(10);
    expect(audio.currentTime).toBe(0);
  });

  it('timeupdate cập nhật thời gian hiện tại', async () => {
    await player.play(TRACK_A);
    audio.playUntil(3);

    expect(player.currentTime.value).toBe(3);
  });

  it('setVolume(): giới hạn trong [0, 1]', () => {
    player.setVolume(0.4);
    expect(audio.volume).toBe(0.4);
    expect(player.volume.value).toBe(0.4);

    player.setVolume(5);
    expect(player.volume.value).toBe(1);
    player.setVolume(-1);
    expect(player.volume.value).toBe(0);
  });
});

describe('useAudioPlayer — gọi API lượt nghe đúng lúc 10 giây', () => {
  it('chưa đủ 10 giây → chưa gọi; đủ 10 giây → gọi đúng 1 lần với id bài', async () => {
    await player.play(TRACK_A);

    audio.playUntil(PLAY_COUNT_THRESHOLD_SEC - 0.25);
    expect(onPlayCounted).not.toHaveBeenCalled();

    audio.playUntil(PLAY_COUNT_THRESHOLD_SEC);
    expect(onPlayCounted).toHaveBeenCalledTimes(1);
    expect(onPlayCounted).toHaveBeenCalledWith(1);

    audio.playUntil(40);
    expect(onPlayCounted).toHaveBeenCalledTimes(1);
  });

  it('tua thẳng tới giây 30 không được tính là đã nghe 30 giây', async () => {
    await player.play(TRACK_A);
    audio.playUntil(2);

    player.seek(30);
    audio.playUntil(35);
    expect(onPlayCounted).not.toHaveBeenCalled();

    audio.playUntil(38);
    expect(onPlayCounted).toHaveBeenCalledTimes(1);
  });

  it('trình duyệt nhảy currentTime (tua bằng phím) cũng không được cộng', async () => {
    await player.play(TRACK_A);
    audio.currentTime = 20;
    audio.emit('timeupdate');

    expect(onPlayCounted).not.toHaveBeenCalled();
  });

  it('thời gian lúc tạm dừng không được cộng', async () => {
    await player.play(TRACK_A);
    audio.playUntil(5);
    player.pause();
    audio.playUntil(12); // timeupdate vẫn có thể bắn khi đang dừng

    expect(onPlayCounted).not.toHaveBeenCalled();
  });

  it('chuyển sang bài khác → đếm lại từ đầu cho bài mới', async () => {
    await player.play(TRACK_A);
    audio.playUntil(8);

    await player.play(TRACK_B);
    audio.currentTime = 0;
    audio.playUntil(9);
    expect(onPlayCounted).not.toHaveBeenCalled();

    audio.playUntil(10);
    expect(onPlayCounted).toHaveBeenCalledWith(2);
  });

  it('API lượt nghe lỗi → không làm hỏng trình phát', async () => {
    onPlayCounted.mockRejectedValue(new Error('mạng lỗi'));
    await player.play(TRACK_A);

    audio.playUntil(12);

    expect(player.isPlaying.value).toBe(true);
    expect(player.error.value).toBe('');
  });

  it('phát lại cùng bài không nạp lại file, không đếm lại', async () => {
    await player.play(TRACK_A);
    audio.playUntil(10);
    await player.toggle(TRACK_A);
    await player.toggle(TRACK_A);

    expect(audio.src).toBe('/uploads/a.mp3');
    expect(player.isPlaying.value).toBe(true);
    expect(onPlayCounted).toHaveBeenCalledTimes(1);
  });
});
