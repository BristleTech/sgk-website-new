/** "Sign out" button. A form posting to the signOut server action, so it works without JavaScript. */
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { signOut } from "./actions";

export function SignOutButton({ variant = "primary", size = "sm" }: { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <form action={signOut}>
      <Button type="submit" variant={variant} size={size}>
        Sign out
      </Button>
    </form>
  );
}
