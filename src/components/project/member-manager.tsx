'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useMemberStore } from '@/stores/member-store';
import { useToast } from '@/components/ui/toast-provider';
import type { Role } from '@/types';

const ROLE_OPTIONS = [
  { value: 'owner', label: 'Sahip' },
  { value: 'admin', label: 'Yönetici' },
  { value: 'member', label: 'Üye' },
  { value: 'viewer', label: 'İzleyici' },
];

export function MemberManager() {
  const { members, addMember, updateRole, deleteMember } = useMemberStore();
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<string | null>('member');

  const handleAdd = () => {
    if (!newName.trim() || !newEmail.trim()) return;
    addMember({
      name: newName.trim(),
      email: newEmail.trim(),
      role: (newRole || 'member') as Role,
      avatarColor: '',
    });
    setNewName('');
    setNewEmail('');
    setNewRole('member');
    setShowAddForm(false);
    toast({
      type: 'success',
      title: 'Üye eklendi',
      description: `${newName.trim()} projeye eklendi.`,
    });
  };

  const handleRemove = (id: string, name: string, role: Role) => {
    if (role === 'owner') {
      toast({
        type: 'error',
        title: 'Sahip kaldırılamaz',
        description: 'Proje sahibi kaldırılamaz.',
      });
      return;
    }
    deleteMember(id);
    toast({
      type: 'success',
      title: 'Üye kaldırıldı',
      description: `${name} kaldırıldı.`,
    });
  };

  const handleRoleChange = (id: string, role: string | null) => {
    if (role) {
      updateRole(id, role as Role);
    }
  };

  return (
    <div className="space-y-4">
      {/* Members table */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50">
              <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Üye
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                E-posta
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Rol
              </th>
              <th className="px-4 py-2 w-12" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar
                      name={member.name}
                      color={member.avatarColor}
                      size="sm"
                    />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {member.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                  {member.email}
                </td>
                <td className="px-4 py-3 w-36">
                  <Select
                    options={ROLE_OPTIONS}
                    value={member.role}
                    onChange={(val) => handleRoleChange(member.id, val)}
                    disabled={member.role === 'owner'}
                  />
                </td>
                <td className="px-4 py-3">
                  {member.role !== 'owner' && (
                    <button
                      onClick={() => handleRemove(member.id, member.name, member.role)}
                      className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add member form */}
      {showAddForm ? (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              placeholder="Ad"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <Input
              placeholder="E-posta"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <Select
              options={ROLE_OPTIONS.filter((r) => r.value !== 'owner')}
              value={newRole}
              onChange={setNewRole}
              placeholder="Rol"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleAdd} disabled={!newName.trim() || !newEmail.trim()}>
              Üye Ekle
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowAddForm(false)}>
              İptal
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setShowAddForm(true)}
        >
          Üye Ekle
        </Button>
      )}
    </div>
  );
}
