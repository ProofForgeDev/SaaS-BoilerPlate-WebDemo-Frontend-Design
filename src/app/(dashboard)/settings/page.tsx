import { notFound } from "next/navigation";
import {
  User,
  Shield,
  KeyRound,
  Bell,
  Trash2,
  Sparkles,
  Palette,
  Monitor,
} from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCurrentUserWithSubscription } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { ProfileForm } from "@/components/settings/profile-form";
import { PasswordForm } from "@/components/settings/password-form";
import { RevokeSessionsButton } from "@/components/settings/revoke-sessions-button";
import { ApiKeysManager, type ApiKeyRow } from "@/components/settings/api-keys-manager";
import { NotificationsForm } from "@/components/settings/notifications-form";
import { AppearanceForm } from "@/components/settings/appearance-form";
import { ProfileCompletionMeter } from "@/components/settings/profile-completion-meter";
import { SessionsManager } from "@/components/settings/sessions-manager";
import { DeleteAccountDialog } from "@/components/settings/delete-account-dialog";

export const dynamic = "force-dynamic";

function formatLastChanged(updatedAt: Date) {
  // updatedAt is touched whenever passwordHash changes (we update user row).
  const diff = Date.now() - updatedAt.getTime();
  const day = Math.floor(diff / 86_400_000);
  if (day < 1) return "today";
  if (day === 1) return "yesterday";
  if (day < 30) return `${day} days ago`;
  if (day < 365) return `${Math.floor(day / 30)} months ago`;
  return `${Math.floor(day / 365)} years ago`;
}

export default async function SettingsPage() {
  const user = await getCurrentUserWithSubscription();
  if (!user) notFound();

  const plan = user.subscription?.plan ?? "free";

  const [apiKeys, projectCount, teamMemberCount, webhookCount] = await Promise.all([
    db.apiKey.findMany({
      where: { userId: user.id, revokedAt: null },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        keyPrefix: true,
        lastUsedAt: true,
        createdAt: true,
      },
    }),
    db.project.count({ where: { userId: user.id } }),
    db.teamMember.count({ where: { user: { id: user.id }, role: { not: "owner" } } }),
    db.webhook.count({ where: { userId: user.id } }),
  ]);

  const profileChecklist = [
    { id: "name", label: "Set your name", done: !!user.name && user.name !== "Demo Founder" },
    { id: "email", label: "Email verified", done: !!user.emailVerified },
    { id: "project", label: "Create a project", done: projectCount > 0 },
    { id: "apikey", label: "Generate an API key", done: apiKeys.length > 0 },
    { id: "team", label: "Invite a team member", done: teamMemberCount > 0 },
    { id: "webhook", label: "Configure a webhook", done: webhookCount > 0 },
    { id: "billing", label: "Set up billing", done: plan !== "free" },
  ];

  const initialKeys: ApiKeyRow[] = apiKeys.map((k) => ({
    id: k.id,
    name: k.name,
    keyPrefix: k.keyPrefix,
    lastUsedAt: k.lastUsedAt ? k.lastUsedAt.toISOString() : null,
    createdAt: k.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight sm:text-2xl">
            Settings
          </h1>
          <p className="text-sm text-foreground/55">
            Manage your account, security, and integrations.
          </p>
        </div>
        <Badge className="bg-brand-gradient-soft text-foreground">
          <Sparkles className="mr-1 h-3 w-3" />
          {plan.toUpperCase()} plan
        </Badge>
      </div>

      <Tabs defaultValue="profile" className="gap-5">
        <TabsList className="scrollbar-thin h-auto w-full overflow-x-auto rounded-xl bg-muted/40 p-1 sm:w-fit">
          <TabsTrigger value="profile" className="gap-1.5">
            <User className="h-3.5 w-3.5" /> Profile
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5">
            <Shield className="h-3.5 w-3.5" /> Security
          </TabsTrigger>
          <TabsTrigger value="sessions" className="gap-1.5">
            <Monitor className="h-3.5 w-3.5" /> Sessions
          </TabsTrigger>
          <TabsTrigger value="api-keys" className="gap-1.5">
            <KeyRound className="h-3.5 w-3.5" /> API Keys
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5">
            <Bell className="h-3.5 w-3.5" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-1.5">
            <Palette className="h-3.5 w-3.5" /> Appearance
          </TabsTrigger>
          <TabsTrigger value="danger" className="gap-1.5 text-destructive">
            <Trash2 className="h-3.5 w-3.5" /> Danger Zone
          </TabsTrigger>
        </TabsList>

        {/* Profile */}
        <TabsContent value="profile" className="mt-0">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="bg-card/40 backdrop-blur border-border/60 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Profile</CardTitle>
                <CardDescription>
                  Update how your name appears across Nebula.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProfileForm user={user} />
              </CardContent>
            </Card>
            <div className="lg:col-span-1">
              <ProfileCompletionMeter items={profileChecklist} />
            </div>
          </div>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="mt-0 space-y-4">
          <Card className="bg-card/40 backdrop-blur border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Password</CardTitle>
              <CardDescription>
                Use a strong, unique password. We recommend a password manager.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PasswordForm
                lastChanged={formatLastChanged(user.updatedAt)}
              />
            </CardContent>
          </Card>

          <Card className="bg-card/40 backdrop-blur border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Active sessions</CardTitle>
              <CardDescription>
                Sign out of every device signed into your account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-foreground/60">
                  This will revoke all active sessions, including this one. You
                  will be signed out and prompted to sign back in.
                </p>
                <RevokeSessionsButton />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sessions */}
        <TabsContent value="sessions" className="mt-0">
          <Card className="bg-card/40 backdrop-blur border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Monitor className="h-4 w-4 text-foreground/60" />
                Active sessions
              </CardTitle>
              <CardDescription>
                Devices currently signed into your account. Revoke any you don&apos;t recognize.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SessionsManager />
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys */}
        <TabsContent value="api-keys" className="mt-0">
          <Card className="bg-card/40 backdrop-blur border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <KeyRound className="h-4 w-4 text-foreground/60" />
                API Keys
              </CardTitle>
              <CardDescription>
                Programmatic access to the Nebula REST API.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ApiKeysManager initialKeys={initialKeys} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="mt-0">
          <Card className="bg-card/40 backdrop-blur border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bell className="h-4 w-4 text-foreground/60" />
                Notifications
              </CardTitle>
              <CardDescription>
                Choose what we email you about. You can change these anytime.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <NotificationsForm />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance */}
        <TabsContent value="appearance" className="mt-0">
          <Card className="bg-card/40 backdrop-blur border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Palette className="h-4 w-4 text-foreground/60" />
                Appearance
              </CardTitle>
              <CardDescription>
                Customize how Nebula looks. Changes are saved to your browser.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AppearanceForm />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Danger zone */}
        <TabsContent value="danger" className="mt-0">
          <Card className="border-destructive/30 bg-destructive/5 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-destructive">
                <Trash2 className="h-4 w-4" />
                Delete account
              </CardTitle>
              <CardDescription className="text-foreground/70">
                Permanently remove your account and all associated data. This
                cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <ul className="space-y-1.5 text-sm text-foreground/70">
                  <li className="flex items-start gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive/70" />
                    Your profile, name, and avatar will be deleted.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive/70" />
                    All API keys and active sessions will be revoked.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive/70" />
                    Your subscription will be canceled immediately.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive/70" />
                    You will be removed from any teams you belong to.
                  </li>
                </ul>
                <div className="flex justify-end border-t border-destructive/30 pt-4">
                  <DeleteAccountDialog email={user.email} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
