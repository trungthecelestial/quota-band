import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Pr } from '../types'

const current = atom({ plugin: 'pr-link-band', key: 'pr' } as const, null)

const FIELDS = 'url,number,title,state,isDraft'
const PR_URL = /https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+/g

export const register: Register = on => {
  // Finds the pull request to show: the current branch's own PR, else the one the conversation mentions most.
  // Runs at start and when a turn ends, since the branch can gain a PR and the conversation can name one.
  on('session.start', async ($, e, next) => {
      let pr: Pr | null = null

      try {
        const cwd = await $.session.cwd()
        const own = await $.process.run(['gh', 'pr', 'view', '--json', FIELDS], { cwd })

        if (own.exitCode === 0) {
          pr = JSON.parse(own.stdout) as Pr
        } else {
          const { transcriptPath } = await $.session.info()
          const text = transcriptPath === '' ? '' : String(await $.fs.read(transcriptPath))
          const counts = new Map<string, number>()

          for (const url of text.match(PR_URL) ?? []) {
            counts.set(url, (counts.get(url) ?? 0) + 1)
          }

          const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]

          if (best !== undefined) {
            const named = await $.process.run(['gh', 'pr', 'view', best[0], '--json', FIELDS], { cwd })

            pr = named.exitCode === 0 ? (JSON.parse(named.stdout) as Pr) : null
          }
        }
      } catch {
        pr = null
      }

      await update($, current, () => (pr !== null && typeof pr.url === 'string' && pr.url !== '' ? pr : null))

      return next(e)
    })


  on('turn.complete', async ($, e, next) => {
      let pr: Pr | null = null

      try {
        const cwd = await $.session.cwd()
        const own = await $.process.run(['gh', 'pr', 'view', '--json', FIELDS], { cwd })

        if (own.exitCode === 0) {
          pr = JSON.parse(own.stdout) as Pr
        } else {
          const { transcriptPath } = await $.session.info()
          const text = transcriptPath === '' ? '' : String(await $.fs.read(transcriptPath))
          const counts = new Map<string, number>()

          for (const url of text.match(PR_URL) ?? []) {
            counts.set(url, (counts.get(url) ?? 0) + 1)
          }

          const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]

          if (best !== undefined) {
            const named = await $.process.run(['gh', 'pr', 'view', best[0], '--json', FIELDS], { cwd })

            pr = named.exitCode === 0 ? (JSON.parse(named.stdout) as Pr) : null
          }
        }
      } catch {
        pr = null
      }

      await update($, current, () => (pr !== null && typeof pr.url === 'string' && pr.url !== '' ? pr : null))

      return next(e)
    })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const pr = await read($, current)

    if (e.props.hasSurvey || pr === null) {
      return next(e)
    }

    const { Box, Link, Text } = $.ui.resolve(e)
    const label = pr.isDraft ? 'draft' : pr.state.toLowerCase()

    return (
      <Box paddingLeft={2}>
        <Text dimColor>Related PR ({label}): </Text>
        <Link href={pr.url}>{`#${pr.number} ${pr.title}`}</Link>
      </Box>
    )
  })
}
