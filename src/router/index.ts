import { createRouter, createWebHistory } from "vue-router";
import AnalyticsPageView from "../views/AnalyticsPageView.vue";
import ContactsView from "../views/ContactsView.vue";
import PipelineView from "../views/PipelineView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      redirect: "/pipeline",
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

router.afterEach((to) => {
  if (typeof document !== "undefined" && typeof to.meta.title === "string") {
    document.title = to.meta.title;
  }
});
