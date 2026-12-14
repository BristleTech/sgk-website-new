/**
 * THEME SCRIPT: a tiny script placed in <head>.
 * It runs before the page is drawn, so a visitor who chose dark mode never
 * sees a white flash. Without a saved choice, the system setting is used.
 */

const script = `try{var t=localStorage.getItem("sgk-theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
