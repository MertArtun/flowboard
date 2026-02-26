'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  BookOpen,
  HelpCircle,
  Columns3,
  List,
  Calendar,
  Clock,
  Keyboard,
  Users,
  Filter,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  Palette,
  Plus,
  MessageSquare,
} from 'lucide-react';
import { PageWrapper } from '@/components/layout/page-wrapper';
import { staggerContainer, staggerItem, fadeIn } from '@/lib/animations';

// ─── Types ───────────────────────────────────────────────────────────────────

interface GuideItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  content: string[];
}

interface FaqItem {
  question: string;
  answer: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const QUICK_START_STEPS = [
  {
    step: 1,
    title: 'Proje Oluşturun',
    description:
      'Gösterge panelinden veya kenar çubuğundan yeni bir proje ekleyin. Projenize bir isim, renk ve ikon seçin.',
    icon: FolderPlus,
    color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
  },
  {
    step: 2,
    title: 'Pano Ekleyin',
    description:
      'Projeniz içinde bir veya birden fazla pano oluşturun. Her pano farklı bir iş akışını temsil edebilir.',
    icon: Columns3,
    color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
  },
  {
    step: 3,
    title: 'Görev Oluşturun',
    description:
      'Hızlı ekleme butonuyla veya sütun başlıklarındaki + butonuyla görev ekleyin. Öncelik, etiket ve atama yapabilirsiniz.',
    icon: Plus,
    color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
  },
  {
    step: 4,
    title: 'Takım Davet Edin',
    description:
      'Proje ayarlarından takım üyelerinizi ekleyin. Görevleri atayın ve birlikte çalışın.',
    icon: Users,
    color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400',
  },
];

const GUIDES: GuideItem[] = [
  {
    id: 'kanban',
    title: 'Kanban Panosu',
    icon: Columns3,
    content: [
      'Kanban panosu, görevlerinizi sütunlar halinde organize etmenizi sağlar. Varsayılan sütunlar "Yapılacak", "Devam Eden" ve "Tamamlanan" şeklindedir.',
      'Görevleri sürükle-bırak ile sütunlar arasında taşıyabilirsiniz. Bir görevin durumunu değiştirmek için kartı hedef sütuna sürüklemeniz yeterlidir.',
      'Sütun başlıklarına tıklayarak sütun adını değiştirebilir, yeni sütunlar ekleyebilir veya mevcut sütunları silebilirsiniz.',
      'Her görev kartında öncelik, atanan kişi, etiketler ve alt görevler gibi bilgileri görebilirsiniz.',
    ],
  },
  {
    id: 'list',
    title: 'Liste Görünümü',
    icon: List,
    content: [
      'Liste görünümü, tüm görevlerinizi tablo formatında görmenizi sağlar. Büyük projelerde hızlı tarama için idealdir.',
      'Sütun başlıklarına tıklayarak görevleri ada, önceliğe, duruma veya tarihe göre sıralayabilirsiniz.',
      'Satırları genişleterek görev detaylarını görebilir veya doğrudan düzenleyebilirsiniz.',
    ],
  },
  {
    id: 'timeline',
    title: 'Zaman Çizelgesi',
    icon: Clock,
    content: [
      'Zaman çizelgesi görünümü, görevlerinizi bir Gantt şeması olarak gösterir. Proje planlaması ve takibi için uygundur.',
      'Görevlerin başlangıç ve bitiş tarihlerini sürükleyerek değiştirebilirsiniz.',
      'Bağımlılıkları görerek hangi görevlerin birbirini beklediğini kolayca anlayabilirsiniz.',
    ],
  },
  {
    id: 'calendar',
    title: 'Takvim Görünümü',
    icon: Calendar,
    content: [
      'Takvim görünümü, görevlerinizi aylık/haftalık takvim üzerinde gösterir. Son tarihlerini takip etmek için kullanışlıdır.',
      'Bir güne tıklayarak o gün için yeni görev oluşturabilirsiniz.',
      'Görevleri takvim üzerinde sürükleyerek tarihlerini değiştirebilirsiniz.',
    ],
  },
  {
    id: 'filters',
    title: 'Filtre ve Sıralama',
    icon: Filter,
    content: [
      'Pano üzerindeki filtre butonunu kullanarak görevleri daraltabilirsiniz.',
      'Önceliğe göre filtreleme: Acil, yüksek, orta veya düşük öncelikli görevleri filtreleyebilirsiniz.',
      'Atanan kişiye göre filtreleme: Belirli bir takım üyesine atanmış görevleri görebilirsiniz.',
      'Etikete göre filtreleme: Belirli etiketlere sahip görevleri bulabilirsiniz.',
      'Birden fazla filtreyi aynı anda kullanarak sonuçları daraltabilirsiniz.',
    ],
  },
  {
    id: 'shortcuts',
    title: 'Klavye Kısayolları',
    icon: Keyboard,
    content: [
      'Cmd/Ctrl + K: Komut paleti - hızlı arama ve gezinme.',
      'Cmd/Ctrl + N: Yeni görev oluşturma.',
      'Cmd/Ctrl + B: Kenar çubuğunu daraltma/genişletme.',
      'Escape: Açık modali veya paneli kapatma.',
      'Tab: Formlar arasında gezinme.',
      'Kısayollar sayesinde fareye dokunmadan hızlıca çalışabilirsiniz.',
    ],
  },
  {
    id: 'theme',
    title: 'Tema Ayarları',
    icon: Palette,
    content: [
      'Ayarlar > Görünüm bölümünden tema tercihlerinizi yapabilirsiniz.',
      'Aydınlık, karanlık veya sistem teması arasında seçim yapabilirsiniz.',
      'Kompakt mod ile daha fazla içeriği ekranda görebilirsiniz.',
      'Varsayılan pano görünümünü (Kanban, Liste, Zaman Çizelgesi, Takvim) ayarlayabilirsiniz.',
    ],
  },
  {
    id: 'team',
    title: 'Takım Yönetimi',
    icon: Users,
    content: [
      'Projelerinize takım üyelerini ekleyebilir ve rolleri yönetebilirsiniz.',
      'Görevleri takım üyelerine atayarak iş dağılımını yapabilirsiniz.',
      'Her üyenin yüklenmesini gösterge panelinden takip edebilirsiniz.',
      'Aktivite akışında takımınızın tüm hareketlerini izleyebilirsiniz.',
    ],
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'FlowBoard verilerimi nerede saklıyor?',
    answer:
      "FlowBoard tüm verilerinizi tarayıcınızın yerel depolama alanında (localStorage) saklar. Bu sayede verileriniz cihazınızdan çıkmaz ve gizliliğiniz korunur. Ancak tarayıcı verilerini temizlerseniz FlowBoard verileriniz de silinir. Önemli verilerinizi dışa aktarma özelliğiyle yedeklemenizi öneririz.",
  },
  {
    question: 'Projelerimi nasıl dışa aktarabilirim?',
    answer:
      'Ayarlar > Veri Yönetimi bölümüne gidin. "Dışa Aktar" butonuna tıklayarak tüm verilerinizi JSON formatında indirebilirsiniz. Bu dosyayı başka bir cihaza veya tarayıcıya "İçe Aktar" ile yükleyebilirsiniz.',
  },
  {
    question: 'Bir görevi silersem geri getirebilir miyim?',
    answer:
      'Silinen görevler kalıcı olarak kaldırılır. Önemli görevleri silmeden önce düşünmenizi veya durumunu "Arşivlenmiş" olarak değiştirmenizi öneririz.',
  },
  {
    question: 'Kaç proje oluşturabilirim?',
    answer:
      "FlowBoard'da proje sayısı sınırı yoktur. İstediğiniz kadar proje ve pano oluşturabilirsiniz. Tarayıcınızın localStorage kapasitesi (genellikle 5-10 MB) tek kısıtlamadır.",
  },
  {
    question: 'Klavye kısayollarını özelleştirebilir miyim?',
    answer:
      'Şu an için klavye kısayolları sabit olarak tanımlanmıştır. İleride özelleştirilebilir kısayol desteği eklemeyi planlıyoruz.',
  },
  {
    question: 'FlowBoard mobil cihazlarda çalışıyor mu?',
    answer:
      'Evet! FlowBoard tamamen responsive olarak tasarlanmıştır. Mobil cihazlarda alt navigasyon çubuğu ve hızlı ekleme butonu ile rahatça kullanabilirsiniz.',
  },
  {
    question: 'Görevlere dosya ekleyebilir miyim?',
    answer:
      'Görev açıklamalarına metin ekleyebilirsiniz. Dosya ekleme özelliği gelecek güncellemelerde planlanmaktadır.',
  },
  {
    question: 'Tanıtım turunu tekrar izleyebilir miyim?',
    answer:
      'Evet! Ayarlar > Görünüm bölümündeki "Turu Tekrar Başlat" butonuna tıklayarak tanıtım turunu baştan başlatabilirsiniz.',
  },
];

// ─── Sections for navigation ─────────────────────────────────────────────────

const SECTIONS = [
  { id: 'quick-start', label: 'Hızlı Başlangıç', icon: Zap },
  { id: 'guides', label: 'Özellik Rehberleri', icon: BookOpen },
  { id: 'faq', label: 'Sıkça Sorulan Sorular', icon: HelpCircle },
];

// ─── Accordion component ─────────────────────────────────────────────────────

function AccordionItem({ guide }: { guide: GuideItem }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 w-full px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
      >
        <div className="h-9 w-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
          <guide.icon className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
        </div>
        <span className="flex-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {guide.title}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </motion.div>
      </button>
      <motion.div
        initial={false}
        animate={{
          height: isOpen ? 'auto' : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="overflow-hidden"
      >
        <div className="px-5 pb-5 pt-1 space-y-3">
          {guide.content.map((paragraph, idx) => (
            <p
              key={idx}
              className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ─── FAQ Accordion ───────────────────────────────────────────────────────────

function FaqAccordionItem({ item }: { item: FaqItem }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 w-full px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
      >
        <span className="flex-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {item.question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
        </motion.div>
      </button>
      <motion.div
        initial={false}
        animate={{
          height: isOpen ? 'auto' : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="overflow-hidden"
      >
        <div className="px-5 pb-5 pt-1">
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {item.answer}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main Help Page ──────────────────────────────────────────────────────────

export default function HelpPage() {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <PageWrapper>
      <div className="flex min-h-screen">
        {/* Left navigation - sticky sidebar */}
        <nav className="hidden lg:block w-56 shrink-0 border-r border-slate-200 dark:border-slate-700 sticky top-0 h-screen overflow-y-auto">
          <div className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">
              Yardım Merkezi
            </h2>
            <ul className="space-y-1">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <button
                    onClick={() => scrollToSection(section.id)}
                    className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <section.icon className="h-4 w-4 shrink-0" />
                    <span>{section.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Right content area */}
        <div className="flex-1 max-w-4xl mx-auto px-6 py-10 lg:px-12">
          {/* Page header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <HelpCircle className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                Yardım Merkezi
              </h1>
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              FlowBoard&apos;u en verimli şekilde kullanmanız için ihtiyacınız
              olan her şey burada.
            </p>
          </motion.div>

          {/* ─── Quick Start Section ────────────────────────────────────── */}
          <section id="quick-start" className="mb-14 scroll-mt-8">
            <div className="flex items-center gap-2 mb-6">
              <Zap className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Hızlı Başlangıç
              </h2>
            </div>

            <motion.div
              className="grid sm:grid-cols-2 gap-4"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {QUICK_START_STEPS.map((item) => (
                <motion.div
                  key={item.step}
                  variants={staggerItem}
                  className="relative flex items-start gap-4 p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm"
                >
                  {/* Step number badge */}
                  <div className="absolute -top-2.5 -left-2.5 h-6 w-6 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold text-white shadow-md">
                    {item.step}
                  </div>
                  <div
                    className={`h-10 w-10 rounded-xl ${item.color} flex items-center justify-center shrink-0`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* ─── Feature Guides Section ─────────────────────────────────── */}
          <section id="guides" className="mb-14 scroll-mt-8">
            <div className="flex items-center gap-2 mb-6">
              <BookOpen className="h-5 w-5 text-emerald-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Özellik Rehberleri
              </h2>
            </div>

            <motion.div
              className="space-y-3"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {GUIDES.map((guide) => (
                <motion.div key={guide.id} variants={staggerItem}>
                  <AccordionItem guide={guide} />
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* ─── FAQ Section ────────────────────────────────────────────── */}
          <section id="faq" className="mb-14 scroll-mt-8">
            <div className="flex items-center gap-2 mb-6">
              <HelpCircle className="h-5 w-5 text-violet-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Sıkça Sorulan Sorular
              </h2>
            </div>

            <motion.div
              className="space-y-3"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {FAQ_ITEMS.map((item, idx) => (
                <motion.div key={idx} variants={staggerItem}>
                  <FaqAccordionItem item={item} />
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* ─── Footer help note ───────────────────────────────────────── */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 border border-indigo-100 dark:border-indigo-800/30 text-center"
          >
            <MessageSquare className="h-8 w-8 text-indigo-500 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
              Başka bir sorunuz mu var?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Komut paletini (Cmd+K) kullanarak aradığınızı hızlıca
              bulabilirsiniz. Ayarlar sayfasından tanıtım turunu tekrar
              başlatabilirsiniz.
            </p>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  );
}
