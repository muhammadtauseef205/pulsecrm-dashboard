import { createRouter, createWebHistory } from "vue-router";
import { useCrmStore } from "../stores/useCrmStore";
import AnalyticsPageView from "../views/AnalyticsPageView.vue";
import ContactsView from "../views/ContactsView.vue";
import LoginView from "../views/LoginView.vue";
import PipelineView from "../views/PipelineView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      redirect: "/pipeline",
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
      meta: { title: "Log In — PulseCRM", public: true },
    },
    {
      path: "/pipeline",
      name: "pipeline",
      component: PipelineView,
      meta: { title: "Pipeline — PulseCRM" },
    },
    {
      path: "/contacts",
      name: "contacts",
      component: ContactsView,
      meta: { title: "Contacts — PulseCRM" },
    },
    {
      path: "/analytics",
      name: "analytics",
      component: AnalyticsPageView,
      meta: { title: "Analytics — PulseCRM" },
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/pipeline",
    },
  ],
});

router.beforeEach(async (to) => {
  const store = useCrmStore();

  if (!store.authReady) {
    await store.bootstrapSession();
  }

  if (to.meta.public) {
    if (store.isAuthenticated) {
      return { name: "pipeline" };
    }
    return true;
  }

  if (!store.isAuthenticated) {
    return { name: "login" };
  }

  return true;
});

router.afterEach((to) => {
  if (typeof document !== "undefined" && typeof to.meta.title === "string") {
    document.title = to.meta.title;
  }
});
