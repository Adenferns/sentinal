import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Threat {
  id: string;
  threat_score: number;
  threat_level: string;
  analysis_summary: string;
  patterns_detected: string[];
  sentiment: string;
  status: string;
  created_at: string;
  message_id: string;
  user_id: string;
  user?: { full_name: string; email: string };
  message?: { subject: string; body: string };
}

export default function Threats() {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [selectedThreat, setSelectedThreat] = useState<Threat | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchThreats();
    subscribeToThreats();
  }, []);

  const fetchThreats = async () => {
    const { data, error } = await supabase
      .from('threats')
      .select(`
        *,
        user:profiles!threats_user_id_fkey(full_name, email),
        message:messages!threats_message_id_fkey(subject, body)
      `)
      .order('threat_score', { ascending: false });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      setThreats(data || []);
    }
  };

  const subscribeToThreats = () => {
    const channel = supabase
      .channel('threats')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'threats'
      }, () => {
        fetchThreats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const updateThreatStatus = async (threatId: string, status: string) => {
    const { error } = await supabase
      .from('threats')
      .update({ status, reviewed_at: new Date().toISOString() })
      .eq('id', threatId);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: `Threat ${status}` });
      fetchThreats();
    }
  };

  const getThreatColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-destructive border-destructive';
      case 'high': return 'text-accent border-accent';
      case 'medium': return 'text-secondary border-secondary';
      case 'low': return 'text-success border-success';
      default: return 'text-muted border-border';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Threat Management</h2>
          <p className="text-muted-foreground">Review and manage detected security threats</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Threats List */}
          <div className="lg:col-span-1 space-y-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <h3 className="font-semibold text-foreground mb-4">Active Threats</h3>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {threats.filter(t => t.status === 'active').map((threat) => (
                  <button
                    key={threat.id}
                    onClick={() => setSelectedThreat(threat)}
                    className={cn(
                      "w-full text-left p-4 rounded-lg border-2 transition-all hover:shadow-md",
                      selectedThreat?.id === threat.id ? "border-primary bg-primary/5" : "border-border",
                      getThreatColor(threat.threat_level)
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{threat.user?.full_name}</p>
                        <p className="text-sm text-muted-foreground truncate">{threat.user?.email}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <Badge variant="outline" className={getThreatColor(threat.threat_level)}>
                            {threat.threat_level.toUpperCase()}
                          </Badge>
                          <span className="text-2xl font-bold">{threat.threat_score}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Threat Details */}
          <div className="lg:col-span-2">
            {selectedThreat ? (
              <div className="rounded-lg border border-border bg-card p-6 space-y-6">
                <div className="border-b border-border pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-foreground">Threat Analysis</h2>
                      <p className="text-muted-foreground mt-1">
                        Detected: {new Date(selectedThreat.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-4xl font-bold text-foreground">{selectedThreat.threat_score}</div>
                      <Badge variant="outline" className={cn("mt-2", getThreatColor(selectedThreat.threat_level))}>
                        {selectedThreat.threat_level.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">User Information</h3>
                    <p className="text-sm text-muted-foreground">
                      <strong>Name:</strong> {selectedThreat.user?.full_name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <strong>Email:</strong> {selectedThreat.user?.email}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Message Content</h3>
                    <div className="rounded-lg bg-muted p-4 space-y-2">
                      <p className="text-sm font-medium">{selectedThreat.message?.subject}</p>
                      <p className="text-sm text-muted-foreground">{selectedThreat.message?.body}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Analysis Summary</h3>
                    <p className="text-sm text-muted-foreground">{selectedThreat.analysis_summary}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Detected Patterns</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedThreat.patterns_detected?.map((pattern, idx) => (
                        <Badge key={idx} variant="secondary">
                          {pattern}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Sentiment</h3>
                    <Badge>{selectedThreat.sentiment}</Badge>
                  </div>

                  {selectedThreat.status === 'active' && (
                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={() => updateThreatStatus(selectedThreat.id, 'dismissed')}
                        variant="outline"
                        className="flex-1"
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Dismiss
                      </Button>
                      <Button
                        onClick={() => updateThreatStatus(selectedThreat.id, 'escalated')}
                        className="flex-1"
                      >
                        <TrendingUp className="mr-2 h-4 w-4" />
                        Escalate
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex h-[600px] items-center justify-center rounded-lg border border-border bg-card">
                <div className="text-center">
                  <AlertTriangle className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">Select a threat to view details</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
