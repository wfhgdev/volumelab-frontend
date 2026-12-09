import path from 'node:path'

const TEST_FILE_SUFFIX = /\.test\.[cm]?[jt]s$/

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
}

function toModuleName(file) {
  if (!file) return 'unknown'
  return path.basename(file).replace(TEST_FILE_SUFFIX, '')
}

const FAILURE_TYPES = new Set(['testCodeFailure', 'testTimeoutFailure'])

function isFileLoadFailure(name) {
  return TEST_FILE_SUFFIX.test(name)
}

function describeError(error) {
  const cause = typeof error?.cause === 'string' ? error.cause : undefined
  const message = cause ?? error?.message ?? 'Test failed'
  return { message, body: error?.stack ?? message }
}

function toCase(event) {
  const { name, file, details, skip, todo } = event.data
  const seconds = ((details?.duration_ms ?? 0) / 1000).toFixed(6)
  const open = `<testcase name="${escapeXml(name)}" time="${seconds}" classname="${escapeXml(toModuleName(file))}"`
  if (event.type === 'test:fail') {
    const { message, body } = describeError(details?.error)
    const isFailure = FAILURE_TYPES.has(details?.error?.failureType) && !isFileLoadFailure(name)
    const tag = isFailure ? 'failure' : 'error'
    return `${open}><${tag} message="${escapeXml(message)}">${escapeXml(body)}</${tag}></testcase>`
  }
  if (skip || todo) {
    return `${open}><skipped/></testcase>`
  }
  return `${open}/>`
}

function isLeafTest(event) {
  return event.data.details?.type !== 'suite'
}

export default async function* junitByFileReporter(source) {
  const cases = []
  for await (const event of source) {
    if ((event.type === 'test:pass' || event.type === 'test:fail') && isLeafTest(event)) {
      cases.push(toCase(event))
    }
  }
  yield '<?xml version="1.0" encoding="utf-8"?>\n<testsuites>\n'
  for (const testCase of cases) {
    yield `\t${testCase}\n`
  }
  yield '</testsuites>\n'
}
