import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

export function useSection() {
  const data = ref({
    hero: null,
    about: null,
    educations: [],
    workExperiences: [],
    certifications: [],
    skills: [],
    projects: [],
    contact: null,
    socialLinks: []
  })

  const loading = ref(false)
  const error = ref(null)

  const fetchPublicData = async () => {
    loading.value = true
    error.value = null

    try {
      const [
        heroRes,
        aboutRes,
        eduRes,
        workRes,
        certRes,
        skillsRes,
        projectsRes,
        contactRes,
        socialRes
      ] = await Promise.all([
        supabase.from('hero').select('*').maybeSingle(),
        supabase.from('about').select('*').maybeSingle(),
        supabase.from('educations').select('*').order('sort_order', { ascending: true }),
        supabase
          .from('work_experiences')
          .select('*, work_documentations(*)')
          .order('sort_order', { ascending: true }),
        supabase.from('certifications').select('*').order('sort_order', { ascending: true }),
        supabase.from('skills').select('*').order('sort_order', { ascending: true }),
        supabase
          .from('projects')
          .select('*')
          .eq('is_published', true)
          .order('sort_order', { ascending: true }),
        supabase.from('contact').select('*').maybeSingle(),
        supabase.from('social_links').select('*').order('sort_order', { ascending: true })
      ])

      const firstError = [
        heroRes.error,
        aboutRes.error,
        eduRes.error,
        workRes.error,
        certRes.error,
        skillsRes.error,
        projectsRes.error,
        contactRes.error,
        socialRes.error
      ].find(Boolean)

      if (firstError) throw firstError

      // Urutkan juga work_documentations di dalam masing-masing work_experience
      const sortedWork = (workRes.data || []).map((item) => ({
        ...item,
        work_documentations: (item.work_documentations || []).sort(
          (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
        )
      }))

      data.value = {
        hero: heroRes.data,
        about: aboutRes.data,
        educations: eduRes.data || [],
        workExperiences: sortedWork,
        certifications: certRes.data || [],
        skills: skillsRes.data || [],
        projects: projectsRes.data || [],
        contact: contactRes.data,
        socialLinks: socialRes.data || []
      }
    } catch (err) {
      error.value = err.message || 'Gagal memuat data portofolio.'
    } finally {
      loading.value = false
    }
  }

  return {
    data,
    loading,
    error,
    fetchPublicData
  }
}