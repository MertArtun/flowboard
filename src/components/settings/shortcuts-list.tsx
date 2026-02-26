'use client';

import { Kbd } from '@/components/ui/kbd';
import { KEYBOARD_SHORTCUTS } from '@/lib/constants';

export function ShortcutsList() {
  return (
    <div className="max-w-lg">
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
        FlowBoard'da daha hızlı gezinmek için bu klavye kısayollarını kullanın.
      </p>
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50">
              <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Kısayol
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Açıklama
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {KEYBOARD_SHORTCUTS.map((shortcut) => (
              <tr
                key={`${shortcut.modifiers.join('-')}-${shortcut.key}`}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/30"
              >
                <td className="px-4 py-2.5">
                  <Kbd keys={[...shortcut.modifiers, shortcut.key]} />
                </td>
                <td className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {shortcut.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
