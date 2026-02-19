import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginPage from '@/pages/LoginPage.vue'
import DocsPage from '@/pages/DocsPage.vue'
import NotFoundPage from '@/pages/NotFoundPage.vue'
import { useDocsStore } from '@/stores/docs'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginPage, meta: { public: true } },
    { path: '/', name: 'home', redirect: '/docs' },
    { path: '/docs', name: 'docsIndex', component: DocsPage },
    { path: '/docs/:pageId', name: 'doc', component: DocsPage, props: true },
    { path: '/:pathMatch(.*)*', name: '404', component: NotFoundPage, meta: { public: true } },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  auth.hydrate()

  if (to.meta.public) return true
  if (!auth.isAuthenticated) return { name: 'login' }

  const docs = useDocsStore()
  if (!docs.pagesLoaded) {
    await docs.loadPages()
  }

  // redirect '/' or '/docs' to first page
  if (to.name === 'docsIndex' || to.name === 'home') {
    const firstId = docs.firstPageId
    if (firstId) return { name: 'doc', params: { pageId: firstId } }
  }

  return true
})
