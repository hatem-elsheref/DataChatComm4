import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Plus,
  MoreHorizontal,
  UserPlus,
  MessageSquare,
  Clock,
  Shield,
  Users,
  FileUp,
  FileBarChart,
  Share2,
  Send,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useActivityStore, useAppStore } from '@/lib/store';

const mockTeamMembers = [
  { id: '1', name: 'Alex Johnson', email: 'alex@company.com', role: 'admin', avatar: null },
  { id: '2', name: 'Sarah Chen', email: 'sarah@company.com', role: 'analyst', avatar: null },
  { id: '3', name: 'Mike Davis', email: 'mike@company.com', role: 'analyst', avatar: null },
  { id: '4', name: 'Emily Wong', email: 'emily@company.com', role: 'viewer', avatar: null },
];

const mockComments = [
  { id: '1', author: 'Sarah Chen', content: 'The Q4 sales data looks great! Can we add a trend analysis?', timestamp: '2 hours ago' },
  { id: '2', author: 'Mike Davis', content: 'I noticed some outliers in the customer dataset that might need attention.', timestamp: '4 hours ago' },
  { id: '3', author: 'Alex Johnson', content: 'Great work on the monthly report! The visualizations are very clear.', timestamp: 'Yesterday' },
];

export default function TeamPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { activities, setActivities } = useActivityStore();
  const { currentUser } = useAppStore();
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [newComment, setNewComment] = useState('');

  const { isLoading } = useQuery({
    queryKey: ['/api/activities'],
    queryFn: async () => {
      const response = await fetch('/api/activities');
      if (!response.ok) throw new Error('Failed to fetch activities');
      const data = await response.json();
      setActivities(data);
      return data;
    },
  });

  const recentActivities = activities.length > 0 ? activities : [
    { id: '1', type: 'upload', description: 'Uploaded sales_data.csv', userName: 'Alex Johnson', timestamp: '2 hours ago' },
    { id: '2', type: 'comment', description: 'Commented on Q4 Report', userName: 'Sarah Chen', timestamp: '4 hours ago' },
    { id: '3', type: 'report', description: 'Generated Monthly Analytics', userName: 'Mike Davis', timestamp: 'Yesterday' },
    { id: '4', type: 'share', description: 'Shared Customer Insights with Client', userName: 'Alex Johnson', timestamp: 'Yesterday' },
    { id: '5', type: 'upload', description: 'Uploaded inventory_2024.xlsx', userName: 'Emily Wong', timestamp: '2 days ago' },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'upload': return FileUp;
      case 'comment': return MessageSquare;
      case 'report': return FileBarChart;
      case 'share': return Share2;
      default: return Clock;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20">{t('team.admin')}</Badge>;
      case 'analyst':
        return <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20">{t('team.analyst')}</Badge>;
      case 'viewer':
        return <Badge variant="secondary">{t('team.viewer')}</Badge>;
      default:
        return <Badge variant="secondary">{role}</Badge>;
    }
  };

  const handleInvite = () => {
    if (!inviteEmail) return;
    toast({
      title: 'Invitation sent',
      description: `Invitation sent to ${inviteEmail}`,
    });
    setInviteEmail('');
    setInviteDialogOpen(false);
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    toast({
      title: 'Comment added',
      description: 'Your comment has been posted',
    });
    setNewComment('');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('team.title')}</h1>
          <p className="text-muted-foreground mt-1">
            Collaborate with your team and track activity
          </p>
        </div>
        <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-invite-member">
              <UserPlus className="h-4 w-4 mr-2" />
              {t('team.invite')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('team.invite')}</DialogTitle>
              <DialogDescription>
                Send an invitation to join your team
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Email Address</label>
                <Input
                  type="email"
                  placeholder="colleague@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="mt-1"
                  data-testid="input-invite-email"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={handleInvite} data-testid="button-send-invite">
                Send Invitation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="members" className="space-y-4">
        <TabsList>
          <TabsTrigger value="members" data-testid="tab-members">
            <Users className="h-4 w-4 mr-2" />
            {t('team.members')}
          </TabsTrigger>
          <TabsTrigger value="activity" data-testid="tab-activity">
            <Clock className="h-4 w-4 mr-2" />
            {t('team.activity')}
          </TabsTrigger>
          <TabsTrigger value="comments" data-testid="tab-comments">
            <MessageSquare className="h-4 w-4 mr-2" />
            {t('team.comments')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('team.members')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTeamMembers.map((member, index) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-lg hover-elevate"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={member.avatar || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {member.name.split(' ').map((n) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getRoleBadge(member.role)}
                      {member.role === 'admin' && (
                        <Shield className="h-4 w-4 text-purple-500" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('team.activity')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => {
                    const Icon = getActivityIcon(activity.type);
                    return (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-start gap-3"
                      >
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">
                            <span className="font-medium">{activity.userName}</span>
                            {' '}
                            <span className="text-muted-foreground">{activity.description}</span>
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {activity.timestamp}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comments">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('team.comments')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {currentUser.name.split(' ').map((n) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 flex gap-2">
                    <Textarea
                      placeholder={t('team.addComment')}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="min-h-[80px] resize-none"
                      data-testid="input-comment"
                    />
                    <Button
                      size="icon"
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      data-testid="button-send-comment"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <Separator />

                <ScrollArea className="h-[300px]">
                  <div className="space-y-4">
                    {mockComments.map((comment, index) => (
                      <motion.div
                        key={comment.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex gap-3"
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-muted text-xs">
                            {comment.author.split(' ').map((n) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{comment.author}</span>
                            <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{comment.content}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
