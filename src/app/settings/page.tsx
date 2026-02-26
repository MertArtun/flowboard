'use client';

import { useState } from 'react';
import { User, Palette, Bell, Database, Keyboard } from 'lucide-react';
import { PageWrapper } from '@/components/layout/page-wrapper';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { Tabs, TabPanel } from '@/components/ui/tabs';
import { ProfileSettings } from '@/components/settings/profile-settings';
import { AppearanceSettings } from '@/components/settings/appearance-settings';
import { NotificationSettings } from '@/components/settings/notification-settings';
import { DataManagement } from '@/components/settings/data-management';
import { ShortcutsList } from '@/components/settings/shortcuts-list';

const SETTINGS_TABS = [
  { id: 'profile', label: 'Profil', icon: <User className="h-4 w-4" /> },
  { id: 'appearance', label: 'Görünüm', icon: <Palette className="h-4 w-4" /> },
  { id: 'notifications', label: 'Bildirimler', icon: <Bell className="h-4 w-4" /> },
  { id: 'data', label: 'Veri Yönetimi', icon: <Database className="h-4 w-4" /> },
  { id: 'shortcuts', label: 'Kısayollar', icon: <Keyboard className="h-4 w-4" /> },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <PageWrapper>
      <div className="p-6 lg:p-8 max-w-4xl mx-auto">
        <Breadcrumb
          items={[
            { label: 'FlowBoard', href: '/' },
            { label: 'Ayarlar' },
          ]}
          className="mb-4"
        />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">
          Ayarlar
        </h1>
        <Tabs
          tabs={SETTINGS_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
        >
          <TabPanel tabId="profile" activeTab={activeTab}>
            <ProfileSettings />
          </TabPanel>
          <TabPanel tabId="appearance" activeTab={activeTab}>
            <AppearanceSettings />
          </TabPanel>
          <TabPanel tabId="notifications" activeTab={activeTab}>
            <NotificationSettings />
          </TabPanel>
          <TabPanel tabId="data" activeTab={activeTab}>
            <DataManagement />
          </TabPanel>
          <TabPanel tabId="shortcuts" activeTab={activeTab}>
            <ShortcutsList />
          </TabPanel>
        </Tabs>
      </div>
    </PageWrapper>
  );
}
