import { createRouter, createWebHistory } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'

const routes = [
  {
    path: '/',
    component: PublicLayout,
    children: [
      { path: '', name: 'home', component: () => import('@/views/HomeView.vue') }
    ]
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue')
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAdmin: true },
    children: [
      { path: '', name: 'admin.dashboard', component: () => import('@/views/admin/DashboardView.vue') },
      { path: 'hero', name: 'admin.hero', component: () => import('@/views/admin/HeroAdminView.vue') },
      { path: 'about', name: 'admin.about', component: () => import('@/views/admin/AboutAdminView.vue') },
      { path: 'contact', name: 'admin.contact', component: () => import('@/views/admin/ContactAdminView.vue') },
      { path: 'educations', name: 'admin.educations', component: () => import('@/views/admin/EducationsAdminView.vue') },
      { path: 'work', name: 'admin.work', component: () => import('@/views/admin/WorkAdminView.vue') },
      { path: 'certifications', name: 'admin.certifications', component: () => import('@/views/admin/CertificationsAdminView.vue') },
      { path: 'skills', name: 'admin.skills', component: () => import('@/views/admin/SkillsAdminView.vue') },
      { path: 'projects', name: 'admin.projects', component: () => import('@/views/admin/ProjectsAdminView.vue') },
      { path: 'social-links', name: 'admin.social-links', component: () => import('@/views/admin/SocialLinksAdminView.vue') },
      { path: 'messages', name: 'admin.messages', component: () => import('@/views/admin/MessagesAdminView.vue') },
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    return { top: 0 }
  }
})

export default router