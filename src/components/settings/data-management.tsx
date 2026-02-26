'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Download, Upload, Trash2, HardDrive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast-provider';
import { exportAllData, importAllData, clearAllData, STORAGE_KEYS } from '@/lib/storage';

export function DataManagement() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [dataSize, setDataSize] = useState('0 KB');

  const calculateDataSize = useCallback(() => {
    if (typeof window === 'undefined') return;
    let totalBytes = 0;
    for (const key of Object.values(STORAGE_KEYS)) {
      const item = localStorage.getItem(key);
      if (item) {
        totalBytes += new Blob([item]).size;
      }
    }
    if (totalBytes < 1024) {
      setDataSize(`${totalBytes} B`);
    } else if (totalBytes < 1024 * 1024) {
      setDataSize(`${(totalBytes / 1024).toFixed(1)} KB`);
    } else {
      setDataSize(`${(totalBytes / (1024 * 1024)).toFixed(1)} MB`);
    }
  }, []);

  useEffect(() => {
    calculateDataSize();
  }, [calculateDataSize]);

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flowboard-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      type: 'success',
      title: 'Veriler dışa aktarıldı',
      description: 'Verileriniz JSON dosyası olarak indirildi.',
    });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        try {
          JSON.parse(content); // Validate it's valid JSON
          importAllData(content);
          toast({
            type: 'success',
            title: 'Veriler içe aktarıldı',
            description: 'Verileriniz içe aktarıldı. Yeniden yükleniyor...',
          });
          setTimeout(() => window.location.reload(), 1500);
        } catch {
          toast({
            type: 'error',
            title: 'İçe aktarma başarısız',
            description: 'Dosya geçerli JSON verisi içermiyor.',
          });
        }
      }
    };
    reader.readAsText(file);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    clearAllData();
    setShowResetConfirm(false);
    toast({
      type: 'success',
      title: 'Veriler silindi',
      description: 'Tüm veriler kaldırıldı. Yeniden yükleniyor...',
    });
    setTimeout(() => window.location.reload(), 1500);
  };

  return (
    <div className="space-y-6 max-w-lg">
      {/* Data size */}
      <Card padding="md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700">
            <HardDrive className="h-5 w-5 text-slate-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Kullanılan Depolama
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Yaklaşık {dataSize} yerel depolama kullanılıyor
            </p>
          </div>
        </div>
      </Card>

      {/* Export */}
      <div>
        <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Verileri Dışa Aktar
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">
          Tüm FlowBoard verilerinizi yedek olarak JSON dosyası şeklinde indirin.
        </p>
        <Button
          variant="outline"
          leftIcon={<Download className="h-4 w-4" />}
          onClick={handleExport}
        >
          Tüm Verileri Dışa Aktar
        </Button>
      </div>

      {/* Import */}
      <div>
        <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Verileri İçe Aktar
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">
          Daha önce dışa aktarılmış JSON dosyasından verileri geri yükleyin. Mevcut veriler üzerine yazılacaktır.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
        <Button
          variant="outline"
          leftIcon={<Upload className="h-4 w-4" />}
          onClick={() => fileInputRef.current?.click()}
        >
          Verileri İçe Aktar
        </Button>
      </div>

      {/* Reset */}
      <div>
        <h3 className="text-sm font-medium text-red-500 mb-2">
          Tehlikeli Bölge
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">
          Tüm verilerinizi kalıcı olarak silin. Bu işlem geri alınamaz.
        </p>
        <Button
          variant="danger"
          leftIcon={<Trash2 className="h-4 w-4" />}
          onClick={() => setShowResetConfirm(true)}
        >
          Tüm Verileri Sil
        </Button>
      </div>

      <ConfirmDialog
        open={showResetConfirm}
        title="Tüm Verileri Sil"
        message="Bu işlem tüm projeleri, görevleri, panoları, üyeleri ve ayarları kalıcı olarak silecektir. Bu işlem geri alınamaz."
        confirmLabel="Her Şeyi Sil"
        danger
        onConfirm={handleReset}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
}
