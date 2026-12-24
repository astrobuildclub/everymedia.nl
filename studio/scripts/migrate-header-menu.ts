// Zet het menu om van groepen (`header.navItems`) naar één platte lijst van
// links en kopjes (`header.menu`). Het oude veld blijft staan: de live site
// gebruikt het tot de nieuwe code daar draait. Bestaande `menu`'s blijven gelijk.
//
// Standaard een dry-run. Uitvoeren:
//   npx sanity exec scripts/migrate-header-menu.ts --with-user-token -- --apply
import {getCliClient} from 'sanity/cli'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2025-01-01'}).withConfig({perspective: 'raw'})

type LabelLink = {
  _key: string
  _type: 'labelLink'
  label?: string
  link?: {type?: string; internalLink?: unknown; url?: string; email?: string; phone?: string}
}
type NavItem = {_key: string; headline?: string; labelLinks?: LabelLink[]}
type Doc = {_id: string; _rev: string; header?: {menu?: unknown[]; navItems?: NavItem[]}}

// Links zonder tekst staan niet op de site: niet meenemen.
const flatten = (navItems: NavItem[]) =>
  navItems.flatMap(({_key, headline, labelLinks = []}) => [
    ...(headline?.trim() ? [{_key: `kop-${_key}`, _type: 'menuHeading', title: headline}] : []),
    ...labelLinks.filter(({label}) => label?.trim()),
  ])

async function main() {
  // Gepubliceerd én concept, zodat openstaande wijzigingen kloppen.
  const docs = await client.fetch<Doc[]>(`*[_type == "siteSettings"]{_id, _rev, header}`)
  for (const {_id, _rev, header} of docs) {
    if (header?.menu?.length || !header?.navItems?.length) {
      console.log(`${_id}: overgeslagen (menu al gevuld of geen navItems)`)
      continue
    }
    const menu = flatten(header.navItems)
    console.log(`${_id}:`)
    for (const item of menu) {
      console.log('title' in item ? `  [${item.title}]` : `  - ${(item as LabelLink).label}`)
    }
    if (!apply) continue
    await client.patch(_id).ifRevisionId(_rev).set({'header.menu': menu}).commit()
    console.log('  klaar')
  }
  if (!apply) console.log('\nDry-run. Voer uit met: -- --apply')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
