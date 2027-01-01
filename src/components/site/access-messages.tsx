import { PageMessage } from "@/components/ui/messages";

export function NoAccess() {
  return (
    <PageMessage title="You can't open this page" href="/dashboard" linkLabel="Go to your dashboard">
      It belongs to a different kind of account.
    </PageMessage>
  );
}

export function AccountBlocked() {
  return (
    <PageMessage title="Your account is blocked" href="/" linkLabel="Go to Home">
      You can still browse services. Contact the salon if you think this is a mistake.
    </PageMessage>
  );
}
