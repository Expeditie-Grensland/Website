import type { FunctionComponent } from "preact";
import type { authenticatePerson } from "../../../db/person.js";
import { PasswordInput } from "../../admin/form-inputs.js";
import { NavigationBar } from "../../page-structure/navigation-bar.js";
import { Page } from "../../page-structure/page.js";

export const PasswordPage: FunctionComponent<{
  user: NonNullable<Awaited<ReturnType<typeof authenticatePerson>>>;
  messages: Record<string, string[]>;
}> = ({ user, messages }) => (
  <Page
    title="Expeditie - Wachtwoord wijzigen"
    head={<link rel="stylesheet" href="/static/styles/members.css" />}
    afterBody={<script src="/static/scripts/members.js" />}
  >
    <div class="container">
      <NavigationBar type="members" backTo="members" user={user} />

      <h1 class="page-title">Wachtwoord wijzigen</h1>

      {messages.error?.map((msg) => (
        <div class="message-error">{msg}</div>
      ))}
      {messages.info?.map((msg) => (
        <div class="message-info">{msg}</div>
      ))}

      <form class="admin-new-form" action="/leden/wachtwoord" method="POST">
        <div class="inputs-with-label">
          <span class="label">Huidig wachtwoord</span>
          <PasswordInput
            name="current_password"
            placeholder="Huidig wachtwoord"
            autoComplete="current-password"
            required
            autoFocus
          />
        </div>

        <div class="inputs-with-label">
          <span class="label">Nieuw wachtwoord</span>
          <PasswordInput
            name="new_password"
            placeholder="Nieuw wachtwoord"
            autoComplete="new-password"
            required
          />
        </div>

        <div class="inputs-with-label">
          <span class="label">Herhaal nieuw wachtwoord</span>
          <PasswordInput
            name="confirm_password"
            placeholder="Herhaal nieuw wachtwoord"
            autoComplete="new-password"
            required
          />
        </div>

        <button class="button-main" type="submit">
          Wijzigen
        </button>
      </form>
    </div>
  </Page>
);
