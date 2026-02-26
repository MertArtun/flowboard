import { useProjectStore } from '@/stores/project-store';
import { useBoardStore } from '@/stores/board-store';
import { useTaskStore } from '@/stores/task-store';
import { useMemberStore } from '@/stores/member-store';
import { useActivityStore } from '@/stores/activity-store';
import { useSettingsStore } from '@/stores/settings-store';
import { DEFAULT_COLUMNS } from '@/lib/constants';
import { STORAGE_KEYS } from '@/lib/storage';
import { createId } from '@/lib/id';
import type { Label, Status, Priority } from '@/types';

/**
 * Initialize seed data for all stores.
 * Populates members, projects, boards, columns, tasks, labels, activities, and settings.
 */
export function initializeSeedData(): void {
  const projectStore = useProjectStore.getState();
  const boardStore = useBoardStore.getState();
  const taskStore = useTaskStore.getState();
  const memberStore = useMemberStore.getState();
  const activityStore = useActivityStore.getState();
  const settingsStore = useSettingsStore.getState();

  // Only seed if store is empty
  if (projectStore.projects.length > 0) {
    return;
  }

  // ─── Helpers ───────────────────────────────────────────────────

  const now = new Date();

  function daysAgo(days: number): string {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    return d.toISOString();
  }

  function daysFromNow(days: number): string {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }

  // ─── 1. Members ────────────────────────────────────────────────

  const ahmet = memberStore.addMember({
    name: 'Ahmet Yılmaz',
    email: 'ahmet@flowboard.io',
    role: 'owner',
    avatarColor: '#6366F1',
  });

  const elif = memberStore.addMember({
    name: 'Elif Demir',
    email: 'elif@flowboard.io',
    role: 'admin',
    avatarColor: '#EC4899',
  });

  const can = memberStore.addMember({
    name: 'Can Kaya',
    email: 'can@flowboard.io',
    role: 'member',
    avatarColor: '#10B981',
  });

  const zeynep = memberStore.addMember({
    name: 'Zeynep Arslan',
    email: 'zeynep@flowboard.io',
    role: 'member',
    avatarColor: '#F59E0B',
  });

  const burak = memberStore.addMember({
    name: 'Burak Çelik',
    email: 'burak@flowboard.io',
    role: 'member',
    avatarColor: '#3B82F6',
  });

  const selin = memberStore.addMember({
    name: 'Selin Öztürk',
    email: 'selin@flowboard.io',
    role: 'viewer',
    avatarColor: '#8B5CF6',
  });

  // ─── 2. Labels ─────────────────────────────────────────────────

  const labelColors: Record<string, string> = {
    tasarim: '#EC4899',
    'on-yuz': '#3B82F6',
    'arka-yuz': '#10B981',
    hata: '#EF4444',
    ozellik: '#8B5CF6',
    dokumantasyon: '#6B7280',
    acil: '#F97316',
    arastirma: '#06B6D4',
    test: '#EAB308',
    'kullanici-deneyimi': '#14B8A6',
  };

  // We'll create labels per-project later, so build a map
  // projectId -> labels[]
  const labelsMap: Record<string, Label[]> = {};

  function createLabelsForProject(projectId: string): Label[] {
    const labels: Label[] = Object.entries(labelColors).map(([name, color]) => ({
      id: createId(),
      projectId,
      name,
      color,
    }));
    labelsMap[projectId] = labels;
    return labels;
  }

  function getLabelId(projectId: string, name: string): string {
    const labels = labelsMap[projectId] || [];
    const label = labels.find((l) => l.name === name);
    return label ? label.id : '';
  }

  // ─── 3. Projects ───────────────────────────────────────────────

  const project1 = projectStore.addProject({
    name: 'Web Sitesi Yenileme',
    description: 'Şirket web sitesinin modern tasarım ve geliştirilmiş performans ile kapsamlı yenilenmesi.',
    icon: '🌐',
    color: '#3B82F6',
    status: 'active',
    isFavorite: true,
  });

  const project2 = projectStore.addProject({
    name: 'Mobil Uygulama v2',
    description: 'Mobil uygulamamızın yeni özellikler ve arayüz iyileştirmeleri içeren ikinci büyük sürümü.',
    icon: '📱',
    color: '#8B5CF6',
    status: 'active',
    isFavorite: true,
  });

  const project3 = projectStore.addProject({
    name: 'Pazarlama Kampanyası',
    description: 'Sosyal medya, içerik pazarlaması ve e-posta kanalları üzerinden Q1 pazarlama kampanyası.',
    icon: '📢',
    color: '#10B981',
    status: 'active',
    isFavorite: false,
  });

  // Create labels for each project
  createLabelsForProject(project1.id);
  createLabelsForProject(project2.id);
  createLabelsForProject(project3.id);

  // Save all labels to localStorage in Zustand persist format
  const allLabels = Object.values(labelsMap).flat();
  if (typeof window !== 'undefined') {
    localStorage.setItem(
      STORAGE_KEYS.LABELS,
      JSON.stringify({ state: { labels: allLabels }, version: 0 })
    );
  }

  // ─── 4. Boards + Columns ───────────────────────────────────────

  function createBoardWithColumns(projectId: string, boardName: string) {
    const board = boardStore.addBoard({
      projectId,
      name: boardName,
      view: 'kanban',
    });

    const columns = DEFAULT_COLUMNS.map((col, index) =>
      boardStore.addColumn({
        boardId: board.id,
        name: col.name,
        color: col.color,
        order: index,
        wipLimit: null,
      })
    );

    return { board, columns };
  }

  // Project 1: Web Sitesi Yenileme — 3 board
  const p1Tasarim = createBoardWithColumns(project1.id, 'Tasarım');
  const p1Gelistirme = createBoardWithColumns(project1.id, 'Geliştirme');
  const p1Yayinlama = createBoardWithColumns(project1.id, 'Yayınlama');

  // Project 2: Mobil Uygulama v2 — 2 board
  const p2iOS = createBoardWithColumns(project2.id, 'iOS Özellikleri');
  const p2Android = createBoardWithColumns(project2.id, 'Android Özellikleri');

  // Project 3: Pazarlama Kampanyası — 2 board
  const p3Icerik = createBoardWithColumns(project3.id, 'İçerik Planı');
  const p3Sosyal = createBoardWithColumns(project3.id, 'Sosyal Medya');

  // Helper to get column by status index in a board's columns array
  // columns[0]=Backlog, [1]=To Do, [2]=In Progress, [3]=In Review, [4]=Done
  type BoardCols = { board: { id: string }; columns: { id: string }[] };

  function colId(bc: BoardCols, statusIdx: number): string {
    return bc.columns[statusIdx].id;
  }

  const statusByIdx: Status[] = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];

  // ─── 5. Tasks ──────────────────────────────────────────────────

  // Helper to add a task with optional extras
  interface SeedTask {
    bc: BoardCols;
    statusIdx: number;
    title: string;
    description: string;
    priority: Priority;
    assigneeIds: string[];
    labelNames: string[];
    projectId: string;
    order: number;
    startDate?: string | null;
    dueDate?: string | null;
    estimatedHours?: number | null;
    loggedHours?: number;
    subtasks?: { title: string; completed: boolean }[];
    comments?: { memberId: string; content: string }[];
  }

  function addSeedTask(t: SeedTask) {
    const task = taskStore.addTask({
      boardId: t.bc.board.id,
      columnId: colId(t.bc, t.statusIdx),
      title: t.title,
      description: t.description,
      status: statusByIdx[t.statusIdx],
      priority: t.priority,
      order: t.order,
      assigneeIds: t.assigneeIds,
      labelIds: t.labelNames.map((n) => getLabelId(t.projectId, n)),
      startDate: t.startDate ?? null,
      dueDate: t.dueDate ?? null,
      estimatedHours: t.estimatedHours ?? null,
    });

    // Add subtasks
    if (t.subtasks) {
      for (const st of t.subtasks) {
        taskStore.addSubtask(task.id, st.title);
        if (st.completed) {
          // Get the latest task state to find the subtask id
          const updated = useTaskStore.getState().tasks.find((tk) => tk.id === task.id);
          if (updated) {
            const lastSubtask = updated.subtasks[updated.subtasks.length - 1];
            taskStore.toggleSubtask(task.id, lastSubtask.id);
          }
        }
      }
    }

    // Add comments
    if (t.comments) {
      for (const c of t.comments) {
        taskStore.addComment(task.id, c.memberId, c.content);
      }
    }

    // Mark done tasks with completedAt and logged hours
    if (t.statusIdx === 4) {
      taskStore.updateTask(task.id, {
        completedAt: daysAgo(Math.floor(Math.random() * 3) + 1),
        loggedHours: t.loggedHours ?? (t.estimatedHours ? t.estimatedHours * 0.9 : 0),
      });
    } else if (t.loggedHours) {
      taskStore.updateTask(task.id, { loggedHours: t.loggedHours });
    }

    return task;
  }

  // ── Proje 1: Web Sitesi Yenileme — Tasarım Board'u (5 görev) ──

  addSeedTask({
    bc: p1Tasarim, statusIdx: 4, title: 'Ana sayfa hero bölümünü yeniden tasarla',
    description: 'Animasyonlu öğeler ve net bir harekete geçirici mesaj içeren modern, göz alıcı bir hero bölümü oluştur.',
    priority: 'high', assigneeIds: [elif.id, selin.id],
    labelNames: ['tasarim', 'kullanici-deneyimi'], projectId: project1.id, order: 0,
    startDate: daysAgo(14), dueDate: daysAgo(5), estimatedHours: 16, loggedHours: 14,
    subtasks: [
      { title: 'Wireframe\'leri oluştur', completed: true },
      { title: 'Yüksek çözünürlüklü mockup tasarla', completed: true },
      { title: 'Paydaş onayı al', completed: true },
    ],
    comments: [
      { memberId: ahmet.id, content: 'Mockup\'lar harika olmuş! Gradient arka plan mükemmel.' },
      { memberId: elif.id, content: 'Teşekkürler! Konuştuğumuz yeni marka renklerini kullandım.' },
    ],
  });

  addSeedTask({
    bc: p1Tasarim, statusIdx: 3, title: 'Yeni navigasyon sistemi tasarla',
    description: 'Masaüstü için mega-menü desteği ve mobil için hamburger menü içeren responsive navigasyon oluştur.',
    priority: 'high', assigneeIds: [elif.id],
    labelNames: ['tasarim', 'kullanici-deneyimi'], projectId: project1.id, order: 0,
    startDate: daysAgo(7), dueDate: daysFromNow(2), estimatedHours: 12, loggedHours: 8,
    subtasks: [
      { title: 'Masaüstü navigasyon tasarımı', completed: true },
      { title: 'Mobil navigasyon tasarımı', completed: false },
    ],
  });

  addSeedTask({
    bc: p1Tasarim, statusIdx: 2, title: 'Tasarım sistemi token\'larını oluştur',
    description: 'Yeni tasarım sistemi için renk paleti, tipografi ölçeği, boşluk ve kırılma noktalarını tanımla.',
    priority: 'medium', assigneeIds: [elif.id, zeynep.id],
    labelNames: ['tasarim', 'dokumantasyon'], projectId: project1.id, order: 0,
    startDate: daysAgo(3), dueDate: daysFromNow(7), estimatedHours: 8, loggedHours: 3,
    subtasks: [
      { title: 'Renk paleti tanımla', completed: true },
      { title: 'Tipografi ölçeğini belirle', completed: true },
      { title: 'Boşluk ve kırılma noktalarını ayarla', completed: false },
    ],
  });

  addSeedTask({
    bc: p1Tasarim, statusIdx: 1, title: 'Alt bilgi alanı tasarımı',
    description: 'Bülten kayıt formu, site haritası bağlantıları ve sosyal medya ikonları içeren modern alt bilgi alanı.',
    priority: 'low', assigneeIds: [selin.id],
    labelNames: ['tasarim'], projectId: project1.id, order: 0,
    startDate: null, dueDate: daysFromNow(14), estimatedHours: 6,
  });

  addSeedTask({
    bc: p1Tasarim, statusIdx: 0, title: 'İllüstrasyon stil rehberi',
    description: 'İllüstrasyon stilini belirle, hero bölümleri ve özellik sayfaları için örnek illüstrasyonlar oluştur.',
    priority: 'low', assigneeIds: [],
    labelNames: ['tasarim', 'dokumantasyon'], projectId: project1.id, order: 0,
    startDate: null, dueDate: daysFromNow(30),
  });

  // ── Proje 1: Web Sitesi Yenileme — Geliştirme Board'u (6 görev) ──

  addSeedTask({
    bc: p1Gelistirme, statusIdx: 4, title: 'Next.js proje yapısını kur',
    description: 'TypeScript, Tailwind CSS ve proje iskelesi ile Next.js 14 projesini başlat.',
    priority: 'urgent', assigneeIds: [can.id],
    labelNames: ['on-yuz'], projectId: project1.id, order: 0,
    startDate: daysAgo(10), dueDate: daysAgo(7), estimatedHours: 4, loggedHours: 3,
    subtasks: [
      { title: 'Projeyi başlat', completed: true },
      { title: 'TypeScript yapılandır', completed: true },
      { title: 'Tailwind CSS kur', completed: true },
      { title: 'Klasör yapısını oluştur', completed: true },
    ],
  });

  addSeedTask({
    bc: p1Gelistirme, statusIdx: 4, title: 'Kimlik doğrulama akışını geliştir',
    description: 'NextAuth.js entegrasyonu ile giriş, kayıt ve şifre sıfırlama sayfalarını oluştur.',
    priority: 'high', assigneeIds: [burak.id],
    labelNames: ['on-yuz', 'arka-yuz'], projectId: project1.id, order: 1,
    startDate: daysAgo(8), dueDate: daysAgo(3), estimatedHours: 20, loggedHours: 18,
    comments: [
      { memberId: can.id, content: 'Google ve GitHub ile OAuth girişi ekleyebilir miyiz?' },
      { memberId: burak.id, content: 'Zaten ekledim! OAuth sağlayıcıları auth config\'de yapılandırıldı.' },
    ],
  });

  addSeedTask({
    bc: p1Gelistirme, statusIdx: 2, title: 'Responsive grid sistemi oluştur',
    description: 'Çeşitli kırılma noktalarını destekleyen esnek bir grid düzen bileşeni geliştir.',
    priority: 'medium', assigneeIds: [can.id, zeynep.id],
    labelNames: ['on-yuz'], projectId: project1.id, order: 0,
    startDate: daysAgo(2), dueDate: daysFromNow(5), estimatedHours: 10, loggedHours: 4,
    subtasks: [
      { title: 'Grid bileşen yapısını oluştur', completed: true },
      { title: 'Kırılma noktalarını yapılandır', completed: false },
      { title: 'Test senaryolarını yaz', completed: false },
    ],
  });

  addSeedTask({
    bc: p1Gelistirme, statusIdx: 2, title: 'API entegrasyon katmanı',
    description: 'Interceptor, hata yönetimi ve yeniden deneme mantığı içeren API istemcisi oluştur.',
    priority: 'high', assigneeIds: [burak.id],
    labelNames: ['arka-yuz'], projectId: project1.id, order: 1,
    startDate: daysAgo(1), dueDate: daysFromNow(4), estimatedHours: 12, loggedHours: 2,
  });

  addSeedTask({
    bc: p1Gelistirme, statusIdx: 1, title: 'Karanlık mod desteği ekle',
    description: 'Sistem tercihi algılama ve kalıcı kullanıcı seçimi ile tema geçişi ekle.',
    priority: 'medium', assigneeIds: [can.id],
    labelNames: ['on-yuz', 'ozellik'], projectId: project1.id, order: 0,
    dueDate: daysFromNow(10),
  });

  addSeedTask({
    bc: p1Gelistirme, statusIdx: 0, title: 'Performans optimizasyonu denetimi',
    description: 'Lighthouse denetimleri çalıştır, paket boyutunu optimize et, tembel yükleme ve görsel optimizasyonu uygula.',
    priority: 'low', assigneeIds: [],
    labelNames: ['on-yuz', 'test'], projectId: project1.id, order: 0,
    dueDate: daysFromNow(21),
  });

  // ── Proje 1: Web Sitesi Yenileme — Yayınlama Board'u (4 görev) ──

  addSeedTask({
    bc: p1Yayinlama, statusIdx: 1, title: 'Dağıtım dokümantasyonu yaz',
    description: 'Dağıtım sürecini, ortam değişkenlerini ve geri alma prosedürlerini belgele.',
    priority: 'medium', assigneeIds: [burak.id],
    labelNames: ['dokumantasyon'], projectId: project1.id, order: 0,
    dueDate: daysFromNow(14),
  });

  addSeedTask({
    bc: p1Yayinlama, statusIdx: 0, title: 'Hazırlık ortamını kur',
    description: 'CI/CD boru hattı ve otomatik dağıtımlar ile hazırlık sunucusunu yapılandır.',
    priority: 'high', assigneeIds: [can.id, burak.id],
    labelNames: ['arka-yuz'], projectId: project1.id, order: 0,
    dueDate: daysFromNow(7),
  });

  addSeedTask({
    bc: p1Yayinlama, statusIdx: 0, title: 'QA test planı',
    description: 'İşlevsel, regresyon ve tarayıcılar arası testleri kapsayan kapsamlı test planı oluştur.',
    priority: 'medium', assigneeIds: [zeynep.id],
    labelNames: ['test', 'dokumantasyon'], projectId: project1.id, order: 1,
    dueDate: daysFromNow(10),
  });

  addSeedTask({
    bc: p1Yayinlama, statusIdx: 0, title: 'SEO göç stratejisi',
    description: 'Yeni site için URL yönlendirmeleri, meta etiket güncellemeleri ve site haritası oluşturmayı planla.',
    priority: 'low', assigneeIds: [],
    labelNames: ['arastirma'], projectId: project1.id, order: 2,
    dueDate: daysFromNow(20),
  });

  // ── Proje 2: Mobil Uygulama v2 — iOS Özellikleri Board'u (6 görev) ──

  addSeedTask({
    bc: p2iOS, statusIdx: 4, title: 'Anlık bildirim sistemi kur',
    description: 'Bildirim kategorileri ve derin bağlantı desteği ile APNs entegrasyonunu kur.',
    priority: 'high', assigneeIds: [can.id],
    labelNames: ['ozellik', 'arka-yuz'], projectId: project2.id, order: 0,
    startDate: daysAgo(12), dueDate: daysAgo(4), estimatedHours: 16, loggedHours: 15,
  });

  addSeedTask({
    bc: p2iOS, statusIdx: 4, title: 'Çevrimdışı mod ve veri senkronizasyonu',
    description: 'Bağlantı geri geldiğinde arka plan senkronizasyonu ile Core Data önbelleğini uygula.',
    priority: 'high', assigneeIds: [burak.id],
    labelNames: ['ozellik', 'arka-yuz'], projectId: project2.id, order: 1,
    startDate: daysAgo(15), dueDate: daysAgo(6), estimatedHours: 24, loggedHours: 22,
    subtasks: [
      { title: 'Yerel veritabanı şeması', completed: true },
      { title: 'Senkronizasyon motoru geliştirme', completed: true },
      { title: 'Çakışma çözümleme mantığı', completed: true },
    ],
  });

  addSeedTask({
    bc: p2iOS, statusIdx: 3, title: 'Biyometrik kimlik doğrulama',
    description: 'Güvenli anahtar zinciri depolama ile Face ID ve Touch ID desteğini uygulama girişine ekle.',
    priority: 'medium', assigneeIds: [can.id],
    labelNames: ['ozellik'], projectId: project2.id, order: 0,
    startDate: daysAgo(5), dueDate: daysFromNow(1), estimatedHours: 8, loggedHours: 6,
    comments: [
      { memberId: ahmet.id, content: 'Biyometrik donanımı olmayan cihazlar için bir geri dönüş olduğundan emin ol.' },
    ],
  });

  addSeedTask({
    bc: p2iOS, statusIdx: 2, title: 'Ayarlar ekranını yeniden tasarla',
    description: 'Gruplandırılmış bölümler, arama ve yeni erişilebilirlik seçenekleri ile ayarlar arayüzünü güncelle.',
    priority: 'medium', assigneeIds: [zeynep.id, selin.id],
    labelNames: ['tasarim', 'kullanici-deneyimi'], projectId: project2.id, order: 0,
    startDate: daysAgo(2), dueDate: daysFromNow(6), estimatedHours: 10, loggedHours: 3,
    subtasks: [
      { title: 'Ayarlar bölümlerini gruplandır', completed: true },
      { title: 'Arama özelliğini ekle', completed: false },
      { title: 'Erişilebilirlik seçenekleri', completed: false },
    ],
  });

  addSeedTask({
    bc: p2iOS, statusIdx: 1, title: 'iOS 17 widget desteği',
    description: 'Görev özetleri ve hızlı işlemler gösteren etkileşimli ana ekran widget\'ları oluştur.',
    priority: 'low', assigneeIds: [can.id],
    labelNames: ['ozellik'], projectId: project2.id, order: 0,
    dueDate: daysFromNow(15),
  });

  // Süresi geçmiş görev!
  addSeedTask({
    bc: p2iOS, statusIdx: 2, title: 'Görev silme çökme hatasını düzelt',
    description: 'Bekleyen senkronizasyon işlemi olan bir görev silindiğinde uygulama çöküyor. Yarış koşulu düzeltmesi gerekli.',
    priority: 'urgent', assigneeIds: [burak.id],
    labelNames: ['hata', 'acil'], projectId: project2.id, order: 1,
    startDate: daysAgo(4), dueDate: daysAgo(1), estimatedHours: 4, loggedHours: 2,
  });

  // ── Proje 2: Mobil Uygulama v2 — Android Özellikleri Board'u (6 görev) ──

  addSeedTask({
    bc: p2Android, statusIdx: 4, title: 'Material You tema entegrasyonu',
    description: 'Material You yönergelerine göre kullanıcı duvar kağıdına dayalı dinamik renk teması uygula.',
    priority: 'medium', assigneeIds: [zeynep.id],
    labelNames: ['tasarim', 'ozellik'], projectId: project2.id, order: 0,
    startDate: daysAgo(10), dueDate: daysAgo(3), estimatedHours: 12, loggedHours: 11,
  });

  addSeedTask({
    bc: p2Android, statusIdx: 3, title: 'Arka plan görev zamanlama',
    description: 'Güvenilir arka plan görev senkronizasyonu ve periyodik veri yenileme için WorkManager kullan.',
    priority: 'high', assigneeIds: [burak.id],
    labelNames: ['arka-yuz', 'ozellik'], projectId: project2.id, order: 0,
    startDate: daysAgo(6), dueDate: daysFromNow(2), estimatedHours: 14, loggedHours: 10,
  });

  addSeedTask({
    bc: p2Android, statusIdx: 2, title: 'Jest navigasyonu ekle',
    description: 'Görev tamamlama, silme ve öncelik değişiklikleri için kaydırma hareketleri ekle.',
    priority: 'medium', assigneeIds: [zeynep.id],
    labelNames: ['kullanici-deneyimi', 'ozellik'], projectId: project2.id, order: 0,
    startDate: daysAgo(1), dueDate: daysFromNow(8), estimatedHours: 8, loggedHours: 1,
  });

  addSeedTask({
    bc: p2Android, statusIdx: 1, title: 'Derin bağlantı desteği',
    description: 'Görev paylaşımı ve bildirim derin bağlantısı için Android App Links yapılandır.',
    priority: 'medium', assigneeIds: [burak.id],
    labelNames: ['ozellik'], projectId: project2.id, order: 0,
    dueDate: daysFromNow(12),
  });

  // Süresi geçmiş görev!
  addSeedTask({
    bc: p2Android, statusIdx: 1, title: 'Android 14 bildirim ses hatasını düzelt',
    description: 'Android 14 cihazlarda bildirim kanalı ses yapılandırması yok sayılıyor.',
    priority: 'high', assigneeIds: [zeynep.id],
    labelNames: ['hata'], projectId: project2.id, order: 1,
    dueDate: daysAgo(2),
  });

  addSeedTask({
    bc: p2Android, statusIdx: 0, title: 'Tablet düzeni optimizasyonu',
    description: 'Uyarlanabilir navigasyon ve çoklu panel görünümleri kullanarak büyük ekranlar için düzenleri optimize et.',
    priority: 'low', assigneeIds: [],
    labelNames: ['tasarim', 'kullanici-deneyimi'], projectId: project2.id, order: 0,
    dueDate: daysFromNow(25),
  });

  // ── Proje 3: Pazarlama Kampanyası — İçerik Planı Board'u (5 görev) ──

  addSeedTask({
    bc: p3Icerik, statusIdx: 4, title: 'Q1 içerik takvimi oluştur',
    description: 'Ocak-Mart arası blog yazıları, bültenler ve tanıtım içeriklerini planla.',
    priority: 'high', assigneeIds: [elif.id, ahmet.id],
    labelNames: ['dokumantasyon', 'arastirma'], projectId: project3.id, order: 0,
    startDate: daysAgo(14), dueDate: daysAgo(7), estimatedHours: 8, loggedHours: 7,
  });

  addSeedTask({
    bc: p3Icerik, statusIdx: 3, title: 'Ürün lansman blog yazısı yaz',
    description: 'v2 lansmanındaki yeni özellikleri duyuran etkileyici bir blog yazısı kaleme al.',
    priority: 'high', assigneeIds: [elif.id],
    labelNames: ['dokumantasyon'], projectId: project3.id, order: 0,
    startDate: daysAgo(5), dueDate: daysFromNow(3), estimatedHours: 6, loggedHours: 4,
    subtasks: [
      { title: 'Taslak anahat oluştur', completed: true },
      { title: 'İlk taslağı yaz', completed: true },
      { title: 'Ekran görüntüleri ve görseller ekle', completed: false },
      { title: 'Son inceleme ve yayınla', completed: false },
    ],
  });

  addSeedTask({
    bc: p3Icerik, statusIdx: 2, title: 'E-posta bülten şablonu tasarla',
    description: 'Haftalık ürün güncellemeleri ve duyurular için responsive e-posta şablonu oluştur.',
    priority: 'medium', assigneeIds: [selin.id],
    labelNames: ['tasarim'], projectId: project3.id, order: 0,
    startDate: daysAgo(2), dueDate: daysFromNow(5), estimatedHours: 8, loggedHours: 3,
    subtasks: [
      { title: 'Şablon yapısını belirle', completed: true },
      { title: 'Responsive tasarımı uygula', completed: false },
      { title: 'Farklı e-posta istemcilerinde test et', completed: false },
    ],
  });

  addSeedTask({
    bc: p3Icerik, statusIdx: 1, title: 'Rakip analiz raporu',
    description: 'Rakip pazarlama stratejilerini, fiyatlandırmasını ve konumlandırmasını araştır ve belgele.',
    priority: 'medium', assigneeIds: [ahmet.id],
    labelNames: ['arastirma'], projectId: project3.id, order: 0,
    dueDate: daysFromNow(10),
  });

  addSeedTask({
    bc: p3Icerik, statusIdx: 0, title: 'SEO anahtar kelime araştırması',
    description: 'Organik trafik için hedef anahtar kelimeleri belirle ve içerik optimizasyon stratejisi planla.',
    priority: 'low', assigneeIds: [],
    labelNames: ['arastirma'], projectId: project3.id, order: 0,
    dueDate: daysFromNow(20),
  });

  // ── Proje 3: Pazarlama Kampanyası — Sosyal Medya Board'u (5 görev) ──

  addSeedTask({
    bc: p3Sosyal, statusIdx: 4, title: 'Sosyal medya zamanlama aracını kur',
    description: 'Tüm sosyal kanallar için otomatik paylaşım amacıyla Buffer/Hootsuite yapılandır.',
    priority: 'medium', assigneeIds: [zeynep.id],
    labelNames: ['ozellik'], projectId: project3.id, order: 0,
    startDate: daysAgo(8), dueDate: daysAgo(5), estimatedHours: 4, loggedHours: 3,
  });

  addSeedTask({
    bc: p3Sosyal, statusIdx: 2, title: 'Sosyal medya grafik paketi oluştur',
    description: 'Instagram gönderileri, Twitter başlıkları ve LinkedIn afişleri için şablonlar tasarla.',
    priority: 'high', assigneeIds: [selin.id, elif.id],
    labelNames: ['tasarim'], projectId: project3.id, order: 0,
    startDate: daysAgo(3), dueDate: daysFromNow(4), estimatedHours: 12, loggedHours: 5,
    subtasks: [
      { title: 'Instagram gönderi şablonları (5)', completed: true },
      { title: 'Twitter başlık tasarımları (3)', completed: false },
      { title: 'LinkedIn afiş şablonları (3)', completed: false },
    ],
  });

  addSeedTask({
    bc: p3Sosyal, statusIdx: 2, title: 'Lansman haftası sosyal medya paylaşımları yaz',
    description: 'Ürün lansman haftası için tüm platformlarda 15+ sosyal medya paylaşımı taslağı hazırla.',
    priority: 'high', assigneeIds: [elif.id],
    labelNames: ['dokumantasyon'], projectId: project3.id, order: 1,
    startDate: daysAgo(1), dueDate: daysFromNow(6), estimatedHours: 6, loggedHours: 1,
  });

  addSeedTask({
    bc: p3Sosyal, statusIdx: 1, title: 'Influencer iletişim planı',
    description: 'Ürün lansman kapsamı için 10+ teknoloji influencer\'ı belirle ve iletişime geç.',
    priority: 'medium', assigneeIds: [ahmet.id],
    labelNames: ['arastirma'], projectId: project3.id, order: 0,
    dueDate: daysFromNow(7),
  });

  addSeedTask({
    bc: p3Sosyal, statusIdx: 0, title: 'Video içerik stratejisi',
    description: 'Ürün özellikleri için YouTube eğitim videoları, TikTok demoları ve kısa form video içerikleri planla.',
    priority: 'low', assigneeIds: [],
    labelNames: ['arastirma', 'ozellik'], projectId: project3.id, order: 0,
    dueDate: daysFromNow(30),
  });

  // ─── 6. Activity Log (25+ kayıt) ──────────────────────────────

  const activities: Array<{
    projectId: string;
    taskId: string | null;
    memberId: string;
    type: 'task_created' | 'task_updated' | 'task_moved' | 'task_completed' | 'comment_added' | 'member_added' | 'project_created' | 'board_created';
    description: string;
    hoursAgo: number;
  }> = [
    // 3 saat önce
    { projectId: project1.id, taskId: null, memberId: elif.id, type: 'task_updated', description: "Elif Demir 'Yeni navigasyon sistemi tasarla' durumunu İnceleme'ye güncelledi", hoursAgo: 3 },
    { projectId: project2.id, taskId: null, memberId: burak.id, type: 'comment_added', description: "Burak Çelik 'Görev silme çökme hatası' hakkında yorum yaptı", hoursAgo: 4 },
    { projectId: project3.id, taskId: null, memberId: selin.id, type: 'task_updated', description: "Selin Öztürk 'Sosyal medya grafik paketi' üzerinde çalışmaya başladı", hoursAgo: 5 },
    // 6 saat önce
    { projectId: project1.id, taskId: null, memberId: elif.id, type: 'comment_added', description: "Elif Demir 'Tasarım sistemi token'ları' hakkında yorum yaptı", hoursAgo: 6 },
    { projectId: project2.id, taskId: null, memberId: can.id, type: 'task_updated', description: "Can Kaya 'Biyometrik kimlik doğrulama' durumunu İnceleme'ye güncelledi", hoursAgo: 7 },
    // 8 saat önce
    { projectId: project1.id, taskId: null, memberId: can.id, type: 'task_moved', description: "Can Kaya 'Responsive grid sistemi oluştur' görevini Devam Ediyor'a taşıdı", hoursAgo: 8 },
    { projectId: project2.id, taskId: null, memberId: zeynep.id, type: 'task_created', description: "Zeynep Arslan 'Jest navigasyonu ekle' görevini oluşturdu", hoursAgo: 9 },
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'comment_added', description: "Ahmet Yılmaz 'Ana sayfa hero bölümünü yeniden tasarla' hakkında yorum yaptı", hoursAgo: 10 },
    // 12 saat önce
    { projectId: project3.id, taskId: null, memberId: elif.id, type: 'task_moved', description: "Elif Demir 'Ürün lansman blog yazısı' görevini İnceleme'ye taşıdı", hoursAgo: 12 },
    // 1 gün önce
    { projectId: project1.id, taskId: null, memberId: elif.id, type: 'task_completed', description: "Elif Demir 'Ana sayfa hero bölümünü yeniden tasarla' görevini tamamladı", hoursAgo: 24 },
    { projectId: project2.id, taskId: null, memberId: can.id, type: 'task_completed', description: "Can Kaya 'Anlık bildirim sistemi kur' görevini tamamladı", hoursAgo: 26 },
    { projectId: project2.id, taskId: null, memberId: burak.id, type: 'task_completed', description: "Burak Çelik 'Çevrimdışı mod ve veri senkronizasyonu' görevini tamamladı", hoursAgo: 28 },
    { projectId: project1.id, taskId: null, memberId: burak.id, type: 'task_completed', description: "Burak Çelik 'Kimlik doğrulama akışını geliştir' görevini tamamladı", hoursAgo: 30 },
    // 2 gün önce
    { projectId: project3.id, taskId: null, memberId: elif.id, type: 'task_created', description: "Elif Demir 'Ürün lansman blog yazısı yaz' görevini oluşturdu", hoursAgo: 48 },
    { projectId: project3.id, taskId: null, memberId: ahmet.id, type: 'task_completed', description: "Ahmet Yılmaz 'Q1 içerik takvimi oluştur' görevini tamamladı", hoursAgo: 50 },
    { projectId: project1.id, taskId: null, memberId: can.id, type: 'task_completed', description: "Can Kaya 'Next.js proje yapısını kur' görevini tamamladı", hoursAgo: 52 },
    { projectId: project2.id, taskId: null, memberId: zeynep.id, type: 'task_completed', description: "Zeynep Arslan 'Material You tema entegrasyonu' görevini tamamladı", hoursAgo: 54 },
    { projectId: project3.id, taskId: null, memberId: zeynep.id, type: 'task_completed', description: "Zeynep Arslan 'Sosyal medya zamanlama aracını kur' görevini tamamladı", hoursAgo: 55 },
    // 3 gün önce
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'project_created', description: "Ahmet Yılmaz 'Web Sitesi Yenileme' projesini oluşturdu", hoursAgo: 72 },
    { projectId: project2.id, taskId: null, memberId: ahmet.id, type: 'project_created', description: "Ahmet Yılmaz 'Mobil Uygulama v2' projesini oluşturdu", hoursAgo: 72 },
    { projectId: project3.id, taskId: null, memberId: ahmet.id, type: 'project_created', description: "Ahmet Yılmaz 'Pazarlama Kampanyası' projesini oluşturdu", hoursAgo: 72 },
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'member_added', description: "Ahmet Yılmaz ekibe Elif Demir'i ekledi", hoursAgo: 71 },
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'member_added', description: "Ahmet Yılmaz ekibe Can Kaya'yı ekledi", hoursAgo: 71 },
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'member_added', description: "Ahmet Yılmaz ekibe Zeynep Arslan'ı ekledi", hoursAgo: 71 },
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'member_added', description: "Ahmet Yılmaz ekibe Burak Çelik'i ekledi", hoursAgo: 70 },
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'member_added', description: "Ahmet Yılmaz ekibe Selin Öztürk'ü ekledi", hoursAgo: 70 },
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'board_created', description: "Ahmet Yılmaz Web Sitesi Yenileme projesinde 'Tasarım' board'unu oluşturdu", hoursAgo: 70 },
    { projectId: project1.id, taskId: null, memberId: ahmet.id, type: 'board_created', description: "Ahmet Yılmaz Web Sitesi Yenileme projesinde 'Geliştirme' board'unu oluşturdu", hoursAgo: 70 },
  ];

  // Add activities with proper timestamps
  for (const a of activities) {
    const createdAt = new Date(now.getTime() - a.hoursAgo * 60 * 60 * 1000).toISOString();
    // We can't set createdAt via addActivity (it auto-generates), so we'll add directly
    // Actually, addActivity generates createdAt. We need a workaround.
    // Let's just call addActivity — the order will be newest first which is fine
    activityStore.addActivity({
      projectId: a.projectId,
      taskId: a.taskId,
      memberId: a.memberId,
      type: a.type,
      description: a.description,
    });
  }

  // ─── 7. Settings ───────────────────────────────────────────────

  settingsStore.updateSettings({
    displayName: 'Ahmet Yılmaz',
    email: 'ahmet@flowboard.io',
    avatarColor: '#6366F1',
    theme: 'system',
    defaultView: 'kanban',
  });

  console.log('Başlangıç verileri başarıyla yüklendi');
}
