// Motion, with GSAP and ScrollTrigger. Everything plays once, and none of it runs with reduced motion.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const all = (s: string) => gsap.utils.toArray<HTMLElement>(s);
const has = (s: string) => document.querySelector(s) !== null;
const ease = 'expo.out';

const spin = () => {
  const s = document.getElementById('spin');
  if (!s) return;
  s.classList.remove('go'); void s.getBoundingClientRect(); s.classList.add('go');
};
document.getElementById('replay')?.addEventListener('click', spin);

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // Hero: words rise, the lines follow, the terminal slides in, steam rises three times then stops
  if (has('.hero')) {
    const tl = gsap.timeline({ defaults: { ease } });
    tl.from('.hero h1 .w', { yPercent: 110, opacity: 0, rotate: 4, duration: 1.1, stagger: 0.07 })
      .from('.hero p', { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, '-=0.8')
      .from('.term', { x: 60, opacity: 0, rotateY: -12, transformPerspective: 900, duration: 1.2 }, '-=1.1')
      .from('.board .sections li', { y: 16, opacity: 0, duration: 0.7, stagger: 0.06 }, '-=0.7');
    if (has('.steam')) {
      gsap.fromTo('.steam path', { y: 14, opacity: 0 }, {
        y: -10, opacity: 0.55, duration: 1.6, ease: 'sine.inOut', stagger: 0.35, repeat: 5, yoyo: true, delay: 1.2,
        onStart: () => { gsap.set('.steam', { opacity: 1 }); },
        onComplete: () => { gsap.to('.steam', { opacity: 0, duration: 0.6 }); },
      });
    }
  }

  // The floor gets one gloss sweep per visit, like a freshly mopped floor
  if (!sessionStorage.getItem('vl-mopped')) {
    sessionStorage.setItem('vl-mopped', '1');
    gsap.to('.floor .gloss', { xPercent: 200, duration: 1.6, ease: 'power2.inOut', delay: 1.4 });
  }

  // Headings and rows come up as they scroll in, once
  all('.counter > h2, .band h2, .sub').forEach((el) => {
    gsap.from(el, { y: 32, opacity: 0, duration: 1, ease, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  if (has('.proj, .serving, .job, .story dl > div')) {
    ScrollTrigger.batch('.proj, .serving, .job, .story dl > div', {
      start: 'top 92%', once: true,
      onEnter: (els) => { gsap.from(els, { y: 28, opacity: 0, duration: 0.9, ease, stagger: 0.06, overwrite: true }); },
    });
  }
  all('.proj .chips').forEach((el) => gsap.from(el.children, { scale: 0.6, opacity: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.04, scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));

  // The bill prints out of the till
  if (has('.slip')) gsap.from('.slip', { clipPath: 'inset(0 0 100% 0)', y: -12, duration: 1.4, ease: 'steps(14)', delay: 0.2 });

  // Blog bar: kitchen names flip in under the plain names
  if (has('.bb-menu a span')) gsap.from('.bb-menu a span', { rotateX: -90, opacity: 0, transformOrigin: '50% 0', duration: 0.8, ease: 'back.out(1.8)', stagger: 0.12, delay: 0.3 });

  // Code: lines slide in from the left, highlighted lines glow once
  all('.text .code').forEach((block) => {
    const st = { trigger: block, start: 'top 85%', once: true };
    gsap.from(block.querySelectorAll('.line'), { x: -16, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.03, scrollTrigger: st });
    const hl = block.querySelectorAll('.highlighted');
    if (hl.length) gsap.from(hl, { backgroundColor: 'rgba(255,203,61,.45)', duration: 1.6, delay: 0.6, scrollTrigger: st });
  });

  // The 404 vada spins when it comes into view
  if (has('.oops')) ScrollTrigger.create({ trigger: '.oops', start: 'top 85%', once: true, onEnter: spin });

  // Prompt buttons lean towards a mouse pointer
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    all('.cta a').forEach((a) => {
      const x = gsap.quickTo(a, 'x', { duration: 0.4, ease: 'power3' }), y = gsap.quickTo(a, 'y', { duration: 0.4, ease: 'power3' });
      a.addEventListener('pointermove', (e) => { const r = a.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35); });
      a.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }
});
