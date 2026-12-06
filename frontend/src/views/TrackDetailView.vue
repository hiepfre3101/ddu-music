<script setup>
import { RouterLink } from 'vue-router';
import { computed, ref, watch } from 'vue';
import { listComments } from '@/api/commentApi';
import { getTrack } from '@/api/trackApi';
import AddToPlaylistMenu from '@/components/AddToPlaylistMenu.vue';
import CommentList from '@/components/CommentList.vue';
import CommentTimeline from '@/components/CommentTimeline.vue';
import DeleteTrackButton from '@/components/DeleteTrackButton.vue';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import LikeButton from '@/components/LikeButton.vue';
import TrackPlayer from '@/components/TrackPlayer.vue';
import { useAuthStore } from '@/stores/authStore';
import { usePlayerStore } from '@/stores/playerStore';
import { toCommentTimestamp } from '@/utils/commentTimeline';
import { formatDuration } from '@/utils/formatTime';
import {
  GENRE_LABELS,
  INSTRUMENT_GROUP_LABELS,
  STATUS_LABELS,
  canDeleteTrack,
} from '@/utils/trackOptions';

// SCR-N2-03: FR-N2-03 (trình phát), FR-N2-04 (thích), FR-N2-05 (bình luận theo mốc)
const props = defineProps({
  id: { type: String, required: true },
});

const authStore = useAuthStore();
const player = usePlayerStore();
const track = ref(null);
const comments = ref([]);
const isLoading = ref(false);
const errorMessage = ref('');

const isCurrent = computed(() => player.currentTrack?.id === track.value?.id);
const currentTimestamp = computed(() =>
  isCurrent.value ? toCommentTimestamp(player.currentTime, track.value.durationSec) : 0,
);

async function loadTrack() {
  isLoading.value = true;
  errorMessage.value = '';
  track.value = null;
  try {
    const [trackRes, commentRes] = await Promise.all([getTrack(props.id), listComments(props.id)]);
    track.value = trackRes.data;
    comments.value = commentRes.data;
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
}

/** Bấm dấu mốc / mốc trong bình luận: phát bài này (nếu chưa) rồi tua tới mốc. */
async function seekTo(seconds) {
  if (!isCurrent.value) await player.play(track.value);
  player.seek(seconds);
}

function addLocalComment(comment) {
  comments.value = [...comments.value, comment].sort((a, b) => a.timestampSec - b.timestampSec);
  track.value.commentCount += 1;
}

function removeLocalComment(commentId) {
  comments.value = comments.value.filter((comment) => comment.id !== commentId);
  track.value.commentCount -= 1;
}

watch(() => props.id, loadTrack, { immediate: true });
</script>

<template>
  <section class="mx-auto w-full max-w-2xl space-y-4">
    <p v-if="isLoading" class="text-neutral-400">Đang tải...</p>
    <FormErrorAlert :message="errorMessage" />

    <template v-if="track">
      <header class="space-y-1">
        <h1 class="text-3xl font-extrabold tracking-tight">{{ track.title }}</h1>
        <p class="text-sm text-neutral-400">
          <RouterLink
            :to="{ name: 'user-profile', params: { id: track.owner.id } }"
            class="hover:text-white hover:underline"
            >{{ track.owner.displayName }}</RouterLink
          >
          · {{ GENRE_LABELS[track.genre] }} · {{ INSTRUMENT_GROUP_LABELS[track.instrumentGroup] }} ·
          {{ formatDuration(track.durationSec) }}
        </p>
        <p class="text-sm text-neutral-400">
          {{ track.playCount }} lượt nghe · {{ track.commentCount }} bình luận
          <span v-if="track.status !== 'approved'"> · {{ STATUS_LABELS[track.status] }}</span>
        </p>
      </header>

      <div class="space-y-1">
        <TrackPlayer :track="track" />
        <CommentTimeline :comments="comments" :duration-sec="track.durationSec" @seek="seekTo" />
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <LikeButton :track="track" @change="Object.assign(track, $event)" />
        <AddToPlaylistMenu v-if="authStore.isAuthenticated" :track-id="track.id" />
        <DeleteTrackButton v-if="canDeleteTrack(authStore.user, track)" :track="track" />
      </div>
      <p v-if="track.description" class="whitespace-pre-line text-neutral-200">
        {{ track.description }}
      </p>

      <CommentList
        :track-id="track.id"
        :comments="comments"
        :current-timestamp="currentTimestamp"
        @added="addLocalComment"
        @deleted="removeLocalComment"
        @seek="seekTo"
      />
    </template>
  </section>
</template>
