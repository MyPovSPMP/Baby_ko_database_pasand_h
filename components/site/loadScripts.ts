// Loads classic (non-module) vendor scripts in order, once each, and resolves
// once every script has finished executing. These scripts are written as
// plain globals that run their own setup synchronously when loaded, so this
// is just enough sequencing to guarantee load order without editing them.
//
// Scripts are cached by src in a module-level map so that React Strict
// Mode's double-invoked effects (mount -> cleanup -> mount again, in dev)
// share the same in-flight promise instead of a second caller seeing the
// first caller's <script> tag already in the DOM and resolving early, before
// it has actually finished loading.
const scriptPromises = new Map<string, Promise<void>>();

export function loadScript(src: string): Promise<void> {
  const cached = scriptPromises.get(src);
  if (cached) return cached;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.dataset.legacySrc = src;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromises.delete(src);
      reject(new Error(`Failed to load script: ${src}`));
    };
    document.body.appendChild(script);
  });

  scriptPromises.set(src, promise);
  return promise;
}

export async function loadScriptsInOrder(srcs: string[]): Promise<void> {
  for (const src of srcs) {
    await loadScript(src);
  }
}
