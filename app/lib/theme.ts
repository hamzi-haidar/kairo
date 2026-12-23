// Day/night theme: stored on <html data-theme>, remembered in localStorage.

export type Theme = "day" | "night";

export const THEME_STORAGE_KEY = "kairo-theme";

/**
 * Runs before first paint (inlined in the root layout) so the saved or
 * system theme is applied without a flash.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="day"&&t!=="night"){t=matchMedia("(prefers-color-scheme: light)").matches?"day":"night"}document.documentElement.dataset.theme=t}catch(e){}})();`;

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "day" ? "day" : "night";
}

/**
 * Switches theme with a circular reveal that grows from (x, y), using the
 * View Transitions API when the browser supports it.
 */
export function switchTheme(
  next: Theme,
  origin: { x: number; y: number },
  animate: boolean,
  onApplied: () => void,
) {
  const apply = () => {
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_STORAGE_KEY, next);
    onApplied();
  };

  if (!animate || !document.startViewTransition) {
    apply();
    return;
  }

  const { x, y } = origin;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(apply);
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      {
        duration: 950,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  });
}
