<script setup>
import { reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import FormTextField from '@/components/FormTextField.vue';
import { getSafeRedirect } from '@/router/guards';
import { useAuthStore } from '@/stores/authStore';
import { MIN_PASSWORD_LENGTH, validateRegisterForm } from '@/utils/authValidation';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const form = reactive({ displayName: '', email: '', password: '' });
const fieldErrors = ref({});
const serverError = ref('');
const isSubmitting = ref(false);

async function submitRegister() {
  serverError.value = '';
  fieldErrors.value = validateRegisterForm(form);
  if (Object.keys(fieldErrors.value).length > 0) return;

  isSubmitting.value = true;
  try {
    await authStore.register(form);
    await router.replace(getSafeRedirect(route.query.redirect));
  } catch (error) {
    serverError.value = error.message;
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <section class="mx-auto w-full max-w-sm space-y-6 py-6">
    <header class="space-y-1 text-center">
      <h1 class="text-2xl font-semibold">Tạo tài khoản</h1>
      <p class="text-sm text-slate-600">Theo dõi và nghe bản thu của CLB Âm nhạc Đông Đô</p>
    </header>

    <form
      class="space-y-4 rounded-xl bg-white p-5 shadow-sm"
      novalidate
      @submit.prevent="submitRegister"
    >
      <FormErrorAlert :message="serverError" />
      <FormTextField
        v-model="form.displayName"
        label="Tên hiển thị"
        autocomplete="nickname"
        :error="fieldErrors.displayName"
      />
      <FormTextField
        v-model="form.email"
        label="Email"
        type="email"
        autocomplete="email"
        :error="fieldErrors.email"
      />
      <FormTextField
        v-model="form.password"
        label="Mật khẩu"
        type="password"
        autocomplete="new-password"
        :hint="`Ít nhất ${MIN_PASSWORD_LENGTH} ký tự`"
        :error="fieldErrors.password"
      />
      <button
        type="submit"
        :disabled="isSubmitting"
        class="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {{ isSubmitting ? 'Đang tạo tài khoản...' : 'Đăng ký' }}
      </button>
    </form>

    <p class="text-center text-sm text-slate-600">
      Đã có tài khoản?
      <RouterLink
        :to="{ name: 'login', query: route.query }"
        class="text-indigo-600 hover:underline"
      >
        Đăng nhập
      </RouterLink>
    </p>
  </section>
</template>
