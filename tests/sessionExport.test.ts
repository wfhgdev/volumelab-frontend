import assert from 'node:assert/strict'
import test from 'node:test'
import { buildSessionExportFilename } from '../src/utils/sessionExport.ts'

test('buildSessionExportFilename sanitizes title and appends date and extension', () => {
  assert.equal(
    buildSessionExportFilename(
      { id: 12, title: 'Tirón & Espalda (Día 1)', session_date: '2026-11-03' },
      'csv',
    ),
    'tiron-espalda-dia-1-2026-11-03.csv',
  )
})

test('buildSessionExportFilename falls back to session id when title is empty', () => {
  assert.equal(
    buildSessionExportFilename({ id: 7, title: '   ', session_date: '2026-11-03' }, 'xlsx'),
    'sesion-7-2026-11-03.xlsx',
  )
})

test('buildSessionExportFilename handles missing date cleanly', () => {
  assert.equal(
    buildSessionExportFilename({ id: 4, title: 'Pierna', session_date: null }, 'csv'),
    'pierna.csv',
  )
})
