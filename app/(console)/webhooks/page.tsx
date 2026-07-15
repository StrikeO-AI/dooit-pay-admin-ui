import { WebhookWorkspace } from "@/components/console/webhook-workspace";
import { webhookEvents } from "@/lib/mock-data";

export default function WebhooksPage() {
  return <WebhookWorkspace events={webhookEvents} />;
}
