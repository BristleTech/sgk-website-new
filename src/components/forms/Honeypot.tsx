/**
 * HONEYPOT: a "Website" field that people never see or fill in. Spam bots
 * fill in every field, so a form that arrives with it filled is ignored
 * (see src/modules/leads/submit.ts).
 */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
