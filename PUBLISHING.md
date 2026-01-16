# Publishing Guide for opencode-ntfy-notifications-notifications

This document outlines the complete process for publishing your npm package.

## Prerequisites

### 1. Install Bun

Since this package is built for Bun, you'll need it installed:

```bash
curl -fsSL https://bun.sh/install | bash
```

Or on macOS with Homebrew:

```bash
brew install oven-sh/bun/bun
```

### 2. Create npm Account

1. Go to https://www.npmjs.com/signup
2. Create your account
3. Verify your email address
4. **Enable 2FA** (required for publishing):
   - Go to Account Settings → Two-Factor Authentication
   - Enable using an authenticator app

### 3. Login to npm

```bash
npm login
```

Enter your username, password, and 2FA code when prompted.

## Pre-Publishing Checklist

### 1. Run Tests (Requires Bun)

```bash
cd ~/opencode-ntfy-notifications

# Install dependencies
bun install

# Run type check
bun run typecheck

# Run tests
bun test

# Build the package
bun run build
```

### 2. Verify Build Output

Check that the `dist/` directory was created with:
- `dist/index.js` - Compiled JavaScript
- `dist/index.d.ts` - TypeScript definitions

### 3. Test Locally

Link the package locally to test it:

```bash
# In the plugin directory
npm link

# In your OpenCode directory (e.g., ~/.opencode)
cd ~/.opencode
npm link opencode-ntfy-notifications

# Test it works, then unlink
npm unlink opencode-ntfy-notifications
cd ~/opencode-ntfy-notifications
npm unlink
```

## Publishing Steps

### 1. First-Time Setup

Create the GitHub repository:

```bash
# Create on GitHub first at: https://github.com/new
# Repository name: opencode-ntfy-notifications
# Description: OpenCode plugin for sending notifications via ntfy.sh
# Public repository
# Don't initialize with README (we already have one)

# Then connect your local repo
git remote add origin git@github.com:israelsaba/opencode-ntfy-notifications.git
```

### 2. Initial Commit

```bash
git add .
git commit -m "Initial release v1.0.0

- Permission request notifications
- Question/input notifications  
- Session idle notifications
- Configurable via environment variables
- Comprehensive test suite
- TypeScript support"

git tag v1.0.0
git push -u origin main
git push --tags
```

### 3. Publish to npm

```bash
# Dry run first to see what will be published
npm publish --dry-run --access public

# If everything looks good, publish for real
npm publish --access public
```

The `--access public` flag is required for scoped packages (@israelsaba/...).

### 4. Verify Publication

1. Check on npm: https://www.npmjs.com/package/opencode-ntfy-notifications
2. Try installing it:
   ```bash
   mkdir /tmp/test-install
   cd /tmp/test-install
   npm init -y
   npm install opencode-ntfy-notifications
   ```

### 5. Create GitHub Release

1. Go to: https://github.com/israelsaba/opencode-ntfy-notifications/releases/new
2. Choose tag: `v1.0.0`
3. Release title: `v1.0.0 - Initial Release`
4. Description: Copy from CHANGELOG.md
5. Click "Publish release"

## Future Updates

### Versioning

Follow semantic versioning (semver):

- **Patch** (1.0.1): Bug fixes, no breaking changes
- **Minor** (1.1.0): New features, backward compatible
- **Major** (2.0.0): Breaking changes

### Update Workflow

1. Make your changes
2. Update `CHANGELOG.md` with the changes
3. Update version in `package.json`:
   ```bash
   npm version patch  # or minor, or major
   ```
4. Run tests and build:
   ```bash
   bun run typecheck
   bun test
   bun run build
   ```
5. Commit and tag:
   ```bash
   git add .
   git commit -m "Release v1.0.1"
   git push && git push --tags
   ```
6. Publish:
   ```bash
   npm publish --access public
   ```
7. Create GitHub release

## Automated Publishing with GitHub Actions

Once you push a tag, you can automate publishing:

### Setup

1. Create npm access token:
   - Go to https://www.npmjs.com/settings/YOUR_USERNAME/tokens
   - Click "Generate New Token" → "Automation"
   - Copy the token

2. Add to GitHub secrets:
   - Go to your repo → Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Name: `NPM_TOKEN`
   - Value: Paste your npm token

3. Create a GitHub Release (not just a tag):
   - Go to: https://github.com/israelsaba/opencode-ntfy-notifications/releases/new
   - Choose the tag
   - Click "Publish release"
   - The GitHub Action will automatically publish to npm

## Troubleshooting

### "You must verify your email to publish packages"
- Check your npm email and click the verification link

### "You must sign in to publish packages"
- Run `npm login` again
- Make sure you enter your 2FA code

### "You do not have permission to publish"
- Make sure you're logged in as the correct user: `npm whoami`
- Make sure your package name is available or you own it

### "Package name too similar to existing package"
- npm might reject names too similar to popular packages
- Consider a different name or add more distinguishing words

### Tests fail on GitHub Actions but pass locally
- Make sure Bun is installed in the CI (check `.github/workflows/ci.yml`)
- The workflow already includes Bun setup

### Build fails
- Delete `node_modules` and `dist`, then reinstall:
  ```bash
  rm -rf node_modules dist
  bun install
  bun run build
  ```

## Package Maintenance

### Best Practices

1. **Keep dependencies updated**: Regularly check for updates
   ```bash
   bun update
   ```

2. **Monitor issues**: Watch your GitHub issues for bug reports

3. **Security**: If you get security alerts, address them promptly

4. **Documentation**: Keep README.md up to date with new features

5. **Changelog**: Always update CHANGELOG.md before releases

6. **Backward compatibility**: Avoid breaking changes when possible

## Additional Resources

- [npm Publishing Guide](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)
- [Semantic Versioning](https://semver.org/)
- [OpenCode Plugin Documentation](https://opencode.ai/docs/plugins)
- [ntfy.sh Documentation](https://docs.ntfy.sh)

## Support

If you encounter issues:

1. Check this guide first
2. Search GitHub issues
3. Ask in OpenCode Discord/community
4. Create an issue on GitHub

---

Good luck with your plugin! 🚀
