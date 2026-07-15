import { ToastTrigger } from "@/components/console/toast-trigger";

export function AcknowledgeButton({ message }: { message: string }) {
  return (
    <ToastTrigger title="Alert acknowledged" description={message} className="shrink-0">
      Acknowledge
    </ToastTrigger>
  );
}
