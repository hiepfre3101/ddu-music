<script setup>
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import * as playlistApi from '@/api/playlistApi';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import PlaylistTrackList from '@/components/PlaylistTrackList.vue';
import { useAuthStore } from '@/stores/authStore';
import { validatePlaylistName } from '@/utils/playlistOrder';

// SCR-N2-04 / FR-N2-06: chi tiết playlist
const props = defineProps({
  id: { type: String, required: true },
});

const authStore = useAuthStore();
const router = useRouter();
const playlist = ref(null);
const editName = ref('');
const errorMessage = ref('');

const isOwner = computed(() => playlist.value?.owner.id === authStore.user?.id);

function applyPlaylist(data) {
  playlist.value = data;
  editName.value = data.name;
}

/** Gọi API, cập nhật playlist từ response; lỗi thì hiện thông báo. */
async function runAction(action) {
  errorMessage.value = '';
  try {
    const { data } = await action();
    if (data?.tracks) applyPlaylist(data);
    else if (data?.name) applyPlaylist({ ...playlist.value, ...data });
    return true;
  } catch (error) {
    errorMessage.value = error.message;
    return false;
  }
}

function saveName() {
  errorMessage.value = validatePlaylistName(editName.value);
  if (errorMessage.value) return;
  runAction(() => playlistApi.updatePlaylist(props.id, { name: editName.value.trim() }));
}

const togglePublic = () =>
  runAction(() => playlistApi.updatePlaylist(props.id, { isPublic: !playlist.value.isPublic }));
const reorder = (trackIds) =>
  runAction(() => playlistApi.reorderPlaylistTracks(props.id, trackIds));
const removeTrack = (trackId) =>
  runAction(() => playlistApi.removePlaylistTrack(props.id, trackId));

async function removePlaylist() {
  if (!window.confirm(`Xóa playlist "${playlist.value.name}"?`)) return;
  if (await runAction(() => playlistApi.deletePlaylist(props.id)))
    router.push({ name: 'playlists' });
}

watch(
  () => props.id,
  () => runAction(() => playlistApi.getPlaylist(props.id)),
  { immediate: true },
);
</script>

<template>
  <section class="mx-auto w-full max-w-2xl space-y-4">
    <FormErrorAlert :message="errorMessage" />
    <p v-if="!playlist && !errorMessage" class="text-neutral-400">Đang tải...</p>

    <template v-if="playlist">
      <header class="space-y-2">
        <form v-if="isOwner" class="flex gap-2" novalidate @submit.prevent="saveName">
          <input
            v-model="editName"
            class="min-w-0 flex-1 rounded-lg border border-neutral-600 px-3 py-2 text-lg font-semibold"
            aria-label="Tên playlist"
          />
          <button type="submit" class="rounded-lg border border-neutral-600 px-3 text-sm">
            Đổi tên
          </button>
        </form>
        <h1 v-else class="text-3xl font-extrabold tracking-tight">{{ playlist.name }}</h1>
        <p class="flex flex-wrap items-center gap-2 text-sm text-neutral-400">
          {{ playlist.owner.displayName }} · {{ playlist.tracks.length }} bài ·
          {{ playlist.isPublic ? 'Công khai' : 'Riêng tư' }}
          <template v-if="isOwner">
            <button type="button" class="text-brand hover:underline" @click="togglePublic">
              {{ playlist.isPublic ? 'Chuyển riêng tư' : 'Chuyển công khai' }}
            </button>
            <button type="button" class="text-red-400 hover:underline" @click="removePlaylist">
              Xóa playlist
            </button>
          </template>
        </p>
      </header>

      <p v-if="playlist.tracks.length === 0" class="text-neutral-400">Playlist chưa có bài nào.</p>
      <PlaylistTrackList
        :tracks="playlist.tracks"
        :editable="isOwner"
        @reorder="reorder"
        @remove="removeTrack"
      />
    </template>
  </section>
</template>
