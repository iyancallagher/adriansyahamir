<script setup>
import { ref } from 'vue'
import { useUpload } from '@/composables/useUpload'

const props = defineProps({
  modelValue: { type: String, default: '' },
  folder: { type: String, required: true },
  fileType: { type: String, default: 'image' }, // 'image' | 'pdf'
  label: { type: String, default: 'Upload File' }
})

const emit = defineEmits(['update:modelValue'])

const { uploading, uploadError, uploadFile } = useUpload()
const fileInput = ref(null)

const handleFileChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    const publicUrl = await uploadFile(file, props.folder, props.fileType)
    emit('update:modelValue', publicUrl)
  } catch {
    // Error ditangani di uploadError
  } finally {
    if (fileInput.value) fileInput.value.value = ''
  }
}

const clearFile = () => {
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="space-y-2">
    <label class="block text-sm font-medium text-slate-700">{{ label }}</label>

    <!-- Pratinjau Gambar -->
    <div v-if="modelValue && fileType === 'image'" class="relative inline-block">
      <img
        :src="modelValue"
        alt="Pratinjau"
        class="h-28 w-auto rounded-lg border border-slate-200 object-cover bg-slate-50"
      />
      <button
        type="button"
        class="mt-1 block text-xs text-red-600 hover:underline"
        @click="clearFile"
      >
        Hapus gambar
      </button>
    </div>

    <!-- Pratinjau PDF -->
    <div v-else-if="modelValue && fileType === 'pdf'" class="flex items-center gap-3 text-sm">
      <a
        :href="modelValue"
        target="_blank"
        rel="noopener noreferrer"
        class="text-slate-900 underline font-medium"
      >
        Lihat File PDF Saat Ini
      </a>
      <button type="button" class="text-xs text-red-600 hover:underline" @click="clearFile">
        Hapus
      </button>
    </div>

    <!-- Input File -->
    <div class="flex items-center gap-3">
      <input
        ref="fileInput"
        type="file"
        :accept="fileType === 'pdf' ? 'application/pdf' : 'image/jpeg,image/png,image/webp'"
        :disabled="uploading"
        class="block w-full text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800 disabled:opacity-50"
        @change="handleFileChange"
      />
    </div>

    <p class="text-xs text-slate-400">
      {{ fileType === 'pdf' ? 'Format PDF, maksimal 5 MB.' : 'Format JPG, PNG, atau WebP, maksimal 2 MB.' }}
    </p>
    <p v-if="uploading" class="text-xs font-medium text-slate-600">Mengunggah file...</p>
    <p v-if="uploadError" class="text-xs font-medium text-red-600">{{ uploadError }}</p>
  </div>
</template>