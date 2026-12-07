import { createApp, type App } from 'vue';
import TapewarpPanel from '../../components/TapewarpPanel.vue';
import '../../assets/tailwind.css';

export default defineContentScript({
  matches: ['https://www.youtube.com/*'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    // Respect global on/off toggle from popup
    const enabled = await storage.getItem<boolean>('local:tapewarp_enabled');
    if (enabled === false) return;

    const ui = await createShadowRootUi(ctx, {
      name: 'tapewarp-panel',
      position: 'inline',

      // Try anchors from most to least preferred.
      // Returning null/undefined tells autoMount's MutationObserver to keep waiting.
      anchor: (): Element | null => {
        // Only show on watch pages
        if (!window.location.pathname.startsWith('/watch')) return null;

        return (
          document.querySelector('#above-the-fold') ??
          document.querySelector('ytd-watch-metadata') ??
          document.querySelector('#below') ??
          document.querySelector('#primary-inner') ??
          null
        );
      },

      // Insert as a sibling *after* the anchor (between metadata and comments)
      append: 'after',

      onMount(uiContainer): App {
        const app = createApp(TapewarpPanel);
        app.mount(uiContainer);
        return app;
      },

      onRemove(app) {
        app?.unmount();
      },
    });

    // autoMount uses a MutationObserver so it waits for the anchor to
    // appear in YouTube's dynamically-rendered DOM, and re-mounts after
    // SPA navigation replaces the page structure.
    ui.autoMount();
  },
});
