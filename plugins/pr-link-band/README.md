# pr-link-band

A mod for Claude Code that shows the related pull request as a link in a row above the chat box, for example `Related PR (open): #240 fix #264: count and keep only the citations a memo links`.

The row shows the pull request of the current branch. When the branch has none, it shows the pull request URL the conversation mentions most often, found by reading the session transcript. It refreshes when a session starts and when each turn ends, and stays hidden when there is no pull request.

It needs the GitHub CLI (`gh`) on the machine, signed in with access to the repository.

## Install

At the prompt of a terminal session:

```
/plugin install pr-link-band --marketplace trungthecelestial/chat-bands
```

From a shell:

```
claude plugin install pr-link-band --marketplace trungthecelestial/chat-bands
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `trungthecelestial/chat-bands`, then Add plugin.
