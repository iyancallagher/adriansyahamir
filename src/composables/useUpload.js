import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_BYTES = 2 * 1024 * 1024 // 2 MB
const MAX_PDF_BYTES = 5 * 1024 * 1024 // 5 MB

export function useUpload() {
  const uploading = ref(false)
  const uploadError = ref(null)

  const validateFile = (file, type = 'image') => {
    if (!file) throw new Error('File belum dipilih.')

    if (type === 'image') {
      if (!IMAGE_MIME_TYPES.includes(file.type)) {
        throw new Error('Format gambar harus JPG, PNG, atau WebP.')
      }
      if (file.size > MAX_IMAGE_BYTES) {
        throw new Error('Ukuran gambar maksimal 2 MB.')
      }
    } else if (type === 'pdf') {
      if (file.type !== 'application/pdf') {
        throw new Error('Format file CV harus PDF.')
      }
      if (file.size > MAX_PDF_BYTES) {
        throw new Error('Ukuran file PDF maksimal 5 MB.')
      }
    }
  }

  /**
   * @param {File} file
   * @param {'hero'|'about'|'educations'|'work'|'certifications'|'projects'|'cv'} folder
   * @param {'image'|'pdf'} type
   * @returns {Promise<string>} Public URL
   */
  const uploadFile = async (file, folder, type = 'image') => {
    uploading.value = true
    uploadError.value = null

    try {
      validateFile(file, type)

      const ext = file.name.split('.').pop()?.toLowerCase() || (type === 'pdf' ? 'pdf' : 'jpg')
      const fileName = `${crypto.randomUUID()}.${ext}`
      const filePath = `${folder}/${fileName}`

      const { error: err } = await supabase.storage
        .from('portfolio')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (err) {
        if (err.message?.includes('Bucket not found')) {
          throw new Error(
            'Bucket Storage "portfolio" belum tersedia. Jalankan SQL prasyarat di Supabase SQL Editor terlebih dahulu.'
          )
        }
        throw err
      }

      const { data: publicData } = supabase.storage
        .from('portfolio')
        .getPublicUrl(filePath)

      return publicData.publicUrl
    } catch (err) {
      uploadError.value = err.message || 'Gagal mengunggah file.'
      throw err
    } finally {
      uploading.value = false
    }
  }

  return {
    uploading,
    uploadError,
    uploadFile
  }
}