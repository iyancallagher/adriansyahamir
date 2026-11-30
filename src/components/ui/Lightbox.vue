<script setup>
import { onMounted, onUnmounted } from 'vue'

defineProps({
  open: { type: Boolean, default: false },
  imageUrl: { type: String, default: '' },
  caption: { type: String, default: '' }
})

const emit = defineEmits(['close'])

const handleKeydown = (e) => {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open && imageUrl"
      role="dialog"
      aria-modal="true"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      @click.self="emit('close')"
    >
      <div class="relative max-w-4xl w-full bg-slate-900 rounded-xl overflow-hidden shadow-2xl">
        <button
          type="button"
          aria-label="Tutup tampilan gambar"
          class="absolute top-3 right-3 z-10 rounded-full bg-black/60 text-white px-3 py-1.5 text-sm hover:bg-black"
          @click="emit('close')"
        >
          Tutup &times;
        </button>

        <img
          :src="imageUrl"
          :alt="caption || 'Pratinjau gambar'"
          class="max-h-[80vh] w-full object-contain bg-black"
        />

        <div v-if="caption" class="p-4 text-sm text-slate-200 border-t border-slate-800">
          {{ caption }}
        </div>
      </div>
    </div>
  </Teleport>
</template>