/**
 * Wacht tot de pagina zichtbaar wordt: Interlude (TRANSITIONS.md §7) bedekt
 * hem bij de intro en tijdens een paginawissel. `astro:page-load` vuurt dan
 * al terwijl het vlak er nog voor staat; animaties die je moet zien (zoals de
 * hero-titel) starten pas als het vlak wegschuift (`interlude:enter`).
 */
export function whenUncovered(): Promise<void> {
  const state = document.querySelector<HTMLElement>("[data-interlude]")?.dataset.state;
  if (!state || state === "idle" || state === "entering") return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      document.removeEventListener("interlude:enter", done);
      document.removeEventListener("interlude:idle", done);
      resolve();
    };
    document.addEventListener("interlude:enter", done);
    document.addEventListener("interlude:idle", done);
  });
}
