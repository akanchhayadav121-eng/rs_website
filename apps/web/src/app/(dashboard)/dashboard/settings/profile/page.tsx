'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateProfileSchema, changePasswordSchema, type UpdateProfileDto, type ChangePasswordDto } from '@rs-digital/shared';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton } from '@rs-digital/ui';
import { api, ApiError } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';

export default function ProfileSettingsPage() {
  const { user, fetchUser } = useAuthStore();
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const profileForm = useForm<UpdateProfileDto>({
    resolver: zodResolver(updateProfileSchema),
    values: user ? { firstName: user.firstName, lastName: user.lastName } : undefined,
  });

  const passwordForm = useForm<ChangePasswordDto>({
    resolver: zodResolver(changePasswordSchema),
  });

  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const onProfileSave = async (data: UpdateProfileDto) => {
    setProfileMsg('');
    await api.users.updateProfile(data);
    await fetchUser();
    setProfileMsg('Profile updated successfully');
  };

  const onPasswordSave = async (data: ChangePasswordDto) => {
    setPasswordError('');
    setPasswordMsg('');
    try {
      await api.auth.changePassword(data.currentPassword, data.newPassword);
      passwordForm.reset();
      setPasswordMsg('Password changed successfully');
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : 'Password change failed');
    }
  };

  if (!user) return <PageContainer><Skeleton className="h-64 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Profile Settings" description="Manage your account details and password" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-4 p-6">
            <h3 className="font-semibold">Personal Info</h3>
            {profileMsg && <p className="text-sm text-green-600">{profileMsg}</p>}
            <form onSubmit={profileForm.handleSubmit(onProfileSave)} className="space-y-4">
              <div><Label>Email</Label><Input value={user.email} disabled /></div>
              <div>
                <Label>First Name</Label>
                <Input {...profileForm.register('firstName')} />
                {profileForm.formState.errors.firstName && (
                  <p className="text-xs text-destructive">{profileForm.formState.errors.firstName.message}</p>
                )}
              </div>
              <div>
                <Label>Last Name</Label>
                <Input {...profileForm.register('lastName')} />
                {profileForm.formState.errors.lastName && (
                  <p className="text-xs text-destructive">{profileForm.formState.errors.lastName.message}</p>
                )}
              </div>
              <Button type="submit" disabled={profileForm.formState.isSubmitting}>Save Profile</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 p-6">
            <h3 className="font-semibold">Change Password</h3>
            {passwordMsg && <p className="text-sm text-green-600">{passwordMsg}</p>}
            {passwordError && <p className="text-sm text-destructive">{passwordError}</p>}
            <form onSubmit={passwordForm.handleSubmit(onPasswordSave)} className="space-y-4">
              <div>
                <Label>Current Password</Label>
                <Input type="password" {...passwordForm.register('currentPassword')} />
              </div>
              <div>
                <Label>New Password</Label>
                <Input type="password" {...passwordForm.register('newPassword')} />
                {passwordForm.formState.errors.newPassword && (
                  <p className="text-xs text-destructive">{passwordForm.formState.errors.newPassword.message}</p>
                )}
              </div>
              <Button type="submit" disabled={passwordForm.formState.isSubmitting}>Change Password</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
