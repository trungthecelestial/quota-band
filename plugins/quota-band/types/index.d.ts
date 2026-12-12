export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

declare module 'claude-code' {
  interface PluginState {
    'quota-band': { limits: Limit[]; tokens: number; cost: number }
  }
}
