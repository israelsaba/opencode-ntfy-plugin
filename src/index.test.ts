import { describe, test, expect, mock, beforeEach, afterEach } from "bun:test";
import { NotificationPlugin } from "./index";
import type { PluginInput } from "@opencode-ai/plugin";

describe("NotificationPlugin", () => {
  let mockClient: any;
  let mockPluginInput: PluginInput;
  let originalEnv: NodeJS.ProcessEnv;
  let fetchMock: any;

  beforeEach(() => {
    // Save original environment
    originalEnv = { ...process.env };

    // Mock environment variables
    process.env["NTFY_TOKEN"] = "test_token_123";
    process.env["NTFY_URL"] = "ntfy.sh";
    process.env["NTFY_PATH"] = "test-opencode";

    // Mock client
    mockClient = {} as any;

    // Mock plugin input
    mockPluginInput = {
      client: mockClient,
      project: {} as any,
      $: {} as any,
      directory: "/test/directory",
      worktree: "/test/worktree",
      serverUrl: new URL("https://test.com"),
    };

    // Mock fetch
    fetchMock = mock(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        statusText: "OK",
      })
    );
    global.fetch = fetchMock as any;
  });

  afterEach(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  test("plugin initializes with token configured", async () => {
    const hooks = await NotificationPlugin(mockPluginInput);

    expect(hooks).toBeDefined();
    expect(hooks.event).toBeDefined();
  });

  test("plugin warns when token is not configured", async () => {
    delete process.env["NTFY_TOKEN"];
    delete Bun.env["NTFY_TOKEN"];

    const hooks = await NotificationPlugin(mockPluginInput);

    expect(hooks).toBeDefined();
  });

  test("handles permission.asked event", async () => {
    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "permission.asked",
      properties: {
        permission: "file.read",
        patterns: ["src/**/*.ts"],
        metadata: { reason: "Analyzing TypeScript files" },
      },
    };

    await hooks.event!({ event });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(URL),
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer test_token_123",
          Title: "Permission Request",
          Priority: "high",
        }),
        body: expect.stringContaining("file.read"),
      })
    );
  });

  test("handles question.asked event", async () => {
    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "question.asked",
      properties: {
        questions: [
          {
            question: "Which package manager?",
            header: "Package Mgr",
            options: [
              { label: "npm", description: "Node Package Manager" },
              { label: "bun", description: "Bun Package Manager" },
            ],
          },
        ],
      },
    };

    await hooks.event!({ event });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(URL),
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Title: "OpenCode Needs Input",
          Priority: "high",
        }),
        body: expect.stringContaining("Which package manager?"),
      })
    );
  });

  test("handles session.idle event", async () => {
    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "session.idle",
      properties: {},
    };

    await hooks.event!({ event });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(URL),
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Title: "Task Complete",
          Priority: "default",
        }),
        body: expect.stringContaining("session is now idle"),
      })
    );
  });

  test("skips notification when token is not configured", async () => {
    delete process.env["NTFY_TOKEN"];
    delete Bun.env["NTFY_TOKEN"];

    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "session.idle",
      properties: {},
    };

    await hooks.event!({ event });

    // Fetch should not be called when token is missing
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("handles fetch errors gracefully", async () => {
    // Mock fetch to throw an error
    const errorFetchMock = mock(() =>
      Promise.reject(new Error("Network error"))
    );
    global.fetch = errorFetchMock as any;

    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "session.idle",
      properties: {},
    };

    // Should not throw
    await expect(hooks.event!({ event })).resolves.toBeUndefined();
  });

  test("constructs correct ntfy URL", async () => {
    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "session.idle",
      properties: {},
    };

    await hooks.event!({ event });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        href: "https://ntfy.sh/test-opencode",
      }),
      expect.any(Object)
    );
  });

  test("uses custom ntfy server URL", async () => {
    process.env["NTFY_URL"] = "custom.ntfy.server";
    process.env["NTFY_PATH"] = "my-topic";

    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "session.idle",
      properties: {},
    };

    await hooks.event!({ event });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        href: "https://custom.ntfy.server/my-topic",
      }),
      expect.any(Object)
    );
  });

  test("debounces duplicate notifications", async () => {
    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "session.idle",
      properties: {},
    };

    // Send first notification
    await hooks.event!({ event });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Send duplicate immediately - should be debounced
    await hooks.event!({ event });
    expect(fetchMock).toHaveBeenCalledTimes(1); // Still 1, not 2

    // Send duplicate again - should still be debounced
    await hooks.event!({ event });
    expect(fetchMock).toHaveBeenCalledTimes(1); // Still 1
  });

  test("allows notifications after debounce period", async () => {
    // Set short debounce for testing
    process.env["NTFY_DEBOUNCE_MS"] = "100";

    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "session.idle",
      properties: {},
    };

    // Send first notification
    await hooks.event!({ event });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Wait for debounce period to expire
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Send duplicate after debounce - should go through
    await hooks.event!({ event });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test("debounce works independently for different messages", async () => {
    const hooks = await NotificationPlugin(mockPluginInput);

    const event1: any = {
      type: "session.idle",
      properties: {},
    };

    const event2: any = {
      type: "permission.asked",
      properties: {
        permission: "file.read",
        patterns: ["**/*.ts"],
        metadata: {},
      },
    };

    // Send two different notifications
    await hooks.event!({ event: event1 });
    await hooks.event!({ event: event2 });

    // Both should go through (different messages)
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test("custom debounce time can be configured", async () => {
    process.env["NTFY_DEBOUNCE_MS"] = "5000";

    const hooks = await NotificationPlugin(mockPluginInput);

    const event: any = {
      type: "session.idle",
      properties: {},
    };

    // Send first notification
    await hooks.event!({ event });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Try to send duplicate within 5 second window - should be blocked
    await hooks.event!({ event });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
