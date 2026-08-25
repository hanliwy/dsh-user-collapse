/**
 * dsh-user-collapse node half. All behavior lives in the browser client
 * bundle (src/client, built to client/client.js and discovered through the
 * `dsh.client` manifest); this entry only satisfies the Loader row.
 */

export const name = 'dsh-user-collapse'

export function apply(): void {
  // Intentionally empty: no host-side service, event, or config.
}
