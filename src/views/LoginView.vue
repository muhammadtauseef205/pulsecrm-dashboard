<script setup lang="ts">
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Sun,
} from "lucide-vue-next";
import { ref } from "vue";
import { useRouter } from "vue-router";
import { ApiError } from "../lib/apiClient";
import { useCrmStore } from "../stores/useCrmStore";

const store = useCrmStore();
const router = useRouter();

const email = ref("");
const password = ref("");
const showPassword = ref(false);
const submitting = ref(false);
const formError = ref<string | null>(null);

const DEMO_ACCOUNTS = [
  {
    label: "Admin",
    subtitle: "All team deals",
    email: "admin@pulsecrm.dev",
    pass: "Admin1234!",
  },
  {
    label: "Ayesha (Rep)",
    subtitle: "Own deals only",
    email: "ayesha@pulsecrm.dev",
    pass: "Rep1234!",
  },
  {
    label: "Daniel (Rep)",
    subtitle: "Own deals only",
    email: "daniel@pulsecrm.dev",
    pass: "Rep1234!",
  },
] as const;

async function submitCredentials(targetEmail: string, targetPassword: string) {
  formError.value = null;

  if (!targetEmail.trim() || !targetPassword) {
    formError.value = "Please enter both email and password.";
    return;
  }

  submitting.value = true;
  try {
    await store.login(targetEmail.trim(), targetPassword);
    await router.replace("/pipeline");
  } catch (err) {
    if (err instanceof ApiError && err.code === "INVALID_CREDENTIALS") {
      formError.value = "Incorrect email or password. Please try again.";
    } else {
      formError.value =
        err instanceof Error ? err.message : "Unable to log in right now.";
    }
  } finally {
    submitting.value = false;
  }
}

function handleSubmit() {
  void submitCredentials(email.value, password.value);
}

function handleDemoLogin(demoEmail: string, demoPassword: string) {
  email.value = demoEmail;
  password.value = demoPassword;
  void submitCredentials(demoEmail, demoPassword);
}
</script>

<template>
  <div
    class="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100"
  >
    <header
      class="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
    >
      <div class="flex items-center gap-2.5">
        <span
          class="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 font-mono text-xs font-bold text-white shadow-sm"
        >
          PC
        </span>
        <span class="text-base font-semibold tracking-tight text-slate-950 dark:text-white">
          PulseCRM
        </span>
      </div>

      <button
        type="button"
        :aria-label="
          store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        "
        class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        @click="store.toggleTheme()"
      >
        <Sun v-if="store.theme === 'dark'" class="h-4 w-4" />
        <Moon v-else class="h-4 w-4" />
      </button>
    </header>

    <main
      class="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-4 sm:px-6 lg:px-8"
    >
      <div
        class="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-900/[0.06] dark:border-slate-800 dark:bg-slate-900/90 sm:p-7"
      >
        <h1 class="text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
          Log in to PulseCRM
        </h1>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Access your sales pipeline, contacts, and live forecast.
        </p>

        <div
          v-if="formError"
          role="alert"
          class="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
        >
          <AlertCircle class="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{{ formError }}</span>
        </div>

        <form class="mt-4 space-y-3.5" @submit.prevent="handleSubmit">
          <div>
            <label
              for="crm-email"
              class="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Work Email
            </label>
            <input
              id="crm-email"
              v-model="email"
              type="email"
              required
              autocomplete="email"
              placeholder="name@pulsecrm.dev"
              class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              for="crm-password"
              class="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <div class="relative">
              <input
                id="crm-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                autocomplete="current-password"
                placeholder="Enter your password"
                class="w-full rounded-xl border border-slate-200 bg-white py-2 pr-10 pl-3.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="button"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                class="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="h-4 w-4" />
                <Eye v-else class="h-4 w-4" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            :disabled="submitting"
            class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition-colors hover:bg-blue-500 disabled:opacity-60"
          >
            <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" />
            <template v-else>
              <span>Log In</span>
              <ArrowRight class="h-4 w-4" />
            </template>
          </button>
        </form>

        <!-- Quick Demo Role Switcher -->
        <div class="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
          <p class="mb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Quick Demo Accounts
          </p>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="demo in DEMO_ACCOUNTS"
              :key="demo.email"
              type="button"
              :disabled="submitting"
              class="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-left transition-colors hover:border-blue-500/50 hover:bg-blue-50/70 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-400/40 dark:hover:bg-slate-800"
              @click="handleDemoLogin(demo.email, demo.pass)"
            >
              <p class="truncate text-xs font-semibold text-slate-900 dark:text-white">
                {{ demo.label }}
              </p>
              <p class="truncate text-[10px] text-slate-500">
                {{ demo.subtitle }}
              </p>
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
