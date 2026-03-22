import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Editor',
    component: () => import('@/views/EditorView.vue')
  },
  {
    path: '/record/:id',
    name: 'Record',
    component: () => import('@/views/EditorView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
