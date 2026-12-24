import React, {useCallback, useRef, useState} from 'react'
import {UploadIcon} from '@sanity/icons'
import {Button, Card, Flex, Stack, Text, useToast} from '@sanity/ui'
import {insert, setIfMissing, useClient, type ArrayOfObjectsInputProps} from 'sanity'
import {
  altFromFilename,
  checkLogoFile,
  LOGO_ACCEPT,
  LOGO_MAX_MB,
  LOGO_TYPES_LABEL,
} from './logoFiles'

type LogoItem = {_key: string; _type: string; alt?: string; asset?: {_type: string; _ref: string}}
type Rejected = {name: string; reason: string}

const PARALLEL_UPLOADS = 4
const hasFiles = (event: React.DragEvent) => event.dataTransfer.types.includes('Files')
const createKey = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12)

/** Lijst met logo's plus een vak om er meerdere tegelijk in te slepen of te kiezen. */
export default function LogoUploadInput(props: ArrayOfObjectsInputProps) {
  const {onChange, readOnly, value} = props
  const client = useClient({apiVersion: '2025-01-01'})
  const toast = useToast()
  const fileInput = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState<{done: number; total: number} | null>(null)
  const disabled = Boolean(readOnly || progress)

  const upload = useCallback(
    async (files: File[]) => {
      const rejected: Rejected[] = []
      const accepted = files.filter((file) => {
        const reason = checkLogoFile(file)
        if (reason) rejected.push({name: file.name, reason})
        return !reason
      })

      // Vaste volgorde: resultaten op de plek van het bestand, daarna samen invoegen.
      const uploaded: (LogoItem | undefined)[] = new Array(accepted.length)
      if (accepted.length > 0) {
        setProgress({done: 0, total: accepted.length})
        let next = 0
        const worker = async () => {
          while (next < accepted.length) {
            const index = next++
            const file = accepted[index]
            try {
              const asset = await client.assets.upload('image', file, {filename: file.name})
              uploaded[index] = {
                _key: createKey(),
                _type: 'sanityImage',
                alt: altFromFilename(file.name),
                asset: {_type: 'reference', _ref: asset._id},
              }
            } catch (error) {
              console.error(error)
              rejected.push({name: file.name, reason: 'uploaden mislukt'})
            }
            setProgress((current) => current && {...current, done: current.done + 1})
          }
        }
        await Promise.all(Array.from({length: PARALLEL_UPLOADS}, worker))
        setProgress(null)
      }

      // Hetzelfde bestand krijgt bij Sanity dezelfde asset: niet dubbel toevoegen.
      const present = new Set((value as LogoItem[] | undefined)?.map((item) => item.asset?._ref))
      const items = uploaded.filter((item): item is LogoItem => {
        const ref = item?.asset?._ref
        if (!ref || present.has(ref)) return false
        present.add(ref)
        return true
      })
      const duplicates = uploaded.filter(Boolean).length - items.length

      if (items.length > 0) {
        onChange([setIfMissing([]), insert(items, 'after', [-1])])
        toast.push({
          status: 'success',
          title: items.length === 1 ? '1 logo toegevoegd' : `${items.length} logo's toegevoegd`,
          description: 'Controleer bij elk logo de naam (Alt); die komt uit de bestandsnaam.',
        })
      }
      if (duplicates > 0) {
        toast.push({status: 'info', title: `${duplicates} overgeslagen: staat al in de lijst`})
      }
      if (rejected.length > 0) {
        toast.push({
          status: 'error',
          duration: 12000,
          closable: true,
          title: `${rejected.length} niet toegevoegd`,
          description: rejected.map(({name, reason}) => `${name} (${reason})`).join(', '),
        })
      }
    },
    [client, onChange, toast, value],
  )

  // In de capture-fase, vóór de standaardlijst: die uploadt zonder controle op grootte.
  const capture = (event: React.DragEvent, active: boolean) => {
    if (!hasFiles(event)) return false
    event.preventDefault()
    event.stopPropagation()
    setDragging(active && !disabled)
    return true
  }

  return (
    <div
      className="logo-upload"
      onDragEnterCapture={(event) => capture(event, true)}
      onDragOverCapture={(event) => capture(event, true)}
      onDragLeaveCapture={(event) =>
        capture(event, event.currentTarget.contains(event.relatedTarget as Node | null))
      }
      onDropCapture={(event) => {
        if (capture(event, false) && !disabled) void upload(Array.from(event.dataTransfer.files))
      }}
    >
      {/* Zelfde lichte vlak als op de site: donkere logo's vallen anders weg in dark mode. */}
      <style>{'.logo-upload img { background: #f8f8f8; object-fit: contain; }'}</style>
      <Stack space={3}>
        {!readOnly && (
          <Card
            border
            padding={4}
            radius={2}
            tone={dragging ? 'primary' : 'transparent'}
            style={{borderStyle: 'dashed'}}
          >
            <Flex align="center" direction="column" gap={3}>
              <Text align="center" size={1} weight="medium" aria-live="polite">
                {progress
                  ? `Uploaden: ${progress.done} van ${progress.total}`
                  : dragging
                    ? "Laat los om de logo's toe te voegen"
                    : "Sleep hier één of meer logo's naartoe"}
              </Text>
              <Button
                disabled={disabled}
                fontSize={1}
                icon={UploadIcon}
                mode="ghost"
                onClick={() => fileInput.current?.click()}
                text="Kies bestanden"
              />
              <Text align="center" muted size={1}>
                {LOGO_TYPES_LABEL}, maximaal {LOGO_MAX_MB} MB per bestand
              </Text>
            </Flex>
            <input
              ref={fileInput}
              accept={LOGO_ACCEPT}
              hidden
              multiple
              onChange={(event) => {
                const files = Array.from(event.currentTarget.files || [])
                // Leegmaken, zodat hetzelfde bestand opnieuw te kiezen is.
                event.currentTarget.value = ''
                if (files.length > 0) void upload(files)
              }}
              type="file"
            />
          </Card>
        )}
        {props.renderDefault(props)}
      </Stack>
    </div>
  )
}
