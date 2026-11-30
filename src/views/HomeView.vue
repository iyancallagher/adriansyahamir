<script setup>
import { onMounted, computed } from 'vue'
import { useSection } from '@/composables/useSection'
import HeroSection from '@/components/sections/HeroSection.vue'
import AboutSection from '@/components/sections/AboutSection.vue'
import EducationsSection from '@/components/sections/EducationsSection.vue'
import WorkSection from '@/components/sections/WorkSection.vue'
import CertificationsSection from '@/components/sections/CertificationsSection.vue'
import SkillsSection from '@/components/sections/SkillsSection.vue'
import ProjectsSection from '@/components/sections/ProjectsSection.vue'
import ContactSection from '@/components/sections/ContactSection.vue'

const { data, loading, error, fetchPublicData } = useSection()

onMounted(() => {
  fetchPublicData()
})

const isCompletelyEmpty = computed(() => {
  const d = data.value
  return (
    !d.hero &&
    !d.about &&
    !d.educations.length &&
    !d.workExperiences.length &&
    !d.certifications.length &&
    !d.skills.length &&
    !d.projects.length &&
    !d.contact
  )
})
</script>

<template>
  <div>
    <div v-if="loading" class="py-32 text-center text-slate-500">
      Memuat konten portofolio...
    </div>

    <div v-else-if="error" class="py-32 px-4 max-w-xl mx-auto text-center space-y-4">
      <p class="text-red-600 font-medium">{{ error }}</p>
      <button
        type="button"
        class="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm"
        @click="fetchPublicData"
      >
        Muat Ulang
      </button>
    </div>

    <template v-else>
      <div v-if="isCompletelyEmpty" class="py-32 text-center text-slate-500 px-4">
        Belum ada konten yang dipublikasikan.
      </div>

      <HeroSection :hero="data.hero" />
      <AboutSection :about="data.about" />
      <EducationsSection :educations="data.educations" />
      <WorkSection :work-experiences="data.workExperiences" />
      <CertificationsSection :certifications="data.certifications" />
      <SkillsSection :skills="data.skills" />
      <ProjectsSection :projects="data.projects" />
      <ContactSection :contact="data.contact" :social-links="data.socialLinks" />
    </template>
  </div>
</template>