/**
 * Disabled-by-default AI reflection adapter interface.
 *
 * Digital Sanctuary works 100% offline with ZERO API keys or external data leaks.
 * Any future opt-in local-model or user-supplied provider must implement:
 *   - isEnabled(): boolean
 *   - providerName: string
 *   - reflectPrompt(text): Promise<{ ok: boolean, message: string }>
 *   - summarizeWindow(summary): Promise<{ ok: boolean, message: string }>
 */
export const NoOpLocalAdapter = Object.freeze({
  providerName: 'Disabled (100% Local Mode)',
  isEnabled: () => false,
  async reflectPrompt() {
    return {
      ok: false,
      message:
        'AI reflection is turned off by default so nothing leaves your device. You can keep writing privately offline.',
    };
  },
  async summarizeWindow() {
    return {
      ok: false,
      message:
        'Summaries are generated purely locally from your own entries with zero external AI calls.',
    };
  },
});

export function getAiReflectionAdapter() {
  return NoOpLocalAdapter;
}
