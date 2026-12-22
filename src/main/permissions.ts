/**
 * Checks the macOS permissions this app needs when it starts, and asks for the
 * ones that are missing. Does nothing on other systems.
 *
 * The Electron twin of StoatworksPermissions.m (stoatworks-labs/av-launcher,
 * src-tauri/crates/permissions/native), whose header says what macOS does.
 * The file is the same in every Electron app; the list of permissions is not.
 *
 * Camera, microphone and Automation also need their entitlement in the signed
 * build. Without it macOS refuses them with no prompt at all, and no code here
 * can change that.
 *
 * There is no network code here: an app that uses the local network also copies
 * local-network.ts and passes its probe in, and an offline app stays offline.
 */
import { execFile } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { app, desktopCapturer, dialog, shell, systemPreferences } from 'electron'

export type PermissionRequest =
  | { kind: 'camera' | 'microphone' | 'screen'; why: string }
  | { kind: 'local-network'; why: string; probe: () => Promise<State> }
  | { kind: 'automation'; why: string; target: string; targetName: string }

export type State = 'granted' | 'denied' | 'undetermined' | 'unknown'

const NAMES = {
  camera: 'Camera',
  microphone: 'Microphone',
  screen: 'Screen Recording',
  'local-network': 'Local Network',
  automation: 'Automation'
} as const

const PANES = {
  camera: 'Privacy_Camera',
  microphone: 'Privacy_Microphone',
  screen: 'Privacy_ScreenCapture',
  'local-network': 'Privacy_LocalNetwork',
  automation: 'Privacy_Automation'
} as const

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms).unref())

// What was asked and what the user silenced, beside the app's own settings.
const memoryFile = (): string => join(app.getPath('userData'), 'permissions.json')

function remembered(): Record<string, boolean> {
  try {
    return existsSync(memoryFile()) ? JSON.parse(readFileSync(memoryFile(), 'utf8')) : {}
  } catch {
    return {}
  }
}

function remember(key: string): void {
  try {
    writeFileSync(memoryFile(), JSON.stringify({ ...remembered(), [key]: true }))
  } catch (error) {
    console.warn('[permissions] could not save:', error)
  }
}

function mediaState(kind: 'camera' | 'microphone' | 'screen'): State {
  const status = systemPreferences.getMediaAccessStatus(kind)
  if (status === 'granted') return 'granted'
  if (status === 'not-determined') return 'undetermined'
  return status === 'unknown' ? 'unknown' : 'denied'
}

/** Sends a harmless Apple Event, only to an app that is already running. */
function automationState(target: string): Promise<State> {
  const script = `if application id "${target}" is running then
    tell application id "${target}" to count windows
    return "ok"
  end if
  return "not running"`
  return new Promise((done) => {
    execFile('/usr/bin/osascript', ['-e', script], (error, stdout, stderr) => {
      if (!error) return done(stdout.trim() === 'ok' ? 'granted' : 'unknown')
      // Any other error came from the app itself, so the event did reach it.
      done(/-1743/.test(stderr) ? 'denied' : /-600|-1728|-10814/.test(stderr) ? 'unknown' : 'granted')
    })
  })
}

async function remind(request: PermissionRequest): Promise<void> {
  const { kind } = request
  const key = request.kind === 'automation' ? `muted.${kind}.${request.target}` : `muted.${kind}`
  if (remembered()[key]) return
  // The name System Settings lists; app.getName() can be the npm package name.
  const name = basename(process.execPath)
  const message =
    request.kind === 'automation'
      ? `${name} is not allowed to control ${request.targetName}`
      : `${name} does not have ${NAMES[kind]} access`
  const where =
    request.kind === 'automation'
      ? `Turn on ${request.targetName} under ${name} in System Settings > Privacy & Security > Automation.`
      : `Turn on ${name} in System Settings > Privacy & Security > ${NAMES[kind]}.`
  const { response, checkboxChecked } = await dialog.showMessageBox({
    type: 'info',
    message,
    detail: `${request.why}\n\n${where}${kind === 'screen' ? ` Then quit and reopen ${name}.` : ''}`,
    buttons: ['Open System Settings', 'Not Now'],
    defaultId: 0,
    cancelId: 1,
    checkboxLabel: 'Don’t remind me again'
  })
  if (checkboxChecked) remember(key)
  if (response === 0)
    await shell.openExternal(
      `x-apple.systempreferences:com.apple.preference.security?${PANES[kind]}`
    )
}

async function check(request: PermissionRequest): Promise<void> {
  switch (request.kind) {
    case 'camera':
    case 'microphone': {
      const state = mediaState(request.kind)
      if (state === 'undetermined') await systemPreferences.askForMediaAccess(request.kind)
      else if (state === 'denied') await remind(request)
      return
    }
    case 'screen': {
      if (mediaState('screen') === 'granted') return
      if (remembered()['asked.screen']) return remind(request)
      remember('asked.screen')
      // Looking at the screen is what makes macOS ask.
      await desktopCapturer.getSources({ types: ['screen'] }).catch(() => [])
      return
    }
    case 'local-network': {
      let state = await request.probe()
      // No network yet: plugging one in later is the first chance to ask.
      while (state === 'unknown') {
        await wait(5000)
        state = await request.probe()
      }
      if (state === 'granted') return
      // That attempt raised macOS's prompt, if it has never been answered.
      if (!remembered()['asked.local-network']) return remember('asked.local-network')
      await wait(3000) // a new process can be blocked briefly before its rule loads
      if ((await request.probe()) === 'denied') await remind(request)
      return
    }
    case 'automation': {
      // macOS only answers for an app that is running, so wait until it is.
      const asked = `asked.automation.${request.target}`
      const before = remembered()[asked]
      let state = await automationState(request.target)
      while (state === 'unknown') {
        await wait(5000)
        state = await automationState(request.target)
      }
      if (!before) remember(asked)
      // The first refusal is the answer they have just given; do not argue.
      if (state === 'denied' && before) await remind(request)
      return
    }
  }
}

const checking = new Set<string>()

/**
 * Call once the app is ready and its window exists. Never throws, never blocks.
 * An optional feature calls it when it is switched on, or when macOS refuses it.
 */
export function checkPermissionsAtLaunch(requests: PermissionRequest[]): void {
  if (process.platform !== 'darwin' || process.env['STOATWORKS_SKIP_PERMISSIONS']) return
  // Unpackaged, the permission belongs to the terminal that ran us.
  if (!app.isPackaged) return
  const run = async (request: PermissionRequest): Promise<void> => {
    const key = request.kind === 'automation' ? request.target : request.kind
    if (checking.has(key)) return
    checking.add(key)
    await check(request).catch((error) => console.warn(`[permissions] ${request.kind}:`, error))
    checking.delete(key)
  }
  // One at a time so prompts do not stack, then the two that can wait a long time.
  const waits = (r: PermissionRequest): boolean =>
    r.kind === 'local-network' || r.kind === 'automation'
  void requests
    .filter((r) => !waits(r))
    .reduce((before, request) => before.then(() => run(request)), Promise.resolve())
    .then(() => requests.filter(waits).forEach((request) => void run(request)))
}
