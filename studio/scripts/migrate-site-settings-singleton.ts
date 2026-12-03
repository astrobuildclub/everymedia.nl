// Zet de bestaande site-instellingen (random ID) over naar de singleton-ID
// (`siteSettings`, of `siteSettings-<taal>` voor andere talen) en ruimt op:
// - oude analytics-velden (googleAnalytics, googleTagManager, facebookPixel) weg,
//   `analytics.dienst` = "geen" (zie ~/Code/_standards/CONSENT.md);
// - het oude document en zijn translation.metadata verwijderd.
//
// Standaard een dry-run. Uitvoeren:
//   npx sanity exec scripts/migrate-site-settings-singleton.ts --with-user-token -- --apply
import {getCliClient} from 'sanity/cli'
import {siteSettingsId} from '../schemaTypes/contentTypes/siteSettings'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2025-01-01'})

type SiteSettings = {
  _id: string
  _rev?: string
  _createdAt?: string
  _updatedAt?: string
  language?: string
  googleAnalytics?: string
  googleTagManager?: string
  facebookPixel?: string
  analytics?: {dienst?: string}
  [key: string]: unknown
}

async function main() {
  const oud = await client.fetch<SiteSettings[]>(
    `*[_type == "siteSettings" && !(_id in path("drafts.**")) && _id != "siteSettings" && !(_id match "siteSettings-*")]`,
  )

  if (oud.length === 0) {
    console.log('Niets te doen: geen site-instellingen met een random ID.')
    return
  }

  for (const doc of oud) {
    const language = doc.language || 'nl'
    const nieuwId = siteSettingsId(language)
    const bestaat = await client.getDocument(nieuwId)
    if (bestaat) {
      console.warn(`Overgeslagen: ${nieuwId} bestaat al (oud: ${doc._id}). Controleer handmatig.`)
      continue
    }

    const {
      _id,
      _rev,
      _createdAt,
      _updatedAt,
      googleAnalytics,
      googleTagManager,
      facebookPixel,
      ...velden
    } = doc
    const nieuw = {
      ...velden,
      _id: nieuwId,
      _type: 'siteSettings',
      language,
      analytics: doc.analytics ?? {dienst: 'geen'},
    }

    const draft = await client.getDocument(`drafts.${_id}`)
    const metadata = await client.fetch<string[]>(
      `*[_type == "translation.metadata" && references($id)]._id`,
      {id: _id},
    )

    console.log(`${_id} → ${nieuwId} (${language})`)
    console.log(`  weg: googleAnalytics=${googleAnalytics ?? '-'}, googleTagManager=${googleTagManager ?? '-'}, facebookPixel=${facebookPixel ?? '-'}`)
    console.log(`  verwijderen: ${[_id, draft?._id, ...metadata].filter(Boolean).join(', ')}`)
    if (draft) console.warn('  Let op: er is een draft; die wordt NIET overgenomen. Publiceer of verwerp hem eerst.')

    if (!apply) continue

    // Eén transactie: metadata (sterke referentie) en oud document gaan samen weg.
    const tx = client.transaction().createIfNotExists(nieuw)
    for (const id of metadata) tx.delete(id)
    if (draft) tx.delete(draft._id)
    tx.delete(_id)
    await tx.commit()
    console.log('  klaar')
  }

  if (!apply) console.log('\nDry-run. Voer uit met: -- --apply')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
