// Motion, with GSAP and ScrollTrigger. Everything plays once, and none of it runs with reduced motion.
// Text and lists don't animate in as you scroll: they are simply there (DESIGN.md §6).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const all = (s: string) => gsap.utils.toArray<HTMLElement>(s);
const has = (s: string) => document.querySelector(s) !== null;
const ease = 'expo.out';

// The brand kit's paint-on reveal of the hero mark (its CSS shows it static with reduced motion)
document.querySelector('.vl-paint')?.classList.add('go');

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // Hero: words rise, the lines follow, the terminal slides in, steam rises three times then stops
  if (has('.hero')) {
    const tl = gsap.timeline({ defaults: { ease } });
    tl.from('.hero h1 .w', { yPercent: 110, opacity: 0, duration: 1.1, stagger: 0.07 })
      .from('.hero p:not(.cta)', { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, '-=0.8')
      // the buttons only fade, so they never move under a pointer
      .from('.hero .cta', { opacity: 0, duration: 0.6 }, '-=0.6')
      .from('.term', { x: 60, opacity: 0, duration: 1.2 }, '-=1.1');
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

  // The bill prints out of the till
  all('.slip').forEach((el) => gsap.from(el, { clipPath: 'inset(0 0 100% 0)', y: -12, duration: 1.4, ease: 'steps(14)', delay: 0.2, scrollTrigger: { trigger: el.parentElement, start: 'top 95%', once: true } }));

  // Highlighted code lines glow once, when you reach them
  all('.text .code').forEach((block) => {
    const hl = block.querySelectorAll('.highlighted');
    if (hl.length) gsap.from(hl, { backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--hl-flash').trim(), duration: 1.6, delay: 0.3, scrollTrigger: { trigger: block, start: 'top 85%', once: true } });
  });
});
