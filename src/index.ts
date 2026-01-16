import { appendFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { Plugin } from "@opencode-ai/plugin";

/**
 * Default debounce time in milliseconds
 * Prevents duplicate notifications within this time window
 */
const DEFAULT_DEBOUNCE_MS = 1000;

/**
 * Configuration options loaded from environment variables
 */
interface NtfyConfig {
  /** Authentication token for ntfy service */
  token?: string;
  /** ntfy server URL (default: ntfy.sh) */
  url: string;
  /** ntfy topic/path to publish to (default: opencode) */
  path: string;
  /** Path to error log file */
  errorLog: string;
  /** Debounce time in milliseconds */
  debounceMs: number;
}

/**
 * Track last notification time per message to implement debouncing
 */
const lastNotificationTime: Record<string, number> = {};

/**
 * Load configuration from environment variables
 */
function loadConfig(): NtfyConfig {
  const debounceMs =
    parseInt(
      process.env["NTFY_DEBOUNCE_MS"] || Bun.env["NTFY_DEBOUNCE_MS"] || "",
    ) || DEFAULT_DEBOUNCE_MS;

  return {
    token: process.env["NTFY_TOKEN"] || Bun.env["NTFY_TOKEN"],
    url: process.env["NTFY_URL"] || Bun.env["NTFY_URL"] || "ntfy.sh",
    path: process.env["NTFY_PATH"] || Bun.env["NTFY_PATH"] || "opencode",
    errorLog:
      process.env["NTFY_ERROR_LOG"] ||
      Bun.env["NTFY_ERROR_LOG"] ||
      path.join(os.tmpdir(), "ntfy-opencode-errors.log"),
    debounceMs,
  };
}

/**
 * Send notification to ntfy service with debouncing
 *
 * Debouncing prevents duplicate notifications within a time window.
 * This is useful when multiple events fire in quick succession.
 *
 * @param config - Configuration object
 * @param title - Notification title
 * @param message - Notification message body
 * @param priority - Notification priority level
 */
async function sendNotification(
  config: NtfyConfig,
  title: string,
  message: string,
  priority: "default" | "low" | "high" | "max" | "min" = "default",
): Promise<void> {
  if (!config.token) {
    // Skip notification if token is not configured
    return;
  }

  // Debounce: check if we recently sent this exact message
  const now = Date.now();
  const notificationKey = `${title}:${message}`;

  if (
    lastNotificationTime[notificationKey] &&
    now - lastNotificationTime[notificationKey] < config.debounceMs
  ) {
    // Skip duplicate notification within debounce window
    return;
  }

  // Update last notification time
  lastNotificationTime[notificationKey] = now;

  try {
    const url = new URL(config.path, `https://${config.url}`);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        Title: title,
        Priority: priority,
      },
      body: message,
    });

    if (!response.ok) {
      throw new Error(
        `ntfy request failed: ${response.status} ${response.statusText}`,
      );
    }
  } catch (error) {
    // Log error to file
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : String(error);
    const logEntry = `[${timestamp}] ${errorMessage}\n`;

    try {
      await appendFile(config.errorLog, logEntry);
    } catch {
      // Silently fail if we can't write to log
    }
  }
}

/**
 * OpenCode plugin for sending notifications via ntfy.sh
 *
 * This plugin sends real-time notifications for:
 * - Permission requests (high priority)
 * - Question/input requests (high priority)
 * - Task completion when session becomes idle (default priority)
 *
 * @example
 * ```typescript
 * // In your OpenCode config
 * import { NotificationPlugin } from "opencode-ntfy-notifications";
 *
 * export default {
 *   plugins: [NotificationPlugin],
 * };
 * ```
 */
export const NotificationPlugin: Plugin = async () => {
  const config = loadConfig();

  // Log configuration status
  if (!config.token) {
    console.warn("NTFY_TOKEN not configured. Notifications will be disabled.");
  } else {
    console.log(
      `Notifications enabled. Publishing to: ${config.url}/${config.path}`,
    );
  }

  return {
    event: async ({ event }) => {
      const eventType = (event as any).type;
      const eventProps = (event as any).properties;

      // Handle permission requests
      if (eventType === "permission.asked") {
        const { permission, patterns = [], metadata = {} } = eventProps;

        const messageParts: string[] = [
          "OpenCode Permission Required",
          `Type: ${permission}`,
        ];

        if (patterns.length > 0) {
          messageParts.push(`Patterns: ${patterns.join(", ")}`);
        }

        if (metadata.reason) {
          messageParts.push(`Context: ${metadata.reason}`);
        }

        const message = messageParts.join("\n");
        await sendNotification(config, "Permission Request", message, "high");
      }

      // Handle question/input requests
      if (eventType === "question.asked") {
        const { questions = [] } = eventProps;

        const message = questions
          .map((q: any) => {
            const options =
              q.options?.map((o: any) => o.label).join(", ") || "Custom input";
            return `Question: ${q.question}\nOptions: ${options}`;
          })
          .join("\n\n");

        await sendNotification(config, "OpenCode Needs Input", message, "high");
      }

      // Handle session idle (task completed)
      if (eventType === "session.idle") {
        await sendNotification(
          config,
          "Task Complete",
          "OpenCode task completed - session is now idle",
          "default",
        );
      }
    },
  };
};

// Default export for cleaner imports
export default NotificationPlugin;
