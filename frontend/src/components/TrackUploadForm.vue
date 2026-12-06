<script setup>
import { reactive, ref } from 'vue';
import { uploadTrack } from '@/api/trackApi';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import FormSelectField from '@/components/FormSelectField.vue';
import FormTextField from '@/components/FormTextField.vue';
import {
  GENRE_LABELS,
  INSTRUMENT_GROUP_LABELS,
  MAX_FILE_SIZE_MB,
  VISIBILITY_LABELS,
  validateAudioFile,
  validateTrackForm,
} from '@/utils/trackOptions';

const emit = defineEmits(['uploaded']);

const form = reactive({
  title: '',
  description: '',
  genre: '',
  instrumentGroup: '',
  visibility: 'internal',
});
const file = ref(null);
const fieldErrors = ref({});
const serverError = ref('');
const progress = ref(0);
const isUploading = ref(false);

function selectFile(event) {
  file.value = event.target.files?.[0] ?? null;
  fieldErrors.value = { ...fieldErrors.value, file: validateAudioFile(file.value) };
}

function formatFileSize(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function validateAll() {
  const errors = validateTrackForm(form);
  const fileError = validateAudioFile(file.value);
  if (fileError) errors.file = fileError;
  fieldErrors.value = errors;
  return Object.keys(errors).length === 0;
}

async function submitUpload() {
  serverError.value = '';
  if (!validateAll()) return;
  isUploading.value = true;
  progress.value = 0;
  try {
    const { data } = await uploadTrack({ ...form, file: file.value }, (p) => (progress.value = p));
    emit('uploaded', data);
  } catch (error) {
    serverError.value = error.message;
  } finally {
    isUploading.value = false;
  }
}
</script>

<template>
  <form class="space-y-4 rounded-xl bg-elevated p-5" novalidate @submit.prevent="submitUpload">
    <FormErrorAlert :message="serverError" />

    <div class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span id="audio-file-label" class="text-sm font-medium text-neutral-200">
          File âm thanh
          <span class="font-normal text-neutral-400">
            (MP3, M4A, WAV — tối đa {{ MAX_FILE_SIZE_MB }} MB)
          </span>
        </span>
        <label
          class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-500 px-4 py-1.5 text-sm font-bold text-white transition hover:scale-105 hover:border-white focus-within:ring-2 focus-within:ring-brand"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4 fill-current" aria-hidden="true">
            <path
              d="M11 16V7.83l-3.59 3.58L6 10l6-6 6 6-1.41 1.41L13 7.83V16h-2zm-6 2h14v2H5v-2z"
            />
          </svg>
          {{ file ? 'Đổi file' : 'Chọn file' }}
          <input
            id="audio-file"
            type="file"
            accept=".mp3,.m4a,.wav,audio/mpeg,audio/mp4,audio/wav"
            class="sr-only"
            aria-labelledby="audio-file-label"
            @change="selectFile"
          />
        </label>
      </div>
      <p class="truncate text-sm" :class="file ? 'text-white' : 'text-neutral-500'">
        {{ file ? `${file.name} · ${formatFileSize(file.size)}` : 'Chưa chọn file' }}
      </p>
      <p v-if="fieldErrors.file" class="text-sm text-red-400">{{ fieldErrors.file }}</p>
    </div>

    <FormTextField v-model="form.title" label="Tiêu đề" :error="fieldErrors.title" />
    <FormTextField
      v-model="form.description"
      label="Mô tả (không bắt buộc)"
      :error="fieldErrors.description"
    />
    <FormSelectField
      v-model="form.genre"
      label="Thể loại"
      :options="GENRE_LABELS"
      :error="fieldErrors.genre"
    />
    <FormSelectField
      v-model="form.instrumentGroup"
      label="Nhóm nhạc cụ"
      :options="INSTRUMENT_GROUP_LABELS"
      :error="fieldErrors.instrumentGroup"
    />
    <FormSelectField
      v-model="form.visibility"
      label="Phạm vi"
      :options="VISIBILITY_LABELS"
      :error="fieldErrors.visibility"
    />

    <div v-if="isUploading" class="space-y-1" aria-live="polite">
      <div class="h-2 w-full overflow-hidden rounded bg-neutral-600">
        <div class="h-full bg-brand-gradient transition-all" :style="{ width: `${progress}%` }" />
      </div>
      <p class="text-sm text-neutral-400">Đang tải lên... {{ progress }}%</p>
    </div>

    <button
      type="submit"
      :disabled="isUploading"
      class="w-full rounded-full bg-brand-gradient py-2.5 font-bold text-white disabled:opacity-60"
    >
      {{ isUploading ? 'Đang tải lên...' : 'Tải lên' }}
    </button>
  </form>
</template>
