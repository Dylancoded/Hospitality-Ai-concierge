# Firebase Auth Verification

The preview route `/login` loads on the BTD site and remains on the local domain rather than redirecting to Manus OAuth. The signed-out state exposes Email, Password, Sign in, Forgot password?, and Create a new account controls. Selecting Create a new account switches to the local registration state with Name, Email, Password, Confirm password, Create account, and Already have an account? controls. The page also preserves the BTD navigation, Talk to Us access, and branded footer.

Automated verification completed with `pnpm test`, `pnpm check`, and `pnpm build`. The server test suite and focused Firebase client session test pass; TypeScript and production build pass. The preview browser check did not submit credentials or create an account.

## Responsive visual check

The corrected desktop state presents the editorial copy and Firebase sign-in card as a balanced two-column composition with readable labels, full-width inputs, and a clear magenta submit action. The mobile state stacks the same content into a single column, keeps the form card within the viewport, preserves touch-sized controls, and carries the BTD footer and Talk to Us access without horizontal overflow.

## Recovery-state check

The final browser check confirmed that the Forgot password? control switches the same local route to an Account recovery state with a single email field, Send reset email action, and Back to sign in control. No credentials were submitted and no external authentication page was opened.

## SMTP post-routing verification

After cPanel reported its mail-routing update, the live port-465 SMTP authentication probe passed. With explicit authorization, one clearly labeled internal test message containing no customer data was sent to `info@btdhospitality.co.ke`; the SMTP server accepted the message and returned message ID `<5aebd0e9-4895-345f-71f9-a24888b51e50@btdhospitality.co.ke>`. Department recipient mapping for tours, events, catering, consulting, and quotation notices was verified through the routing test suite; no customer-facing test messages were sent.
