# Releasing

All packages get the same version and go out together.

## Once, before the first release

1. **npm.** Create an account on [npmjs.com](https://www.npmjs.com/signup) with two-factor
   authentication, then a free organization named `vera-ui`. The `@vera-ui/` names belong to it.
2. **GitHub.** Create a public repository and write its address into the packages:

   ```sh
   node scripts/set-repository.mjs <owner>/<name>
   ```

3. **Turn on private reports** under Settings, Code Security, so [SECURITY.md](SECURITY.md) works.
4. **Release 0.1 from your own computer,** because npm can only trust a workflow for a package that
   exists:

   ```sh
   pnpm install
   pnpm check
   pnpm version-packages   # writes the versions and the changelogs
   git commit -am "Release 0.1.0"
   npm login
   pnpm release            # builds, asks for your code, and puts all nine packages on npm
   git push --follow-tags
   ```

5. **Let GitHub do the next ones.** On npm, open each package, then Settings, Trusted Publisher,
   GitHub Actions. Fill in the repository, `release.yml` as the workflow and `npm` as the
   environment. There is no password or token to keep anywhere.

## Every release after that

1. `pnpm version-packages`. It takes the notes in `.changeset`, raises the version and writes the
   changelogs. Read them once as somebody who has to update an app.
2. Bring [What's New](apps/docs/content/resources/whats-new.mdx) up to date. The part of the new
   version is also the text of the release on GitHub, and the checks fail without it.
3. Commit, and push to `main`.
4. On GitHub, open Actions, Release, Run Workflow. It runs every check again and puts the new
   versions on npm, then adds the release on GitHub and brings the
   [website](https://vera-ui.vimunk.com) up to date.

To put a correction of the website online between two releases, run the workflow Website the same way.

## When something went wrong

A version on npm can't be replaced. Repair it, and release the next one. To warn people who already
have it: `npm deprecate @vera-ui/react@0.1.1 "Use 0.1.2, the menu could not be closed"`.
