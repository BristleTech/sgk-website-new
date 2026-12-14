// Applies the saved light/dark choice before the page paints, so there is no flash.
// With no saved choice, the CSS follows the system setting.
const script = `try{var t=localStorage.getItem("sgk-theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
