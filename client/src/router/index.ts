import { useDataLayer } from '@/composables/useDataLayer'
import AppLayout from '@/layouts/AppLayout.vue'
import CheckoutLayout from '@/layouts/CheckoutLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('../views/HomeView.vue'),
        },
        {
          path: 'politica-de-privacidade',
          name: 'privacy-policy',
          component: () => import('../views/PrivacyPolicyView.vue'),
        },
        {
          path: 'termos-de-uso',
          name: 'terms-of-use',
          component: () => import('../views/TermsOfUseView.vue'),
        },
        {
          path: 'politica-de-reembolso',
          name: 'refund-policy',
          component: () => import('../views/RefundPolicyView.vue'),
        },
        {
          path: 'conta',
          name: 'account',
          component: () => import('../views/AccountView.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'verificar-email',
          name: 'verify-email',
          component: () => import('../views/Auth/VerifyEmailView.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'teste',
          name: 'teste',
          component: () => import('../views/TesView.vue'),
        },
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('../views/Errors/NotFoundView.vue'),
        },
      ],
    },
    {
      path: '/pagamento',
      component: CheckoutLayout,
      children: [
        {
          path: ':id',
          name: 'checkout-show',
          component: () => import('../views/Checkout/CheckoutView.vue'),
        },
        {
          path: 'pedido/:orderId',
          name: 'checkout-order',
          component: () => import('../views/Checkout/CheckoutOrderView.vue'),
        },
      ],
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0, behavior: 'smooth' }
  },
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  const progress = useProgressStore()

  progress.start()

  try {
    const needsAuth = to.meta.requiresAuth || to.meta.guestOnly

    if (needsAuth && !authStore.isUserLoaded) {
      await authStore.initializeAuth()
    }

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      return { name: 'home' }
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
      return { name: 'home' }
    }
  } catch (error) {
    progress.finish()
    throw error
  }
})

router.afterEach((to: RouteLocationNormalized) => {
  const progress = useProgressStore()
  progress.finish()

  const { trackPageView } = useDataLayer()
  trackPageView({
    page_path: to.fullPath,
    page_title: (to.meta.title as string) || to.name?.toString() || 'Sem título',
  })
})

router.onError(() => {
  const progress = useProgressStore()
  progress.finish()
})

export default router
