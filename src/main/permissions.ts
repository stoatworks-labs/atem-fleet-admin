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
 */
import { execFile } from 'node:child_process'
import { createSocket } from 'node:dgram'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { join } from 'node:path'
import { app, desktopCapturer, dialog, shell, systemPreferences } from 'electron'

export type PermissionRequest =
  | { kind: 'camera' | 'microphone' | 'screen' | 'local-network'; why: string }
  | { kind: 'automation'; why: string; target: string; targetName: string }

type State = 'granted' | 'denied' | 'undetermined' | 'unknown'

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

/**
 * macOS has no way to ask whether local network access is on (FB8711182). Using
 * the network is what raises the prompt, and a blocked send fails with
 * EHOSTUNREACH, whether the user refused or has not answered yet. So: one byte
 * to a link-local multicast group on the discard port, out of each interface.
 */
function sendOne(from: string): Promise<State> {
  return new Promise((done) => {
    const socket = createSocket('udp4')
    const finish = (state: State): void => {
      try {
        socket.close()
      } catch {
        /* already closed by the error */
      }
      done(state)
    }
    const failed = (error: NodeJS.ErrnoException): void =>
      finish(error.code === 'EHOSTUNREACH' || error.code === 'EPIPE' ? 'denied' : 'unknown')
    socket.once('error', failed)
    socket.bind(0, () => {
      try {
        socket.setMulticastInterface(from)
      } catch (error) {
        return failed(error as NodeJS.ErrnoException)
      }
      socket.send(Buffer.from([0]), 9, '224.0.0.251', (error) =>
        error ? failed(error as NodeJS.ErrnoException) : finish('granted')
      )
    })
  })
}

export async function localNetworkState(): Promise<State> {
  const addresses = Object.values(networkInterfaces())
    .flatMap((list) => list ?? [])
    .filter((a) => a.family === 'IPv4' && !a.internal && a.netmask !== '255.255.255.255')
    .map((a) => a.address)
  const states = await Promise.all(addresses.map(sendOne))
  if (states.includes('granted')) return 'granted'
  return states.includes('denied') ? 'denied' : 'unknown'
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
  const name = app.getName()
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
      let state = await localNetworkState()
      // No network yet: plugging one in later is the first chance to ask.
      while (state === 'unknown') {
        await wait(5000)
        state = await localNetworkState()
      }
      if (state === 'granted') return
      // That attempt raised macOS's prompt, if it has never been answered.
      if (!remembered()['asked.local-network']) return remember('asked.local-network')
      await wait(3000) // a new process can be blocked briefly before its rule loads
      if ((await localNetworkState()) === 'denied') await remind(request)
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

/** Call once the app is ready and its window exists. Never throws, never blocks. */
export function checkPermissionsAtLaunch(requests: PermissionRequest[]): void {
  if (process.platform !== 'darwin' || process.env['STOATWORKS_SKIP_PERMISSIONS']) return
  // Unpackaged, the permission belongs to the terminal that ran us.
  if (!app.isPackaged) return
  const run = (request: PermissionRequest): Promise<void> =>
    check(request).catch((error) => console.warn(`[permissions] ${request.kind}:`, error))
  // These two can wait a long time; the rest go one at a time so prompts do not stack.
  const waits = (r: PermissionRequest): boolean =>
    r.kind === 'local-network' || r.kind === 'automation'
  requests.filter(waits).forEach((request) => void run(request))
  void requests
    .filter((r) => !waits(r))
    .reduce((before, request) => before.then(() => run(request)), Promise.resolve())
}
