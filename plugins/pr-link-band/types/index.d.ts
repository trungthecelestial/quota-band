export type Pr = { url: string; number: number; title: string; state: string; isDraft: boolean }

declare module 'claude-code' {
  interface PluginState {
    'pr-link-band': { pr: Pr | null }
  }
}
