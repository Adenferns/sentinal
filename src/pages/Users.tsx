import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { User as UserIcon, Mail, Calendar, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  threat_count?: number;
  avg_threat_score?: number;
  highest_threat_score?: number;
}

export default function Users() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    // Fetch threat data for each user
    const usersWithThreats = await Promise.all(
      (profiles || []).map(async (profile) => {
        const { data: threats } = await supabase
          .from('threats')
          .select('threat_score')
          .eq('user_id', profile.id);

        const threatScores = threats?.map(t => t.threat_score) || [];
        
        return {
          ...profile,
          threat_count: threats?.length || 0,
          avg_threat_score: threatScores.length > 0 
            ? Math.round(threatScores.reduce((a, b) => a + b, 0) / threatScores.length)
            : 0,
          highest_threat_score: threatScores.length > 0 
            ? Math.max(...threatScores)
            : 0
        };
      })
    );

    setUsers(usersWithThreats);
  };

  const getThreatColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-accent';
    if (score >= 40) return 'text-secondary';
    return 'text-success';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-foreground">User Management</h2>
          <p className="text-muted-foreground">Monitor user activity and threat profiles</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Users List */}
          <div className="lg:col-span-1 space-y-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <h3 className="font-semibold text-foreground mb-4">All Users</h3>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {users.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className={cn(
                      "w-full text-left p-4 rounded-lg border transition-all hover:shadow-md",
                      selectedUser?.id === user.id 
                        ? "border-primary bg-primary/5" 
                        : "border-border bg-muted/30"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                        {user.full_name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{user.full_name}</p>
                        <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                        <div className="mt-2 flex items-center gap-2">
                          {user.highest_threat_score! > 0 && (
                            <>
                              <Badge variant="outline" className={getThreatColor(user.highest_threat_score!)}>
                                Score: {user.highest_threat_score}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {user.threat_count} threats
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* User Details */}
          <div className="lg:col-span-2">
            {selectedUser ? (
              <div className="rounded-lg border border-border bg-card p-6 space-y-6">
                <div className="border-b border-border pb-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary text-2xl font-bold">
                      {selectedUser.full_name.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-foreground">{selectedUser.full_name}</h2>
                      <p className="text-muted-foreground">{selectedUser.email}</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-sm">Threat Count</span>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{selectedUser.threat_count}</p>
                  </div>

                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-sm">Avg Threat Score</span>
                    </div>
                    <p className={cn("text-3xl font-bold", getThreatColor(selectedUser.avg_threat_score!))}>
                      {selectedUser.avg_threat_score}
                    </p>
                  </div>

                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-sm">Highest Score</span>
                    </div>
                    <p className={cn("text-3xl font-bold", getThreatColor(selectedUser.highest_threat_score!))}>
                      {selectedUser.highest_threat_score}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">Account Information</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 text-sm">
                        <UserIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">User ID:</span>
                        <span className="text-foreground font-mono text-xs">{selectedUser.id}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Email:</span>
                        <span className="text-foreground">{selectedUser.email}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Joined:</span>
                        <span className="text-foreground">
                          {new Date(selectedUser.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-[600px] items-center justify-center rounded-lg border border-border bg-card">
                <div className="text-center">
                  <UserIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">Select a user to view details</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
