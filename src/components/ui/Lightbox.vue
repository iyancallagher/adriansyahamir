<script setup>
import { onMounted, onUnmounted } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  imageUrl: { type: String, default: '' },
  caption: { type: String, default: '' }
})

const emit = defineEmits(['close'])

const handleKeydown = (e) => {
  if (e.key === 'Escape' && props.open) emit('close')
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
      :aria-label="caption || 'Pratinjau gambar'"
      class="font-body fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 text-[#EDE3DC]"
      @click.self="emit('close')"
    >
      <figure class="w-full max-w-4xl border border-[#33262A] bg-[#120C0C]">
        <div class="flex items-center justify-between gap-3 border-b border-[#33262A] px-4 py-3">
          <span class="text-xs uppercase tracking-[0.2em]">
            Pratinjau <span aria-hidden="true" class="text-[#D2B29B]">✦</span>
          </span>
          <button
            type="button"
            class="rounded-full border border-[#D2B29B]/60 px-4 py-1.5 text-xs uppercase tracking-wider transition-colors hover:bg-[#D2B29B] hover:text-[#120C0C]"
            @click="emit('close')"
          >
            Tutup &times;
          </button>
        </div>

        <img
          :src="imageUrl"
          :alt="caption || 'Pratinjau gambar'"
          class="max-h-[70svh] w-full bg-black object-contain"
        />

        <figcaption v-if="caption" class="border-t border-[#33262A] px-4 py-3 text-sm text-[#EDE3DC]/75">
          {{ caption }}
        </figcaption>
      </figure>
    </div>
  </Teleport>
</template>

<style scoped>
.font-body { font-family: 'Inter', sans-serif; }
</style>