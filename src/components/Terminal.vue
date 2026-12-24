<script setup lang="ts">
// The hero terminal. Type `help`. It types its first two commands itself, unless reduced motion is on.
import { nextTick, onMounted, ref } from 'vue';

interface Link { title: string; href: string }
const props = defineProps<{ posts: Link[]; host: string }>();

type Line = { kind: 'cmd' | 'out' | 'muted' | 'links' | 'help'; text?: string; links?: Link[] };
const lines = ref<Line[]>([]);
const typing = ref('');
const cmd = ref('');
const out = ref<HTMLElement>();

const scroll = () => nextTick(() => { if (out.value) out.value.scrollTop = out.value.scrollHeight; });
// The intro stays at its first line, however many posts there are; what you type is followed to the end
let intro = true;
const say = (l: Line) => { lines.value.push(l); if (!intro) scroll(); };

const help = [
  ['whoami', 'who I am'], ['ls posts', 'my blog posts'], ['ls work', 'things I have built'], ['resume', 'open the resume'],
  ['stack', 'what this site runs on'], ['uname -a', 'about the Pi it is built for'], ['theme', 'switch light or dark'], ['clear', 'empty this screen'],
];
const whoami = 'prajwal (prajwalkk): AI inference engineer, Amazon SageMaker.\nPreviously: Amazon Games.\nBlogs as Vadey Loop: tech, ideas, life and opinions.';

const cmds: Record<string, () => Line | null> = {
  help: () => ({ kind: 'help' }),
  whoami: () => ({ kind: 'out', text: whoami }),
  'ls posts': () => (props.posts.length ? { kind: 'links', links: props.posts } : { kind: 'muted', text: 'No posts yet. The batter is resting.' }),
  'ls work': () => ({ kind: 'links', links: [{ title: 'multi-tenant-lora\u00a0 sticky-routing\u00a0 big-file-ingest\u00a0 vadey-loop', href: '/work/' }] }),
  resume: () => { location.href = '/resume/'; return { kind: 'muted', text: 'opening resume…' }; },
  stack: () => ({ kind: 'out', text: 'astro, vue islands, gsap, hand-written css, github actions, nginx on a raspberry pi' }),
  'uname -a': () => ({ kind: 'out', text: `Linux ${props.host} 6.6 aarch64. Yes, the blog is built for a Pi.` }),
  theme: () => { dispatchEvent(new Event('vl:theme')); return { kind: 'muted', text: 'theme switched' }; },
  clear: () => { lines.value = []; return null; },
  'sudo make me a vada': () => ({ kind: 'muted', text: 'Permission denied. The kitchen is on the About page.' }),
};
cmds.ls = cmds['ls posts'];
cmds['ls projects'] = cmds['ls work'];

const run = (raw: string) => {
  const c = raw.trim().replace(/\s+/g, ' ');
  if (!c) return;
  say({ kind: 'cmd', text: c });
  const f = cmds[c.toLowerCase()];
  const r = f ? f() : { kind: 'muted' as const, text: `${c.split(' ')[0]}: command not found. Try help.` };
  if (r) say(r);
};
const ask = (raw: string) => { intro = false; run(raw); };
const submit = () => { ask(cmd.value); cmd.value = ''; };

onMounted(() => {
  const first = ['whoami', 'ls posts'];
  const done = () => say({ kind: 'muted', text: 'Type help to see what else works.' });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { first.forEach(run); done(); return; }
  let k = 0;
  const step = () => {
    if (k >= first.length) return done();
    const c = first[k++]; let n = 0;
    const tick = () => {
      typing.value = c.slice(0, ++n);
      if (n < c.length) setTimeout(tick, 45);
      else { typing.value = ''; run(c); setTimeout(step, 350); }
    };
    tick();
  };
  setTimeout(step, 600);
});
</script>

<template>
  <div class="term" role="region" aria-label="A small terminal you can type in">
    <svg class="steam" viewBox="0 0 120 60" aria-hidden="true"><path d="M20 58c-8-10 8-16 0-28s8-18 0-28" /><path d="M60 58c-8-10 8-16 0-28s8-18 0-28" /><path d="M100 58c-8-10 8-16 0-28s8-18 0-28" /></svg>
    <div class="tbar"><span>prajwal@{{ host }}</span><span>~</span></div>
    <div ref="out" class="tout" aria-live="polite">
      <!-- What the intro would type, for when scripts are off -->
      <div class="nojs"><div><span class="p">$</span> whoami</div><div>{{ whoami }}</div><div><span class="p">$</span> ls posts</div><div><a v-for="p in posts" :key="p.href" :href="p.href">{{ p.title }}<br></a></div></div>
      <template v-for="(l, i) in lines" :key="i">
        <div v-if="l.kind === 'cmd'"><span class="p">$</span> {{ l.text }}</div>
        <div v-else-if="l.kind === 'links'"><a v-for="p in l.links" :key="p.href" :href="p.href">{{ p.title }}<br></a></div>
        <dl v-else-if="l.kind === 'help'" class="help"><template v-for="[name, what] in help" :key="name"><dt>{{ name }}</dt><dd>{{ what }}</dd></template></dl>
        <div v-else :class="l.kind === 'muted' ? 'm' : ''">{{ l.text }}</div>
      </template>
      <div v-if="typing" aria-hidden="true"><span class="p">$</span> {{ typing }}</div>
    </div>
    <form class="tin" autocomplete="off" @submit.prevent="submit">
      <label for="tcmd">$</label>
      <input id="tcmd" v-model="cmd" spellcheck="false" autocapitalize="off" placeholder="type help" aria-label="Command">
    </form>
    <button class="try" type="button" @click="ask('help')">type help</button>
  </div>
</template>
