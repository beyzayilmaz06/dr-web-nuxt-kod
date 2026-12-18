<script setup lang="ts">
// Atom: Logo (85x65px). Telif kuralı gereği gerçek logo dosyası kullanılmaz; logo yazı ve CSS ile çizilir.
</script>

<template>
  <RouterLink to="/" class="logo" aria-label="D&R ana sayfa">
    <span class="logo__fallback">
      <span class="logo__box">D<span class="logo__amp">&amp;</span>R</span>
      <span class="logo__store">STORE</span>
    </span>
  </RouterLink>
</template>

<style scoped>
.logo { display: inline-flex; width: 85px; height: 65px; align-items: center; justify-content: center; flex-shrink: 0; }
.logo__fallback { display: flex; flex-direction: column; align-items: center; }
.logo__box {
  padding: 2px 6px;
  background: var(--color-primary); color: #fff;
  font-size: 30px; font-weight: 900; letter-spacing: -1px; line-height: 1;
}
.logo__amp { color: var(--color-accent); }
.logo__store { margin-top: 3px; color: var(--color-primary); font-size: 10px; font-weight: 700; letter-spacing: 5px; }
</style>
