import { MessageSquare, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Activity {
  id: string;
  type: "message" | "alert" | "analysis";
  user: string;
  recipient?: string;
  action: string;
  timestamp: string;
  threatLevel?: "low" | "medium" | "high" | "critical";
}

const mockActivities: Activity[] = [
  { id: "1", type: "alert", user: "System", action: "High threat pattern detected in user communications", timestamp: "2 min ago", threatLevel: "critical" },
  { id: "2", type: "message", user: "John Martinez", recipient: "Sarah Chen", action: "Sent message with suspicious keywords", timestamp: "5 min ago", threatLevel: "high" },
  { id: "3", type: "analysis", user: "AI Engine", action: "Completed sentiment analysis on 47 messages", timestamp: "8 min ago" },
  { id: "4", type: "message", user: "Mike Roberts", recipient: "Emily Davis", action: "Unusual communication pattern flagged", timestamp: "12 min ago", threatLevel: "medium" },
  { id: "5", type: "alert", user: "System", action: "After-hours messaging spike detected", timestamp: "15 min ago", threatLevel: "medium" },
  { id: "6", type: "message", user: "Sarah Chen", recipient: "John Martinez", action: "Message analyzed - no threats detected", timestamp: "18 min ago", threatLevel: "low" },
];

function getActivityIcon(type: Activity["type"]) {
  switch (type) {
    case "message":
      return MessageSquare;
    case "alert":
      return Clock;
    case "analysis":
      return User;
    default:
      return MessageSquare;
  }
}

function getThreatColor(level?: Activity["threatLevel"]) {
  switch (level) {
    case "critical":
      return "border-l-destructive bg-destructive/5";
    case "high":
      return "border-l-accent bg-accent/5";
    case "medium":
      return "border-l-secondary bg-secondary/5";
    case "low":
      return "border-l-success bg-success/5";
    default:
      return "border-l-border";
  }
}

export default function LiveActivityFeed() {
  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Live Activity Feed</h3>
          <p className="text-sm text-muted-foreground">Real-time system events and alerts</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>

      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {mockActivities.map((activity) => {
          const Icon = getActivityIcon(activity.type);
          
          return (
            <div
              key={activity.id}
              className={cn(
                "flex gap-3 rounded-lg border-l-4 bg-card p-3 transition-all hover:shadow-sm",
                getThreatColor(activity.threatLevel)
              )}
            >
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">
                    {activity.user}
                    {activity.recipient && (
                      <span className="text-muted-foreground"> → {activity.recipient}</span>
                    )}
                  </p>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {activity.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  {activity.action}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
