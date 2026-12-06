import { defineStore } from 'pinia';
import * as trackApi from '@/api/trackApi';
import { useAudioPlayer } from '@/composables/useAudioPlayer';

/**
 * Một trình phát dùng chung cho cả ứng dụng, để nhạc vẫn phát khi chuyển trang (MiniPlayerBar).
 * Logic nằm trong useAudioPlayer; store chỉ giữ một instance và nối với API lượt nghe.
 */
export const usePlayerStore = defineStore('player', () => {
  const player = useAudioPlayer({
    onPlayCounted: async (trackId) => {
      const { data } = await trackApi.recordPlay(trackId);
      if (data.counted && player.currentTrack.value?.id === trackId) {
        player.currentTrack.value = { ...player.currentTrack.value, playCount: data.playCount };
      }
    },
  });
  return player;
});
