import DashboardLayout from '@/components/Layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';
import { Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  const { signOut } = useAuth();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Settings</h2>
          <p className="text-muted-foreground">Configure system preferences and security settings</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              AI Threat Detection
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-analyze messages</Label>
                  <p className="text-sm text-muted-foreground">Automatically analyze all messages for threats</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Real-time alerts</Label>
                  <p className="text-sm text-muted-foreground">Send immediate notifications for high threats</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="space-y-2">
                <Label>Threat Score Threshold</Label>
                <Input type="number" defaultValue="70" min="0" max="100" />
                <p className="text-xs text-muted-foreground">Minimum score to trigger alert</p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Account Actions</h3>
            <div className="space-y-4">
              <Button onClick={signOut} variant="destructive" className="w-full">
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
