<script setup>
import { reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import FormTextField from '@/components/FormTextField.vue';
import { getSafeRedirect } from '@/router/guards';
import { useAuthStore } from '@/stores/authStore';
import { validateLoginForm } from '@/utils/authValidation';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const form = reactive({ email: '', password: '' });
const fieldErrors = ref({});
const serverError = ref('');
const isSubmitting = ref(false);

async function submitLogin() {
  serverError.value = '';
  fieldErrors.value = validateLoginForm(form);
  if (Object.keys(fieldErrors.value).length > 0) return;

  isSubmitting.value = true;
  try {
    await authStore.login(form);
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
      <h1 class="text-2xl font-semibold">Đăng nhập</h1>
      <p class="text-sm text-slate-600">Chào mừng bạn quay lại DDU Music Hub</p>
    </header>

    <form
      class="space-y-4 rounded-xl bg-white p-5 shadow-sm"
      novalidate
      @submit.prevent="submitLogin"
    >
      <FormErrorAlert :message="serverError" />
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
        autocomplete="current-password"
        :error="fieldErrors.password"
      />
      <button
        type="submit"
        :disabled="isSubmitting"
        class="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {{ isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập' }}
      </button>
    </form>

    <p class="text-center text-sm text-slate-600">
      Chưa có tài khoản?
      <RouterLink
        :to="{ name: 'register', query: route.query }"
        class="text-indigo-600 hover:underline"
      >
        Đăng ký
      </RouterLink>
    </p>
  </section>
</template>
