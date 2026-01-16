# opencode-ntfy-notifications

[![npm version](https://img.shields.io/npm/v/opencode-ntfy-notifications.svg)](https://www.npmjs.com/package/opencode-ntfy-notifications)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> OpenCode plugin for sending real-time notifications via [ntfy.sh](https://ntfy.sh)

Get instant push notifications on your phone, desktop, or smartwatch when OpenCode needs your attention - whether it's requesting permissions, asking questions, or completing tasks.

**📚 Full Setup Guide:** For detailed instructions on setting up ntfy with OpenCode, see [Setting Up ntfy Notifications with OpenCode](https://israelsaba.com/blog/opencode-ntfy-setup) (coming soon)

## Features

- **Permission Alerts** - Get notified immediately when OpenCode requests file access or other permissions
- **Question Prompts** - Never miss when OpenCode needs your input or decisions
- **Task Completion** - Know instantly when long-running tasks finish
- **Privacy First** - Self-hostable notification service with optional end-to-end encryption
- **Zero Config** - Works out of the box with sensible defaults
- **Bun Native** - Built specifically for Bun runtime

## Installation

```bash
bun add opencode-ntfy-notifications
```

## Prerequisites

You'll need an ntfy.sh account or self-hosted ntfy server.

**📚 Detailed Setup Guide:** See the full article [Setting Up ntfy Notifications with OpenCode](https://israelsaba.com/blog/opencode-ntfy-setup) for step-by-step instructions with screenshots.

### Quick Setup

1. **Using ntfy.sh (Free)**:
   - Visit [ntfy.sh](https://ntfy.sh)
   - Sign up for a free account
   - Create an access token in your account settings
   - Choose a unique topic name (e.g., `opencode-notifications-yourname`)

2. **Self-Hosted**:
   - Follow the [ntfy installation guide](https://docs.ntfy.sh/install/)
   - Set up authentication and obtain a token

## Quick Start

### 1. Configure Environment Variables

Add these to your `~/.zshrc`, `~/.bashrc`, or `.env` file:

```bash
# Required: Your ntfy authentication token
export NTFY_TOKEN="tk_xxxxxxxxxxxxxxxxx"

# Optional: Custom ntfy server (default: ntfy.sh)
export NTFY_URL="ntfy.sh"

# Optional: Custom topic/path (default: opencode)
export NTFY_PATH="my-opencode-notifications"

# Optional: Custom error log location (default: system temp dir)
export NTFY_ERROR_LOG="/path/to/error.log"

# Optional: Debounce time in milliseconds (default: 1000)
# Prevents duplicate notifications within this time window
export NTFY_DEBOUNCE_MS="2000"
```

### 2. Register the Plugin

Add to your OpenCode configuration file (`~/.config/opencode/config.ts` or similar):

```typescript
import { NotificationPlugin } from "opencode-ntfy-notifications";

export default {
  plugins: [NotificationPlugin],
};
```

### 3. Subscribe to Notifications

On your devices:

- **Mobile**: Install ntfy app ([iOS](https://apps.apple.com/app/ntfy/id1625396347) | [Android](https://play.google.com/store/apps/details?id=io.heckel.ntfy))
- **Desktop**: Use [web app](https://ntfy.sh/app) or install the desktop client
- **CLI**: `ntfy subscribe <your-topic>`

Subscribe to your configured topic (default: `opencode`)

## Configuration Options

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `NTFY_TOKEN` | *required* | Authentication token from ntfy.sh or your server |
| `NTFY_URL` | `ntfy.sh` | ntfy server hostname (without https://) |
| `NTFY_PATH` | `opencode` | Topic name to publish notifications to |
| `NTFY_ERROR_LOG` | system temp dir | Path to error log file |
| `NTFY_DEBOUNCE_MS` | `1000` | Debounce time in milliseconds (prevents duplicate notifications) |

## Events & Notifications

### Permission Requests (High Priority)

Triggered when OpenCode needs file system access or other permissions.

**Example notification:**
```
Title: Permission Request
Body:
OpenCode Permission Required
Type: file.read
Patterns: src/**/*.ts
Context: Analyzing TypeScript files
```

### Questions & Input (High Priority)

Triggered when OpenCode needs user input or decisions.

**Example notification:**
```
Title: OpenCode Needs Input
Body:
Question: Which package manager should I use?
Options: npm, yarn, pnpm, bun
```

### Task Completion (Default Priority)

Triggered when OpenCode finishes a task and the session becomes idle.

**Example notification:**
```
Title: Task Complete
Body:
OpenCode task completed - session is now idle
```

## Debounce Feature

To prevent notification spam, this plugin includes built-in debouncing. If the same notification (same title and message) is triggered multiple times within the debounce window, only the first one will be sent.

**Default behavior**: Notifications with identical content are blocked for 1000ms (1 second) after being sent.

**Customizing debounce time**:
```bash
# Allow notifications every 500ms (more responsive, but potential spam)
export NTFY_DEBOUNCE_MS="500"

# Wait 5 seconds between identical notifications (less spam)
export NTFY_DEBOUNCE_MS="5000"

# Disable debouncing (set to 0, not recommended)
export NTFY_DEBOUNCE_MS="0"
```

This is especially useful when:
- Multiple permission requests fire in quick succession
- The same question is asked multiple times
- Events are triggered rapidly during intensive operations

## Usage Examples

### Basic Setup

```typescript
import { NotificationPlugin } from "opencode-ntfy-notifications";

export default {
  plugins: [NotificationPlugin],
};
```

### Multiple Plugins

```typescript
import { NotificationPlugin } from "opencode-ntfy-notifications";
import { SomeOtherPlugin } from "some-other-plugin";

export default {
  plugins: [
    NotificationPlugin,
    SomeOtherPlugin,
  ],
};
```

## Troubleshooting

### Not Receiving Notifications?

1. **Check token configuration**:
   ```bash
   echo $NTFY_TOKEN  # Should output your token
   ```

2. **Verify plugin is loaded**:
   - Look for log message: `Notifications enabled. Publishing to: ntfy.sh/opencode`
   - If you see `NTFY_TOKEN not configured`, set the environment variable

3. **Test ntfy connection**:
   ```bash
   curl -H "Authorization: Bearer $NTFY_TOKEN" \
        -H "Title: Test" \
        -d "Hello from OpenCode" \
        https://ntfy.sh/your-topic
   ```

4. **Check error logs**:
   ```bash
   cat $(mktemp -d)/ntfy-opencode-errors.log
   # Or your custom NTFY_ERROR_LOG path
   ```

### Notification Spam?

If you're getting too many notifications, you can:

- Use different topics for different priority levels
- Adjust ntfy app notification settings on your device
- Fork this plugin and customize event filtering

### Token Security

- Never commit `.env` files to version control
- Use `.gitignore` to exclude environment files
- On shared systems, use user-level environment variables
- Consider using secrets management tools for production

## Development

### Clone & Install

```bash
git clone https://github.com/israelsaba/ntfy-opencode-plugin.git
cd ntfy-opencode-plugin
bun install
```

### Build

```bash
bun run build
```

### Test

```bash
bun test
```

### Type Check

```bash
bun run typecheck
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT © [Israel Saba](https://github.com/israelsaba)

## Links

- [npm package](https://www.npmjs.com/package/opencode-ntfy-notifications)
- [GitHub repository](https://github.com/israelsaba/opencode-ntfy-notifications)
- [Setup Guide](https://israelsaba.com/blog/opencode-ntfy-setup) - Detailed walkthrough with screenshots
- [ntfy.sh documentation](https://docs.ntfy.sh)
- [OpenCode documentation](https://opencode.ai/docs)

## Acknowledgments

- [ntfy.sh](https://ntfy.sh) - Simple, reliable notification service
- [OpenCode](https://opencode.ai) - AI-powered coding assistant
- [Bun](https://bun.sh) - Fast all-in-one JavaScript runtime
