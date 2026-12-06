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
  <form
    class="space-y-4 rounded-xl bg-white p-5 shadow-sm"
    novalidate
    @submit.prevent="submitUpload"
  >
    <FormErrorAlert :message="serverError" />

    <div class="space-y-1">
      <label for="audio-file" class="block text-sm font-medium text-slate-700">
        File âm thanh (MP3, M4A, WAV — tối đa {{ MAX_FILE_SIZE_MB }} MB)
      </label>
      <input
        id="audio-file"
        type="file"
        accept=".mp3,.m4a,.wav,audio/mpeg,audio/mp4,audio/wav"
        class="block w-full text-sm"
        @change="selectFile"
      />
      <p v-if="fieldErrors.file" class="text-sm text-red-600">{{ fieldErrors.file }}</p>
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
      <div class="h-2 w-full overflow-hidden rounded bg-slate-200">
        <div class="h-full bg-indigo-600 transition-all" :style="{ width: `${progress}%` }" />
      </div>
      <p class="text-sm text-slate-600">Đang tải lên... {{ progress }}%</p>
    </div>

    <button
      type="submit"
      :disabled="isUploading"
      class="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white disabled:opacity-60"
    >
      {{ isUploading ? 'Đang tải lên...' : 'Tải lên' }}
    </button>
  </form>
</template>
