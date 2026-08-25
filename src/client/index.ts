/**
 * dsh-user-collapse client: shadows the `conversation.chat.node` keyed
 * entries for `user` and `steering` with a collapsible bubble renderer
 * (priority -1 renders below the built-in priority-0 registration; removing
 * the plugin restores the built-in renderer). Built by tsdown into the
 * __ModuleLoader__ factory bundle at client/client.js; the only externals
 * are the loader module table's react and ui-primitives entries.
 */

import { en, NS, zh } from './locales.ts'
import { CollapsibleUserBubble } from './CollapsibleUserBubble.tsx'

/** The subset of the locale service this plugin touches. */
interface LocaleService {
  register(ns: string, dicts: Record<string, Record<string, string>>): unknown
  bind(ns: string): (key: string, params?: Record<string, string | number>) => string
}

/** The subset of the slots service this plugin touches. */
interface SlotsService {
  inject(slot: string, register: () => unknown): void
  register(options: Record<string, unknown>, component: unknown): unknown
}

/** Structural client context shape (the host provides the real Context). */
interface UserCollapseClientContext {
  effect(callback: () => unknown, label?: string): void
  locale: LocaleService
  slots: SlotsService
}

export const name = 'dsh-user-collapse'
export const inject = ['slots', 'locale']

export function apply(ctx: UserCollapseClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-user-collapse: dictionaries')
  const t = ctx.locale.bind(NS)

  // One shadowing registration per keyed cell: priority -1 beats the
  // built-in priority-0 renderer, and unloading the plugin falls back.
  for (const key of ['user', 'steering'] as const) {
    ctx.slots.inject('conversation.chat.node', () => ctx.slots.register({
      name: 'conversation.chat.node',
      key,
      priority: -1,
      locale: NS,
      inject: () => ({ t }),
    }, CollapsibleUserBubble))
  }
}
