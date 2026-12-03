/**
 * Curtain, Every Media-variant: als `curtain`, maar header en footer drijven
 * mee met de content (in `curtain` beweegt alleen `<main>`). Het vlak heeft
 * de kleur van het menu (`--interlude-color`, global.css).
 *
 * Bij een navigatie: een blauw vlak groeit van onder over de pagina, de
 * pagina drijft omlaag weg en vervaagt. Daaronder wisselt Astro de pagina.
 * Dan krimpt het vlak naar boven en drijft de nieuwe pagina binnen. Met de
 * terugknop loopt alles andersom (`sign`).
 *
 * Eigen naam, zodat `add-interlude.sh` hem niet overschrijft (TRANSITIONS.md §7).
 */
import { gsap } from 'gsap';
import { defineTransition, panel, sign } from '../lib/interlude';
import type { TransitionContext } from '../lib/interlude';

// Instellingen
const LEAVE = { duration: 0.9, ease: 'power3.inOut' }; // bedekken
const ENTER = { duration: 0.9, ease: 'power3.out' }; // onthullen
const DRIFT = 100; // px die de pagina meebeweegt bij gaan en komen

/** Header, content en footer van de pagina die nu in de DOM staat (niets uit de Interlude-laag). */
const page = (context: TransitionContext) => [
  ...document.querySelectorAll<HTMLElement>('body > :is(header, footer)'),
  context.content,
];

export default defineTransition({
  name: 'curtain-everymedia',
  entrance: 0.2, // de content komt 0,2 s na de start van enter() binnen

  leave(context) {
    const up = sign(context) > 0;
    // Het vlak groeit vanaf de onderrand (bij terug: de bovenrand)…
    const el = panel(context, { style: { transformOrigin: up ? '50% 100%' : '50% 0%' } });
    return (
      gsap
        .timeline({ defaults: LEAVE })
        .fromTo(el, { scaleY: 0 }, { scaleY: 1 })
        // …terwijl de hele pagina, header incluis, wegdrijft en vervaagt.
        .to(page(context), { y: up ? -DRIFT : DRIFT, opacity: 0 }, 0)
    );
  },

  enter(context) {
    const up = sign(context) > 0;
    // Het vlak krimpt naar de bovenrand (bij terug: de onderrand)…
    const el = panel(context, { style: { transformOrigin: up ? '50% 0%' : '50% 100%' } });
    return (
      gsap
        .timeline({ defaults: ENTER })
        .fromTo(el, { scaleY: 1 }, { scaleY: 0 })
        // …en de nieuwe pagina drijft erachteraan binnen. `clearProps` haalt de
        // inline-stijlen weg, zodat de eigen CSS daarna weer geldt.
        .fromTo(
          page(context),
          { y: up ? DRIFT : -DRIFT, opacity: 0 },
          { y: 0, opacity: 1, clearProps: 'transform,opacity' },
          0
        )
    );
  },
});
