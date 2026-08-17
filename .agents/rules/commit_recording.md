# Commit Changes Recording Rule

## Requirement
For every git commit made in any project:
1. **Record Commit Changes**: Record every commit details (commit hash, timestamp, commit message, files changed, and technical summary) in `COMMIT_CHANGES.md` in the project root.
2. **Persistence**: Update `COMMIT_CHANGES.md` immediately before/after executing `git commit` and `git push`.
3. **Reporting**: Provide a clear summary of recorded commit changes in the response to the user.
