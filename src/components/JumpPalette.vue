<script setup lang="ts">
// Jump-to: a terminal prompt. Press / or Ctrl+K (Cmd+K on a Mac), type part of a name, Enter.
// Every entry is a `cd` into a path on the site; the theme switch is a command.
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';

interface Item { label: string; to: string; keys: string }
const props = defineProps<{ items: Item[] }>();

const dlg = ref<HTMLDialogElement>();
const input = ref<HTMLInputElement>();
const q = ref('');
const sel = ref(0);

// "/tech-escapades/nokia-to-android/" -> "~/tech-escapades/nokia-to-android"
const path = (to: string) => (to === '/' ? '~' : `~${to.replace(/\/$/, '')}`);
const command = (i: Item) => (i.to === 'action:theme' ? 'theme --toggle' : i.to.endsWith('.xml') ? `cat ${path(i.to)}` : `cd ${path(i.to)}`);

const shown = computed(() => {
  const s = q.value.trim().toLowerCase().replace(/^(cd|cat)\s+/, '').replace(/^~\/?/, '');
  return props.items.filter((i) => !s || i.label.toLowerCase().includes(s) || i.keys.includes(s) || i.to.includes(s));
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
  const el = document.activeElement as HTMLElement | null;
  const typing = /INPUT|TEXTAREA|SELECT/.test(el?.tagName ?? '') || el?.isContentEditable;
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !dlg.value?.open)) { e.preventDefault(); open(); }
};
const onClick = (e: Event) => { if ((e.target as Element).closest('[data-jump]')) open(); };
onMounted(() => { addEventListener('keydown', onKey); document.addEventListener('click', onClick); });
onUnmounted(() => { removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); });
</script>

<template>
  <dialog ref="dlg" class="jump" aria-label="Jump to a page" @click="(e) => e.target === dlg && dlg?.close()">
    <div class="tbar"><span>prajwal@vadey-pi</span><span>jump</span></div>
    <form method="dialog" class="jump-in" @submit.prevent="go(sel)">
      <label for="jq">$ cd</label>
      <input id="jq" ref="input" v-model="q" aria-label="cd: jump to a page or post" placeholder="type a page or post" autocomplete="off" spellcheck="false" autocapitalize="off"
        role="combobox" aria-expanded="true" aria-controls="jlist" :aria-activedescendant="shown.length ? `ko${sel}` : undefined"
        @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)">
    </form>
    <ul id="jlist" class="jump-list" role="listbox" aria-label="Pages and posts">
      <li v-for="(item, i) in shown" :id="`ko${i}`" :key="item.to" role="option" :aria-selected="i === sel" @click="go(i)" @mousemove="sel = i">
        <span class="jump-cmd">{{ command(item) }}</span><span class="jump-what">{{ item.label }}</span>
      </li>
      <li v-if="!shown.length" class="jump-none" aria-disabled="true">cd: {{ q }}: no such page</li>
    </ul>
    <p class="jump-hint"># up and down to move, enter to go, esc to close</p>
  </dialog>
</template>
