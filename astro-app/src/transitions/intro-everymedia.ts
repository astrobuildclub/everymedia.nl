/**
 * Intro, Every Media: onthult de eerste pagina van een sessie.
 *
 * Het blauwe vlak met EVERY MEDIA (src/components/Intro.astro) staat er al
 * vóór de eerste paint; de letters rollen er met CSS in. Het vlak blijft tot
 * `data-intro-duur` seconden na het begin van het laden (een klik, toets of
 * scroll slaat dat over). Dan schuift de onderrand van het vlak omhoog
 * (clip-path): de letters gaan een stukje mee en verdwijnen achter die rand,
 * terwijl de pagina eronder van onderen binnendrijft.
 *
 * Alleen voor `revealOnLoad` (interlude.config.ts); navigaties gebruiken
 * `curtain-everymedia`. Eigen naam, zodat `add-interlude.sh` hem niet
 * overschrijft (TRANSITIONS.md §7).
 */
import { gsap } from 'gsap';
import { defineTransition, panel } from '../lib/interlude';
import type { TransitionContext } from '../lib/interlude';

// Instellingen
const WEG = { duration: 1, ease: 'power3.inOut' }; // het vlak schuift weg
const DRIFT = 120; // px die de pagina van onderen meekomt
const MERK = -60; // px die de letters omhoog meegaan terwijl ze verdwijnen

/** Header, content en footer (zoals in curtain-everymedia). */
const page = (context: TransitionContext) => [
  ...document.querySelectorAll<HTMLElement>('body > :is(header, footer)'),
  context.content,
];

/** Het vlak met de letters: al neergezet door Intro.astro, anders een kaal vlak. */
function vlak(context: TransitionContext) {
  return context.root.querySelector<HTMLElement>('.intro') ?? panel(context);
}

/** Wacht tot de intro lang genoeg heeft gestaan, of tot de bezoeker klikt, typt of scrollt. */
function wacht(seconden: number) {
  const rest = seconden * 1000 - performance.now();
  if (rest <= 0) return Promise.resolve();
  return new Promise<void>((klaar) => {
    const stop = new AbortController();
    const verder = () => {
      stop.abort();
      clearTimeout(timer);
      klaar();
    };
    const timer = setTimeout(verder, rest);
    for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart'])
      window.addEventListener(type, verder, { signal: stop.signal, passive: true, capture: true });
  });
}

export default defineTransition({
  name: 'intro-everymedia',
  // De pagina komt binnen met het wegschuiven zelf (enter).
  entrance: false,

  cover: vlak,

  // Niet voor navigaties bedoeld, maar wel geldig: het vlak in één keer neerzetten.
  leave(context) {
    return gsap.fromTo(panel(context), { opacity: 0 }, { opacity: 1, duration: 0.4 });
  },

  async enter(context) {
    // Synchroon opzetten (vóór de eerste await): de laag laat zijn eigen vulling in dezelfde frame vallen.
    const el = vlak(context);
    const merk = el.querySelector('.intro__merk');
    gsap.set(el, { clipPath: 'inset(0% 0% 0% 0%)' });
    gsap.set(page(context), { y: DRIFT });

    await wacht(Number(context.root.dataset.introDuur) || 0);
    delete context.root.dataset.introDuur;

    const tl = gsap
      .timeline({ defaults: WEG })
      .to(el, { clipPath: 'inset(0% 0% 100% 0%)' }, 0)
      .to(page(context), { y: 0, clearProps: 'transform' }, 0.1);
    if (merk) tl.to(merk, { y: MERK }, 0);
    tl.call(() => el.remove());
    return tl;
  },
});
