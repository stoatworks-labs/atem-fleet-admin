/**
 * Whether this app may use the local network, for the 'local-network' request in
 * permissions.ts. The file is the same in every Electron app that uses the LAN.
 */
import { createSocket } from 'node:dgram'
import { networkInterfaces } from 'node:os'
import type { State } from './permissions'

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
