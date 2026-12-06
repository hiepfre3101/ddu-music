import { ref } from 'vue';

/** FR-N2-03: nghe đủ 10 giây thì tính 1 lượt nghe. */
export const PLAY_COUNT_THRESHOLD_SEC = 10;
// Bước nhảy currentTime lớn hơn mức này là do tua, không cộng vào thời gian đã nghe
const MAX_TICK_SEC = 2;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/** Đếm thời gian thực sự đã nghe; gọi onReached đúng 1 lần khi vượt ngưỡng. */
function createListenCounter(thresholdSec, onReached) {
  let listenedSec = 0;
  let lastTime = 0;
  let reached = false;

  return {
    reset(time = 0) {
      listenedSec = 0;
      lastTime = time;
      reached = false;
    },
    jumpTo(time) {
      lastTime = time;
    },
    tick(time, isPlaying) {
      const delta = time - lastTime;
      lastTime = time;
      if (isPlaying && delta > 0 && delta <= MAX_TICK_SEC) listenedSec += delta;
      if (!reached && listenedSec >= thresholdSec) {
        reached = true;
        onReached();
      }
    },
  };
}

function createPlayerState(audio) {
  return {
    currentTrack: ref(null),
    isPlaying: ref(false),
    currentTime: ref(0),
    duration: ref(0),
    volume: ref(audio.volume ?? 1),
    error: ref(''),
  };
}

function bindAudioEvents(audio, state, counter) {
  audio.addEventListener('timeupdate', () => {
    state.currentTime.value = audio.currentTime;
    counter.tick(audio.currentTime, state.isPlaying.value);
  });
  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) state.duration.value = audio.duration;
  });
  audio.addEventListener('pause', () => (state.isPlaying.value = false));
  audio.addEventListener('ended', () => (state.isPlaying.value = false));
  audio.addEventListener('error', () => {
    state.isPlaying.value = false;
    state.error.value = 'Không tải được file âm thanh';
  });
}

/** load, play, pause, toggle, unload. */
function createPlaybackControls(audio, state, counter) {
  const { currentTrack, isPlaying, error } = state;

  function load(track) {
    if (currentTrack.value?.id === track.id) return;
    currentTrack.value = track;
    audio.src = track.audioUrl;
    state.currentTime.value = 0;
    state.duration.value = track.durationSec || 0;
    error.value = '';
    counter.reset();
  }

  /** Phát bài hiện tại, hoặc chuyển sang `track` nếu truyền vào. */
  async function play(track) {
    if (track) load(track);
    if (!currentTrack.value) return;
    error.value = '';
    try {
      await audio.play();
      isPlaying.value = true;
    } catch {
      isPlaying.value = false;
      error.value = 'Không phát được bản thu, vui lòng thử lại';
    }
  }

  function pause() {
    audio.pause();
    isPlaying.value = false;
  }

  /** Bỏ bài hiện tại (ví dụ bài vừa bị xóa): dừng phát, ẩn MiniPlayerBar. */
  function unload() {
    pause();
    currentTrack.value = null;
    state.currentTime.value = 0;
    state.duration.value = 0;
    counter.reset();
  }

  function toggle(track) {
    const isSameTrack = !track || currentTrack.value?.id === track.id;
    if (isSameTrack && isPlaying.value) return pause();
    return play(track);
  }

  return { load, play, pause, toggle, unload };
}

/** seek (giây), setVolume (0–1). */
function createPositionControls(audio, state, counter) {
  function seek(seconds) {
    if (!state.currentTrack.value) return;
    const target = clamp(Number(seconds) || 0, 0, state.duration.value || 0);
    audio.currentTime = target;
    state.currentTime.value = target;
    counter.jumpTo(target);
  }

  function setVolume(value) {
    const next = clamp(Number(value), 0, 1);
    audio.volume = next;
    state.volume.value = next;
  }

  return { seek, setVolume };
}

/**
 * Toàn bộ logic trình phát (CLAUDE.md mục 2.4.7): phát, dừng, tua, âm lượng, thời gian,
 * và báo lượt nghe khi nghe đủ 10 giây.
 * - createAudio: tạo đối tượng phát (mặc định `new Audio()`; test truyền bản giả)
 * - onPlayCounted(trackId): gọi API ghi lượt nghe
 */
export function useAudioPlayer({
  createAudio = () => new Audio(),
  onPlayCounted = async () => {},
  thresholdSec = PLAY_COUNT_THRESHOLD_SEC,
} = {}) {
  const audio = createAudio();
  audio.preload = 'metadata'; // NFR-02: chỉ tải metadata trước, phát trực tiếp từ URL

  const state = createPlayerState(audio);
  const counter = createListenCounter(thresholdSec, () => {
    Promise.resolve(onPlayCounted(state.currentTrack.value.id)).catch(() => {});
  });
  bindAudioEvents(audio, state, counter);

  return {
    ...state,
    ...createPlaybackControls(audio, state, counter),
    ...createPositionControls(audio, state, counter),
  };
}
