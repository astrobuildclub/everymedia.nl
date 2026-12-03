// "Home: Feat Projects" (blockFeetSection) mag alleen op de homepage staan, één keer.
// Dit script ruimt de blokken op andere documenten (audiences, pagina's) op:
// - Staan alle projecten van de Feat-blokken al in een Selected Projects-blok
//   (blockWorkSelection) op dezelfde pagina? Dan gaan de Feat-blokken alleen weg.
// - Anders worden ze samen één Selected Projects-blok op de plek van het eerste
//   Feat-blok, met alle projecten in dezelfde volgorde (dubbele eruit).
//   Titel, intro, body en knoppen van de Feat-blokken gaan niet mee: de dry-run
//   toont wat er wegvalt.
// Concepten (drafts.*) worden net zo behandeld als gepubliceerde documenten.
//
// Maak eerst een export:
//   npx sanity dataset export production backups/production-<datum>.tar.gz
// Standaard een dry-run. Uitvoeren:
//   npx sanity exec scripts/migrate-feat-projects.ts --with-user-token -- --apply
import {getCliClient} from 'sanity/cli'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2025-01-01'}).withConfig({perspective: 'raw'})

type Ref = {_ref: string; _type: 'reference'; _key?: string; _weak?: boolean}
type Block = {
  _type: string
  _key: string
  title?: string
  subtitle?: string
  intro?: unknown
  body?: unknown
  cta?: {buttonText?: string}
  connectWithUs?: unknown[]
  selectedProjects?: Ref[]
}
type Doc = {_id: string; _rev: string; _type: string; variants?: string; pagebuilder: Block[]}

const tekst = (value: unknown) =>
  Array.isArray(value)
    ? value
        .map((b: {children?: {text?: string}[]}) => b.children?.map((c) => c.text).join('') ?? '')
        .join(' ')
        .trim()
    : typeof value === 'string'
      ? value
      : ''

const kort = (s: string) => (s.length > 80 ? `${s.slice(0, 77)}...` : s)

async function main() {
  const docs = await client.fetch<Doc[]>(
    `*[count(pagebuilder[_type == "blockFeetSection"]) > 0
      && !(_type == "page" && variants == "homepage")]{_id, _rev, _type, variants, pagebuilder}`,
  )

  if (docs.length === 0) {
    console.log('Niets te doen: Feat Projects staat alleen nog op de homepage.')
    return
  }

  const tx = client.transaction()

  for (const doc of docs) {
    const feat = doc.pagebuilder.filter((b) => b._type === 'blockFeetSection')
    const featRefs = feat.flatMap((b) => b.selectedProjects ?? [])
    const selectieRefs = new Set(
      doc.pagebuilder
        .filter((b) => b._type === 'blockWorkSelection')
        .flatMap((b) => b.selectedProjects ?? [])
        .map((r) => r._ref),
    )
    const alGedekt = featRefs.every((r) => selectieRefs.has(r._ref))

    console.log(`\n${doc._id} (${doc._type}): ${feat.length} Feat-blok(ken)`)

    let nieuw: Block[]
    if (alGedekt) {
      console.log('  → verwijderen: de projecten staan al in Selected Projects op deze pagina')
      nieuw = doc.pagebuilder.filter((b) => b._type !== 'blockFeetSection')
    } else {
      const gezien = new Set<string>()
      const refs = featRefs
        .filter((r) => (gezien.has(r._ref) ? false : (gezien.add(r._ref), true)))
        .map(({_ref, _weak}) => ({
          _type: 'reference' as const,
          _ref,
          ...(_weak ? {_weak} : {}),
          _key: Math.random().toString(36).slice(2, 14),
        }))
      const selectie: Block = {
        _type: 'blockWorkSelection',
        _key: feat[0]._key,
        title: 'Werk',
        selectedProjects: refs,
      }
      console.log(`  → één Selected Projects-blok "Werk" met ${refs.length} project(en)`)
      nieuw = doc.pagebuilder.flatMap((b) =>
        b._type !== 'blockFeetSection' ? [b] : b._key === feat[0]._key ? [selectie] : [],
      )
    }

    for (const b of feat) {
      const weg = [
        b.title && `titel "${b.title}"`,
        b.subtitle && `subtitel "${b.subtitle}"`,
        tekst(b.intro) && `intro "${kort(tekst(b.intro))}"`,
        tekst(b.body) && `body "${kort(tekst(b.body))}"`,
        b.cta?.buttonText && `knop "${b.cta.buttonText}"`,
        b.connectWithUs?.length && `${b.connectWithUs.length}× connect with us`,
      ].filter(Boolean)
      console.log(`  - ${b._key}: valt weg: ${weg.join(', ') || 'niets'}`)
    }

    tx.patch(doc._id, (p) => p.ifRevisionId(doc._rev).set({pagebuilder: nieuw}))
  }

  if (!apply) {
    console.log('\nDry-run: niets gewijzigd. Voeg -- --apply toe om uit te voeren.')
    return
  }
  const result = await tx.commit()
  console.log(`\nKlaar: ${result.results.length} document(en) bijgewerkt.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
