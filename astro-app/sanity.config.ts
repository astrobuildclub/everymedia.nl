// @sanity/astro zoekt de Studio-config in de root van de Astro-app. De echte
// config (schema, plugins) staat in studio/, die ook de Sanity CLI gebruikt.
export { default } from "../studio/sanity.config";
