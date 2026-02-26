'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  PanelLeft,
  FolderPlus,
  Columns3,
  Plus,
  Filter,
  Rocket,
  ArrowRight,
  ArrowLeft,
  X,
} from 'lucide-react';
import { STORAGE_KEYS } from '@/lib/storage';

interface OnboardingState {
  completed: boolean;
}

interface TourStep {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const STEPS: TourStep[] = [
  {
    title: 'Gösterge Paneli',
    description:
      'Tüm projelerinizin özetini, görevlerinizi ve son aktivitelerinizi burada görebilirsiniz.',
    icon: LayoutDashboard,
    color: 'from-indigo-500 to-violet-500',
  },
  {
    title: 'Kenar Çubuğu',
    description:
      'Projeler, favoriler ve ayarlara hızlıca erişin. Daraltıp genişletebilirsiniz.',
    icon: PanelLeft,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    title: 'Proje Oluşturun',
    description:
      'Yeni bir proje ekleyin ve panolar oluşturarak görevlerinizi organize edin.',
    icon: FolderPlus,
    color: 'from-emerald-500 to-teal-500',
  },
  {
    title: 'Kanban Panosu',
    description:
      'Görevlerinizi sürükle-bırak ile kolayca yönetin. Sütunlar arasında taşıyın.',
    icon: Columns3,
    color: 'from-orange-500 to-amber-500',
  },
  {
    title: 'Görev Ekleme',
    description:
      'Hızlı ekleme ile anında görev oluşturun. Detayları sonra ekleyebilirsiniz.',
    icon: Plus,
    color: 'from-pink-500 to-rose-500',
  },
  {
    title: 'Filtre ve Sıralama',
    description:
      'Görevleri öncelik, atanan kişi veya etikete göre filtreleyin ve sıralayın.',
    icon: Filter,
    color: 'from-purple-500 to-fuchsia-500',
  },
  {
    title: 'Hazırsınız! 🎉',
    description:
      "FlowBoard'u keşfetmeye başlayın! Örnek projeler ve görevler sizi bekliyor.",
    icon: Rocket,
    color: 'from-emerald-500 to-cyan-500',
  },
];

// Confetti colors for the celebration step
const CONFETTI_COLORS = [
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#EF4444',
  '#F97316',
];

function ConfettiPiece({ index }: { index: number }) {
  const style = useMemo(() => {
    const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
    const left = Math.random() * 100;
    const delay = Math.random() * 0.5;
    const duration = 1.5 + Math.random() * 1;
    const rotation = Math.random() * 720 - 360;
    const xDrift = (Math.random() - 0.5) * 200;
    return { color, left, delay, duration, rotation, xDrift };
  }, [index]);

  return (
    <motion.div
      className="absolute top-1/2 w-2 h-2 rounded-sm"
      style={{
        left: `${style.left}%`,
        backgroundColor: style.color,
      }}
      initial={{ opacity: 0, y: 0, x: 0, scale: 0, rotate: 0 }}
      animate={{
        opacity: [0, 1, 1, 0],
        y: [-20, -120 - Math.random() * 80],
        x: style.xDrift,
        scale: [0, 1, 1, 0.5],
        rotate: style.rotation,
      }}
      transition={{
        duration: style.duration,
        delay: style.delay,
        ease: 'easeOut',
      }}
    />
  );
}

export function OnboardingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ONBOARDING);
      if (stored) {
        const state: OnboardingState = JSON.parse(stored);
        if (state.completed) {
          return;
        }
      }
      // Show onboarding after a short delay for smoother UX
      const timer = setTimeout(() => setIsOpen(true), 500);
      return () => clearTimeout(timer);
    } catch {
      setIsOpen(true);
    }
  }, []);

  const completeOnboarding = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        STORAGE_KEYS.ONBOARDING,
        JSON.stringify({ completed: true })
      );
    }
    setIsOpen(false);
  }, []);

  const nextStep = useCallback(() => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      completeOnboarding();
    }
  }, [step, completeOnboarding]);

  const prevStep = useCallback(() => {
    if (step > 0) {
      setStep((s) => s - 1);
    }
  }, [step]);

  const isLastStep = step === STEPS.length - 1;
  const isFirstStep = step === 0;
  const currentStep = STEPS[step];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Dark overlay / spotlight backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal card */}
          <motion.div
            className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* Skip button */}
            {!isLastStep && (
              <button
                onClick={completeOnboarding}
                className="absolute top-4 right-4 z-10 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                aria-label="Turu atla"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {/* Confetti on last step - covers full modal */}
            {isLastStep && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-[5]">
                {Array.from({ length: 40 }).map((_, i) => (
                  <ConfettiPiece key={i} index={i} />
                ))}
              </div>
            )}

            {/* Progress bar at top */}
            <div className="h-1 bg-slate-100 dark:bg-slate-700">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                initial={{ width: 0 }}
                animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>

            {/* Content area */}
            <div className="p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                >
                  {/* Step icon */}
                  <div className="flex justify-center mb-6 relative">
                    <motion.div
                      className={`h-20 w-20 rounded-2xl bg-gradient-to-br ${currentStep.color} flex items-center justify-center shadow-lg`}
                      initial={{ scale: 0.8, rotate: -10 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{
                        type: 'spring',
                        damping: 15,
                        stiffness: 200,
                      }}
                    >
                      <currentStep.icon className="h-10 w-10 text-white" />
                    </motion.div>

                  </div>

                  {/* Step counter */}
                  <p className="text-center text-xs font-medium text-slate-400 dark:text-slate-500 mb-2 uppercase tracking-wider">
                    {isLastStep
                      ? 'Tur Tamamlandı'
                      : `Adım ${step + 1} / ${STEPS.length}`}
                  </p>

                  {/* Title */}
                  <h2 className="text-2xl font-bold text-center text-slate-900 dark:text-slate-100 mb-3">
                    {currentStep.title}
                  </h2>

                  {/* Description */}
                  <p className="text-center text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                    {currentStep.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer with dots and navigation */}
            <div className="px-8 pb-8 flex items-center justify-between">
              {/* Step dots */}
              <div className="flex items-center gap-2">
                {STEPS.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setStep(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === step
                        ? 'w-6 bg-indigo-500'
                        : idx < step
                          ? 'w-2 bg-indigo-300 dark:bg-indigo-600'
                          : 'w-2 bg-slate-300 dark:bg-slate-600'
                    }`}
                    aria-label={`Adım ${idx + 1}`}
                  />
                ))}
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center gap-2">
                {!isFirstStep && (
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Geri
                  </button>
                )}
                {isFirstStep && (
                  <button
                    onClick={completeOnboarding}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                  >
                    Atla
                  </button>
                )}
                <button
                  onClick={nextStep}
                  className={`flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-medium text-white transition-all shadow-md hover:shadow-lg ${
                    isLastStep
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600'
                      : 'bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600'
                  }`}
                >
                  {isLastStep ? (
                    'Başlayalım!'
                  ) : (
                    <>
                      İleri
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
