import { CircleAlert, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type MessageProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

function StateMessage({
  title,
  description,
  action,
  icon,
}: MessageProps & { icon: ReactNode }) {
  return (
    <Card>
      <CardContent className="flex min-h-52 flex-col items-start justify-center gap-2">
        {icon}
        <p className="font-display text-h4 text-primary">{title}</p>
        <p className="text-small text-muted-foreground">{description}</p>
        {action && <div className="mt-2">{action}</div>}
      </CardContent>
    </Card>
  );
}

export function EmptyState(props: MessageProps) {
  return (
    <StateMessage
      {...props}
      icon={<SearchX aria-hidden="true" className="mb-1 size-5 text-primary" />}
    />
  );
}

export function ErrorState(props: MessageProps) {
  return (
    <StateMessage
      {...props}
      icon={
        <CircleAlert
          aria-hidden="true"
          className="mb-1 size-5 text-destructive"
        />
      }
    />
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <Card>
      <CardContent
        className="flex min-h-52 flex-col justify-center gap-3"
        role="status"
      >
        <span className="sr-only">{label}</span>
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </CardContent>
    </Card>
  );
}
