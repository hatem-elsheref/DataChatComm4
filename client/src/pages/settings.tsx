import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  User,
  Palette,
  Globe,
  Bell,
  Sun,
  Moon,
  Monitor,
  Save,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const profileFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

export default function SettingsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { currentUser, theme, setTheme, language, setLanguage, preferences, setPreferences } = useAppStore();

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: currentUser.name,
      email: currentUser.email,
    },
  });

  const handleProfileSave = (data: ProfileFormData) => {
    toast({
      title: t('common.success'),
      description: 'Profile updated successfully',
    });
  };

  const handleNotificationChange = (key: keyof typeof preferences.notifications, value: boolean) => {
    setPreferences({
      notifications: {
        ...preferences.notifications,
        [key]: value,
      },
    });
    toast({
      title: t('common.success'),
      description: 'Notification settings updated',
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('settings.title')}</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account and preferences
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="profile" data-testid="tab-profile">
            <User className="h-4 w-4 mr-2 hidden sm:inline" />
            {t('settings.profile')}
          </TabsTrigger>
          <TabsTrigger value="appearance" data-testid="tab-appearance">
            <Palette className="h-4 w-4 mr-2 hidden sm:inline" />
            {t('settings.appearance')}
          </TabsTrigger>
          <TabsTrigger value="language" data-testid="tab-language">
            <Globe className="h-4 w-4 mr-2 hidden sm:inline" />
            {t('settings.language')}
          </TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            <Bell className="h-4 w-4 mr-2 hidden sm:inline" />
            {t('settings.notifications')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('settings.profile')}</CardTitle>
                <CardDescription>
                  Update your personal information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6 mb-6">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={currentUser.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xl">
                      {currentUser.name.split(' ').map((n) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{currentUser.name}</h3>
                    <p className="text-sm text-muted-foreground">{currentUser.email}</p>
                    <Button variant="outline" size="sm" className="mt-2">
                      Change Avatar
                    </Button>
                  </div>
                </div>

                <Separator className="my-6" />

                <Form {...profileForm}>
                  <form onSubmit={profileForm.handleSubmit(handleProfileSave)} className="space-y-4">
                    <FormField
                      control={profileForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-profile-name" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" {...field} data-testid="input-profile-email" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Button type="submit" data-testid="button-save-profile">
                      <Save className="h-4 w-4 mr-2" />
                      {t('settings.save')}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="appearance">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('settings.theme')}</CardTitle>
                <CardDescription>
                  Choose your preferred color scheme
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={theme}
                  onValueChange={(value) => setTheme(value as 'light' | 'dark' | 'system')}
                  className="grid grid-cols-3 gap-4"
                >
                  <div>
                    <RadioGroupItem value="light" id="light" className="peer sr-only" />
                    <Label
                      htmlFor="light"
                      className={cn(
                        'flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover-elevate cursor-pointer',
                        theme === 'light' && 'border-primary'
                      )}
                      data-testid="theme-light"
                    >
                      <Sun className="h-6 w-6 mb-3" />
                      {t('settings.light')}
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                    <Label
                      htmlFor="dark"
                      className={cn(
                        'flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover-elevate cursor-pointer',
                        theme === 'dark' && 'border-primary'
                      )}
                      data-testid="theme-dark"
                    >
                      <Moon className="h-6 w-6 mb-3" />
                      {t('settings.dark')}
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="system" id="system" className="peer sr-only" />
                    <Label
                      htmlFor="system"
                      className={cn(
                        'flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover-elevate cursor-pointer',
                        theme === 'system' && 'border-primary'
                      )}
                      data-testid="theme-system"
                    >
                      <Monitor className="h-6 w-6 mb-3" />
                      {t('settings.system')}
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="language">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('settings.language')}</CardTitle>
                <CardDescription>
                  Select your preferred language
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={language}
                  onValueChange={(value) => setLanguage(value as 'en' | 'ar')}
                  className="grid grid-cols-2 gap-4"
                >
                  <div>
                    <RadioGroupItem value="en" id="en" className="peer sr-only" />
                    <Label
                      htmlFor="en"
                      className={cn(
                        'flex items-center gap-3 rounded-md border-2 border-muted bg-popover p-4 hover-elevate cursor-pointer',
                        language === 'en' && 'border-primary'
                      )}
                      data-testid="language-en"
                    >
                      <span className="text-2xl">🇺🇸</span>
                      <div>
                        <p className="font-medium">{t('settings.english')}</p>
                        <p className="text-sm text-muted-foreground">English (US)</p>
                      </div>
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="ar" id="ar" className="peer sr-only" />
                    <Label
                      htmlFor="ar"
                      className={cn(
                        'flex items-center gap-3 rounded-md border-2 border-muted bg-popover p-4 hover-elevate cursor-pointer',
                        language === 'ar' && 'border-primary'
                      )}
                      data-testid="language-ar"
                    >
                      <span className="text-2xl">🇸🇦</span>
                      <div>
                        <p className="font-medium">{t('settings.arabic')}</p>
                        <p className="text-sm text-muted-foreground">العربية</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="notifications">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('settings.notifications')}</CardTitle>
                <CardDescription>
                  Configure how you want to be notified
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{t('settings.emailNotifications')}</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    checked={preferences.notifications.email}
                    onCheckedChange={(checked) => handleNotificationChange('email', checked)}
                    data-testid="switch-email-notifications"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{t('settings.pushNotifications')}</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive push notifications in your browser
                    </p>
                  </div>
                  <Switch
                    checked={preferences.notifications.push}
                    onCheckedChange={(checked) => handleNotificationChange('push', checked)}
                    data-testid="switch-push-notifications"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{t('settings.commentNotifications')}</Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified when someone comments
                    </p>
                  </div>
                  <Switch
                    checked={preferences.notifications.comments}
                    onCheckedChange={(checked) => handleNotificationChange('comments', checked)}
                    data-testid="switch-comment-notifications"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{t('settings.reportNotifications')}</Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified when reports are generated
                    </p>
                  </div>
                  <Switch
                    checked={preferences.notifications.reports}
                    onCheckedChange={(checked) => handleNotificationChange('reports', checked)}
                    data-testid="switch-report-notifications"
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
