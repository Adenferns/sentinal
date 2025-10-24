import { AlertTriangle, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface User {
  id: string;
  name: string;
  email: string;
  threatScore: number;
  recentActivity: string;
}

const mockUsers: User[] = [
  { id: "1", name: "John Martinez", email: "j.martinez@corp.com", threatScore: 87, recentActivity: "Suspicious pattern detected" },
  { id: "2", name: "Sarah Chen", email: "s.chen@corp.com", threatScore: 76, recentActivity: "Unusual messaging frequency" },
  { id: "3", name: "Mike Roberts", email: "m.roberts@corp.com", threatScore: 68, recentActivity: "Coded language analysis flagged" },
  { id: "4", name: "Emily Davis", email: "e.davis@corp.com", threatScore: 54, recentActivity: "After-hours communication spike" },
];

function getThreatLevel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Critical", color: "text-destructive" };
  if (score >= 60) return { label: "High", color: "text-accent" };
  if (score >= 40) return { label: "Moderate", color: "text-secondary" };
  return { label: "Low", color: "text-success" };
}

export default function HighThreatUsers() {
  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">High-Risk Users</h3>
          <p className="text-sm text-muted-foreground">Users with elevated threat scores</p>
        </div>
        <TrendingUp className="h-5 w-5 text-destructive" />
      </div>

      <div className="space-y-4">
        {mockUsers.map((user, index) => {
          const threat = getThreatLevel(user.threatScore);
          
          return (
            <div 
              key={user.id} 
              className="flex items-start gap-4 rounded-lg border border-border bg-muted/30 p-4 transition-all hover:border-primary/50 hover:bg-muted/50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10 text-destructive font-semibold">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{user.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-2xl font-bold text-foreground">{user.threatScore}</span>
                    <span className={cn("text-xs font-semibold", threat.color)}>
                      {threat.label}
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{user.recentActivity}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
