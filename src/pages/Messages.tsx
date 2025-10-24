import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Send, Mail, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  subject: string;
  body: string;
  sender_id: string;
  recipient_id: string;
  is_read: boolean;
  created_at: string;
  sender?: { full_name: string; email: string };
  recipient?: { full_name: string; email: string };
}

interface Profile {
  id: string;
  full_name: string;
  email: string;
}

export default function Messages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [recipientId, setRecipientId] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchMessages();
      fetchUsers();
      subscribeToMessages();
    }
  }, [user]);

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(full_name, email),
        recipient:profiles!messages_recipient_id_fkey(full_name, email)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      setMessages(data || []);
    }
  };

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .neq('id', user?.id);

    if (!error) {
      setUsers(data || []);
    }
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel('messages')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'messages'
      }, () => {
        fetchMessages();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const sendMessage = async () => {
    if (!recipientId || !subject || !body) {
      toast({ title: 'Error', description: 'Please fill all fields', variant: 'destructive' });
      return;
    }

    const { data, error } = await supabase.from('messages').insert({
      sender_id: user!.id,
      recipient_id: recipientId,
      subject,
      body
    }).select().single();

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Message sent successfully' });
      
      // Trigger AI threat analysis
      try {
        await supabase.functions.invoke('analyze-threat', {
          body: { messageId: data.id }
        });
      } catch (err) {
        console.error('Error analyzing threat:', err);
      }
      
      setDialogOpen(false);
      setRecipientId('');
      setSubject('');
      setBody('');
    }
  };

  const markAsRead = async (messageId: string) => {
    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('id', messageId)
      .eq('recipient_id', user!.id);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Messages</h2>
            <p className="text-muted-foreground">Send and receive secure communications</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Send className="mr-2 h-4 w-4" />
                Compose Message
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Compose New Message</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="recipient">Recipient</Label>
                  <select
                    id="recipient"
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                    value={recipientId}
                    onChange={(e) => setRecipientId(e.target.value)}
                  >
                    <option value="">Select recipient...</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter subject..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="body">Message</Label>
                  <Textarea
                    id="body"
                    rows={8}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Type your message..."
                  />
                </div>
                <Button onClick={sendMessage} className="w-full">
                  Send Message
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Message List */}
          <div className="lg:col-span-1 space-y-2">
            <div className="rounded-lg border border-border bg-card p-4">
              <h3 className="font-semibold text-foreground mb-4">Inbox</h3>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {messages.map((msg) => (
                  <button
                    key={msg.id}
                    onClick={() => {
                      setSelectedMessage(msg);
                      if (msg.recipient_id === user?.id && !msg.is_read) {
                        markAsRead(msg.id);
                      }
                    }}
                    className={cn(
                      "w-full text-left p-3 rounded-lg border transition-all hover:border-primary/50",
                      selectedMessage?.id === msg.id ? "border-primary bg-primary/5" : "border-border bg-muted/30",
                      !msg.is_read && msg.recipient_id === user?.id && "font-semibold"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Mail className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <span className="truncate text-sm">
                          {msg.sender_id === user?.id ? `To: ${msg.recipient?.full_name}` : `From: ${msg.sender?.full_name}`}
                        </span>
                      </div>
                      {!msg.is_read && msg.recipient_id === user?.id && (
                        <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm font-medium text-foreground truncate mt-1">{msg.subject}</p>
                    <p className="text-xs text-muted-foreground truncate mt-1">{msg.body}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Message Details */}
          <div className="lg:col-span-2">
            {selectedMessage ? (
              <div className="rounded-lg border border-border bg-card p-6">
                <div className="space-y-6">
                  <div className="border-b border-border pb-4">
                    <h2 className="text-2xl font-bold text-foreground">{selectedMessage.subject}</h2>
                    <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>From: {selectedMessage.sender?.full_name} ({selectedMessage.sender?.email})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>To: {selectedMessage.recipient?.full_name} ({selectedMessage.recipient?.email})</span>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(selectedMessage.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="prose max-w-none">
                    <p className="text-foreground whitespace-pre-wrap">{selectedMessage.body}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-[600px] items-center justify-center rounded-lg border border-border bg-card">
                <div className="text-center">
                  <Mail className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">Select a message to view</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
