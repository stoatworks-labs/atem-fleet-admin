// Fails when a packaged app holds a native binary its own platform or
// architecture cannot load. electron-builder packs whatever .node is on disk
// into every app it builds without looking at it, and nothing in the build log
// says so: the x64 Mac and arm64 Windows and Linux apps all shipped with a
// freetype2 addon compiled for the build machine.
//
//   node scripts/check-packaged-archs.mjs dist
//
// Reads the file headers itself, so it runs the same on all three runners.
/* eslint-disable @typescript-eslint/explicit-function-return-type -- plain JavaScript */
import fs from 'node:fs'
import path from 'node:path'

// electron-builder's output directories, and what has to run in each.
const TARGETS = {
  mac: ['darwin', ['x64']],
  'mac-arm64': ['darwin', ['arm64']],
  'mac-universal': ['darwin', ['x64', 'arm64']],
  'win-unpacked': ['win32', ['x64']],
  'win-arm64-unpacked': ['win32', ['arm64']],
  'linux-unpacked': ['linux', ['x64']],
  'linux-arm64-unpacked': ['linux', ['arm64']]
}
// atem-connection loads this one, so an app without it cannot work.
const REQUIRED_ADDON = path.join('node_modules', '@julusian', 'freetype2')

const MACHO_CPU = { 0x01000007: 'x64', 0x0100000c: 'arm64' }
const ELF_MACHINE = { 0x3e: 'x64', 0xb7: 'arm64' }
const PE_MACHINE = { 0x8664: 'x64', 0xaa64: 'arm64' }

/** Platform and architectures of a native binary, or null for any other file. */
function identify(file) {
  const fd = fs.openSync(file, 'r')
  try {
    const head = Buffer.alloc(4096)
    const size = fs.readSync(fd, head, 0, head.length, 0)
    if (size < 64) return null
    const magic = head.readUInt32BE(0)
    if (magic === 0xcffaedfe)
      return { platform: 'darwin', archs: [MACHO_CPU[head.readUInt32LE(4)] ?? 'other'] }
    if (magic === 0xcafebabe && head.readUInt32BE(4) < 16) {
      const archs = Array.from({ length: head.readUInt32BE(4) }, (_, i) => {
        return MACHO_CPU[head.readUInt32BE(8 + i * 20)] ?? 'other'
      })
      return { platform: 'darwin', archs }
    }
    if (magic === 0x7f454c46)
      return { platform: 'linux', archs: [ELF_MACHINE[head.readUInt16LE(18)] ?? 'other'] }
    if (head.toString('latin1', 0, 2) === 'MZ') {
      const pe = head.readUInt32LE(0x3c)
      if (pe + 6 > size || head.toString('latin1', pe, pe + 4) !== 'PE\0\0') return null
      return { platform: 'win32', archs: [PE_MACHINE[head.readUInt16LE(pe + 4)] ?? 'other'] }
    }
    return null
  } finally {
    fs.closeSync(fd)
  }
}

// Symlinks are skipped: inside a bundle they only point at files walked anyway.
function* files(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* files(full)
    else if (entry.isFile()) yield full
  }
}

const outDir = process.argv[2]
if (!outDir) {
  console.error('usage: node scripts/check-packaged-archs.mjs <electron-builder output dir>')
  process.exit(2)
}

const problems = []
let apps = 0

for (const [dir, [platform, archs]] of Object.entries(TARGETS)) {
  const root = path.join(outDir, dir)
  if (!fs.existsSync(root)) continue
  apps++
  let checked = 0
  const prebuilds = new Set()

  for (const file of files(root)) {
    const rel = path.relative(root, file)
    // A prebuilds folder holds one file per platform and the loader picks by
    // name, so foreign ones are fine. Each only has to be what its name says.
    const prebuild = rel.match(
      /[\\/]prebuilds[\\/][^\\/]*-(darwin|win32|linux)-(x64|arm64)[\\/][^\\/]+\.node$/
    )
    if (!prebuild && /[\\/]prebuilds[\\/]/.test(rel)) continue
    const binary = identify(file)
    if (!binary) {
      if (file.endsWith('.node')) problems.push(`${rel} in ${dir} is not a native binary`)
      continue
    }
    const wantPlatform = prebuild ? prebuild[1] : platform
    const wantArchs = prebuild ? [prebuild[2]] : archs
    // Windows installers and helpers may be 32-bit programs; only what the app
    // loads into its own process has to match.
    if (platform === 'win32' && !prebuild && !/\.(node|dll)$/i.test(file)) continue
    checked++
    const ok =
      binary.platform === wantPlatform && wantArchs.every((arch) => binary.archs.includes(arch))
    if (!ok)
      problems.push(
        `${rel} in ${dir} is ${binary.platform} ${binary.archs.join('+')}, needs ${wantPlatform} ${wantArchs.join('+')}`
      )
    else if (prebuild && rel.includes(REQUIRED_ADDON))
      prebuilds.add(`${prebuild[1]}-${prebuild[2]}`)
  }

  for (const arch of archs)
    if (!prebuilds.has(`${platform}-${arch}`))
      problems.push(`${dir} has no freetype2 prebuild for ${platform}-${arch}`)
  console.log(`${dir}: ${checked} native binaries checked for ${platform} ${archs.join('+')}`)
}

if (!apps) problems.push(`no packaged app found under ${outDir}`)
for (const problem of problems) console.error(`error: ${problem}`)
if (problems.length) process.exit(1)
console.log(`${apps} app(s) checked, every native binary matches`)
