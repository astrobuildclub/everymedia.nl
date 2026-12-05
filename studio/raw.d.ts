// Markdown als tekst importeren (`?raw`), voor de Handleiding (~/Code/_standards/SANITY.md §7).
declare module '*.md?raw' {
  const inhoud: string
  export default inhoud
}
