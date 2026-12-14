<script setup lang="ts">
// Jump-to palette: press / or Ctrl+K (Cmd+K on a Mac), type, Enter.
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';

interface Item { label: string; to: string; keys: string }
const props = defineProps<{ items: Item[] }>();

const dlg = ref<HTMLDialogElement>();
const input = ref<HTMLInputElement>();
const q = ref('');
const sel = ref(0);

const shown = computed(() => {
  const s = q.value.trim().toLowerCase();
  return props.items.filter((i) => !s || i.label.toLowerCase().includes(s) || i.keys.includes(s));
});
watch(q, () => { sel.value = 0; });

const open = async () => {
  q.value = ''; sel.value = 0;
  dlg.value?.showModal();
  await nextTick(); input.value?.focus();
};
const go = (i: number) => {
  const item = shown.value[i];
  if (!item) return;
  dlg.value?.close();
  if (item.to === 'action:theme') dispatchEvent(new Event('vl:theme'));
  else location.href = item.to;
};
const move = (d: number) => {
  const n = shown.value.length;
  if (n) sel.value = (sel.value + d + n) % n;
  nextTick(() => document.getElementById(`ko${sel.value}`)?.scrollIntoView({ block: 'nearest' }));
};

const onKey = (e: KeyboardEvent) => {
  const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement as HTMLElement)?.tagName ?? '') || (document.activeElement as HTMLElement)?.isContentEditable;
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !dlg.value?.open)) { e.preventDefault(); open(); }
};
const onClick = (e: Event) => { if ((e.target as Element).closest('[data-jump]')) open(); };
onMounted(() => { addEventListener('keydown', onKey); document.addEventListener('click', onClick); });
onUnmounted(() => { removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); });
</script>

<template>
  <dialog ref="dlg" class="pal-dlg" aria-label="Jump to a page" @click="(e) => e.target === dlg && dlg?.close()">
    <form method="dialog" @submit.prevent="go(sel)">
      <input ref="input" v-model="q" placeholder="Jump to… (posts, pages, theme)" autocomplete="off" spellcheck="false"
        role="combobox" aria-expanded="true" aria-controls="klist" :aria-activedescendant="shown.length ? `ko${sel}` : undefined"
        aria-label="Search pages and posts" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)">
    </form>
    <ul id="klist" role="listbox" aria-label="Results">
      <li v-for="(item, i) in shown" :id="`ko${i}`" :key="item.to" role="option" :aria-selected="i === sel" @click="go(i)" @mousemove="sel = i">
        {{ item.label }}<small>{{ item.to.startsWith('action:') ? 'action' : item.to }}</small>
      </li>
      <li v-if="!shown.length" aria-disabled="true">Nothing matches</li>
    </ul>
    <p class="khint"><kbd>↑</kbd><kbd>↓</kbd> to move, <kbd>Enter</kbd> to go, <kbd>Esc</kbd> to close</p>
  </dialog>
</template>
