<script setup>
// Molekül: Mega menü paneli. Alt başlıklar artık gerçek linkler (RouterLink):
// tıklayınca /kategori/<kategori>/<alt-kategori> sayfası açılır.
defineProps({
  title: { type: String, required: true },
  slug: { type: String, required: true },
  columns: { type: Array, required: true } // [{ title, links: [{ label, slug }] }]
})
defineEmits(['close'])
</script>

<template>
  <div class="mega">
    <div class="container mega__inner">
      <div class="mega__head">
        <RouterLink :to="`/kategori/${slug}`" class="mega__all" @click="$emit('close')">Tüm {{ title }} ›</RouterLink>
        <button class="mega__close" aria-label="Kapat" @click="$emit('close')">✕</button>
      </div>
      <div class="mega__cols">
        <div v-for="col in columns" :key="col.title" class="mega__col">
          <h4 class="mega__title">{{ col.title }}</h4>
          <RouterLink
            v-for="link in col.links"
            :key="link.slug"
            :to="`/kategori/${slug}/${link.slug}`"
            class="mega__link"
            @click="$emit('close')"
          >{{ link.label }}</RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mega {
  position: absolute; left: 0; right: 0; top: 100%;
  background: #fff;
  border-top: 1px solid var(--color-border);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
  animation: drop 0.15s ease-out;
}
@keyframes drop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }

.mega__inner { padding-top: var(--space-4); padding-bottom: var(--space-5); }
.mega__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-3); }
.mega__all { font-weight: 700; color: var(--color-primary); }
.mega__close { border: none; background: none; font-size: 18px; color: var(--color-muted); }

.mega__cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-5); }
.mega__col { display: flex; flex-direction: column; gap: 6px; }
.mega__title {
  margin: 0 0 6px; padding-bottom: 6px;
  font-size: var(--font-size-sm); color: var(--color-dark);
  border-bottom: 1px solid var(--color-border);
}
.mega__link { font-size: var(--font-size-sm); color: var(--color-text); }
.mega__link:hover { color: var(--color-primary); text-decoration: underline; }

@media (max-width: 768px) {
  .mega__cols { grid-template-columns: 1fr 1fr; }
  .mega__col:nth-child(3) { display: none; }
}
</style>
