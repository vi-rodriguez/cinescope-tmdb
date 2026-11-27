import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
  routes: [
    {
      path: '/',
      name: 'inicio',
      component: () => import('../views/HomeView.vue'),
    },
    {
      path: '/detalle/:id',
      name: 'detalle',
      component: () => import('../views/DetalleView.vue'),
    },
    {
      path: '/favoritos',
      name: 'favoritos',
      component: () => import('../views/FavoritosView.vue'),
    },
    {
      path: '/acerca',
      name: 'acerca',
      component: () => import('../views/AcercaView.vue'),
    },
    {
      path: '/no-encontrado',
      name: 'no-encontrado',
      redirect: { name: 'inicio' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'inicio' },
    },
  ],
})

export default router
