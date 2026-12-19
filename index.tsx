import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ATPMethod,
  AssessmentSchedule,
  FormData,
  GRADE_OPTIONS,
  GeneratedData,
  GradeOption,
  GradeOptionId,
  MingguEfektifRow,
  Phase,
} from './types';
import { FileDown } from 'lucide-react';
import { ConfigPanel } from './components/ConfigPanel';
import { ResultWorkspace, WorkspaceTab } from './components/ResultWorkspace';
import { CrestEmblem, RubElHizbIcon } from './components/IslamicOrnaments';
import { exportCurriculumToWord } from './utils/exportWord';
import heroBannerImg from './src/assets/images/islamic_emerald_hero_1797685739167.jpg';
import crestImg from './src/assets/images/islamic_manuscript_crest_1797685737595.jpg';

const MONTHS = [
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
];

const STORAGE_KEY_RESULT = 'teachflow_last_result';
const STORAGE_KEY_FORM = 'teachflow_last_form';

const DEFAULT_GRADE_ID: GradeOptionId = 'D7';

function inferGradeOptionId(saved: Partial<FormData>): GradeOptionId {
  if (
    saved.gradeOptionId &&
    GRADE_OPTIONS.some((opt) => opt.id === saved.gradeOptionId)
  ) {
    return saved.gradeOptionId;
  }
  const legacyPhaseMap: Record<Phase, GradeOptionId> = {
    A: 'A',
    B: 'B',
    C: 'C',
    D: 'D7',
    E: 'E10',
    F: 'F11',
  };
  return (saved.phase && legacyPhaseMap[saved.phase]) || DEFAULT_GRADE_ID;
}

const DEFAULT_FORM: FormData = {
  schoolName: '',
  subject: '',
  phase: 'D',
  gradeOptionId: DEFAULT_GRADE_ID,
  cp: '',
  atpMethod: ATPMethod.KonkretAbstrak,
  classJpMap: { '7': 108 },
  jpPerMeeting: { '7': 3 },
  sts1: { month: 'September', week: 2 },
  sts2: { month: 'Maret', week: 2 },
  sas: { month: 'Desember', week: 2 },
  sat: { month: 'Juni', week: 2 },
};

function loadInitialForm(): FormData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FORM);
    if (!raw) return DEFAULT_FORM;
    const parsed = JSON.parse(raw) as Partial<FormData>;
    const gradeOptionId = inferGradeOptionId(parsed);
    const option =
      GRADE_OPTIONS.find((o) => o.id === gradeOptionId) || GRADE_OPTIONS[3];

    const classJpMap = { ...DEFAULT_FORM.classJpMap, ...(parsed.classJpMap || {}) };
    const jpPerMeeting = {
      ...DEFAULT_FORM.jpPerMeeting,
      ...(parsed.jpPerMeeting || {}),
    };
    option.classes.forEach((cls) => {
      if (!classJpMap[cls]) classJpMap[cls] = option.defaultJp;
      if (!jpPerMeeting[cls]) jpPerMeeting[cls] = option.defaultJpPerMeeting;
    });

    return {
      ...DEFAULT_FORM,
      ...parsed,
      gradeOptionId,
      phase: option.phase,
      classJpMap,
      jpPerMeeting,
    };
  } catch {
    return DEFAULT_FORM;
  }
}

function loadInitialResult(): GeneratedData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RESULT);
    return raw ? (JSON.parse(raw) as GeneratedData) : null;
  } catch {
    return null;
  }
}

function App() {
  const [formData, setFormData] = useState<FormData>(loadInitialForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedData | null>(loadInitialResult);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('TP');
  const [isSaved, setIsSaved] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const selectedGrade: GradeOption = useMemo(
    () =>
      GRADE_OPTIONS.find((opt) => opt.id === formData.gradeOptionId) ||
      GRADE_OPTIONS[3],
    [formData.gradeOptionId]
  );

  // Backward compatibility check for missing mingguEfektif
  useEffect(() => {
    if (result && !result.mingguEfektif) {
      const fallbackMingguEfektif: MingguEfektifRow[] = MONTHS.map(
        (bulan, idx) => {
          const semester = idx < 6 ? 1 : 2;
          const jumlahMinggu = 4;
          const mingguTidakEfektif = [
            'September',
            'Maret',
            'Desember',
            'Juni',
          ].includes(bulan)
            ? 2
            : 1;
          return {
            no: idx + 1,
            semester,
            bulan,
            jumlahMinggu,
            mingguEfektif: jumlahMinggu - mingguTidakEfektif,
            mingguTidakEfektif,
            keterangan: ['Desember', 'Juni'].includes(bulan)
              ? 'Asesmen Akhir / Libur Semester'
              : 'KBM Efektif / Pembiasaan',
          };
        }
      );
      setResult((prev) =>
        prev ? { ...prev, mingguEfektif: fallbackMingguEfektif } : null
      );
    }
  }, [result]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    if (!result) {
      setIsSaved(false);
      return;
    }
    const saved = localStorage.getItem(STORAGE_KEY_RESULT);
    setIsSaved(Boolean(saved && JSON.stringify(result) === saved));
  }, [result]);

  const saveToBrowser = () => {
    if (result) {
      localStorage.setItem(STORAGE_KEY_RESULT, JSON.stringify(result));
      setIsSaved(true);
    }
  };

  const handleGradeSelect = (optionId: GradeOptionId) => {
    const option = GRADE_OPTIONS.find((o) => o.id === optionId);
    if (!option) return;

    setFormData((prev) => {
      const nextJpMap = { ...prev.classJpMap };
      const nextMeetMap = { ...prev.jpPerMeeting };
      option.classes.forEach((cls) => {
        if (!nextJpMap[cls]) nextJpMap[cls] = option.defaultJp;
        if (!nextMeetMap[cls]) nextMeetMap[cls] = option.defaultJpPerMeeting;
      });
      return {
        ...prev,
        gradeOptionId: option.id,
        phase: option.phase,
        classJpMap: nextJpMap,
        jpPerMeeting: nextMeetMap,
      };
    });
  };

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleJpChange = (cls: string, val: number) => {
    setFormData((prev) => ({
      ...prev,
      classJpMap: { ...prev.classJpMap, [cls]: val },
    }));
  };

  const handleJpPerMeetingChange = (cls: string, val: number) => {
    setFormData((prev) => ({
      ...prev,
      jpPerMeeting: { ...prev.jpPerMeeting, [cls]: val },
    }));
  };

  const handleAssessmentChange = (
    type: 'sts1' | 'sts2' | 'sas' | 'sat',
    field: keyof AssessmentSchedule,
    val: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      [type]: { ...prev[type], [field]: val },
    }));
  };

  const generateCurriculum = async () => {
    if (!formData.cp.trim() || !formData.schoolName.trim() || !formData.subject.trim()) {
      setError('Mohon lengkapi Nama Madrasah/Sekolah, Mata Pelajaran, dan teks CP terlebih dahulu.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/curriculum/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolName: formData.schoolName,
          subject: formData.subject,
          gradeOptionId: formData.gradeOptionId,
          cp: formData.cp,
          atpMethod: formData.atpMethod,
          classJpMap: formData.classJpMap,
          jpPerMeeting: formData.jpPerMeeting,
          sts1: formData.sts1,
          sts2: formData.sts2,
          sas: formData.sas,
          sat: formData.sat,
        }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const errMsg =
          payload && typeof payload.error === 'string'
            ? payload.error
            : 'Terjadi kendala saat menyusun perangkat ajar. Silakan coba lagi.';
        throw new Error(errMsg);
      }

      if (!payload) {
        throw new Error('Tidak ada respons dari server penyusun.');
      }

      setResult(payload as GeneratedData);
      setActiveTab('TP');
    } catch (err: any) {
      console.error(err);
      setError(
        err?.message || 'Terjadi kendala saat menyusun perangkat ajar. Silakan coba lagi.'
      );
    } finally {
      setLoading(false);
    }
  };

  const updateResult = (
    key: keyof GeneratedData,
    index: number,
    field: string,
    value: any
  ) => {
    setResult((prev) => {
      if (!prev) return null;
      const updatedArray = [...(prev[key] as any[])];
      updatedArray[index] = { ...updatedArray[index], [field]: value };
      return { ...prev, [key]: updatedArray };
    });
  };

  const toggleProsemWeek = (rowIndex: number, month: string, week: number) => {
    setResult((prev) => {
      if (!prev) return null;
      const prosem = [...prev.prosem];
      const row = { ...prosem[rowIndex] };
      const allocations = row.scheduleAllocation
        ? row.scheduleAllocation.map((a) => ({ ...a, weeks: [...a.weeks] }))
        : [];

      let monthAlloc = allocations.find((s) => s.month === month);
      if (!monthAlloc) {
        monthAlloc = { month, weeks: [] };
        allocations.push(monthAlloc);
      }

      if (monthAlloc.weeks.includes(week)) {
        monthAlloc.weeks = monthAlloc.weeks.filter((w) => w !== week);
      } else {
        monthAlloc.weeks = [...monthAlloc.weeks, week].sort((a, b) => a - b);
      }

      row.scheduleAllocation = allocations;
      prosem[rowIndex] = row;
      return { ...prev, prosem };
    });
  };

  const handleExportWord = () => {
    if (!result) return;
    exportCurriculumToWord(result, formData, selectedGrade, MONTHS);
  };

  const clearData = () => {
    localStorage.removeItem(STORAGE_KEY_RESULT);
    setResult(null);
    setIsSaved(false);
  };

  const jumpToTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-ivory text-ink-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-ivory/95 backdrop-blur border-b border-stoneBorder">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#top"
            className="font-display text-2xl font-bold tracking-tight text-emeraldRoyal-900 whitespace-nowrap shrink-0"
          >
            TeachFlow
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-700"
          >
            <a
              href="#konfigurasi"
              className="hover:text-emeraldRoyal-900 transition-colors whitespace-nowrap shrink-0"
            >
              Konfigurasi
            </a>
            <button
              type="button"
              onClick={() => jumpToTab('TP')}
              className="hover:text-emeraldRoyal-900 transition-colors whitespace-nowrap shrink-0"
            >
              TP
            </button>
            <button
              type="button"
              onClick={() => jumpToTab('ATP')}
              className="hover:text-emeraldRoyal-900 transition-colors whitespace-nowrap shrink-0"
            >
              ATP
            </button>
            <button
              type="button"
              onClick={() => jumpToTab('PROSEM')}
              className="hover:text-emeraldRoyal-900 transition-colors whitespace-nowrap shrink-0"
            >
              Prosem
            </button>
            <button
              type="button"
              onClick={() => jumpToTab('EFEKTIF')}
              className="hover:text-emeraldRoyal-900 transition-colors whitespace-nowrap shrink-0"
            >
              Pekan Efektif
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportWord}
              disabled={!result}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 border ${
                result
                  ? 'bg-emeraldRoyal-900 border-gold-500/60 text-ivory hover:bg-emeraldRoyal-800'
                  : 'bg-parchment border-stoneBorder text-ink-400 cursor-not-allowed'
              }`}
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Unduh Word</span>
            </button>
          </div>
        </div>
      </header>

      {/* Sovereign Islamic Emerald Hero Banner */}
      <section
        id="top"
        className="relative bg-emeraldRoyal-950 text-ivory overflow-hidden border-b border-gold-500/40"
      >
        {!heroImgFailed && (
          <img
            src={heroBannerImg}
            alt="Arsitektur islami bernuansa zamrud dan ornamen geometris emas"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-emeraldRoyal-950/92 via-emeraldRoyal-900/78 to-emeraldRoyal-950/88"
          aria-hidden="true"
        />

        <div className="relative max-w-[1440px] mx-auto px-6 py-10 sm:py-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <p
              dir="rtl"
              lang="ar"
              className="text-gold-300 text-lg sm:text-xl font-serif mb-2 tracking-wide"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-ivory leading-[1.12] text-balance tracking-tight">
              Perangkat Ajar Madrasah &amp; Sekolah yang Terarah
            </h1>
            <p className="text-sm sm:text-base text-gold-100/90 mt-3 leading-relaxed max-w-xl">
              Susun TP, ATP, Program Tahunan, Program Semester, dan Rincian Pekan Efektif dengan pemisahan mandiri untuk Kelas 7, 8, 9, 10, 11, dan 12.
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-5 shrink-0 bg-emeraldRoyal-950/55 border border-gold-400/35 rounded-xl px-6 py-5 backdrop-blur-sm">
            <CrestEmblem
              src={crestImg}
              alt="Ornamen bintang delapan sudut islami"
              sizeClass="w-16 h-16"
            />
            <div className="space-y-1">
              <div className="text-xs text-gold-300 font-medium">
                Sasaran Aktif
              </div>
              <div className="font-display text-2xl font-semibold text-ivory leading-none">
                {selectedGrade.label}
              </div>
              <div className="text-xs text-gold-100/80 tabular-nums">
                {selectedGrade.levelLabel} · {selectedGrade.classes.map((c) => `${formData.classJpMap[c] || selectedGrade.defaultJp} JP`).join(' / ')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4">
          <ConfigPanel
            formData={formData}
            selectedGrade={selectedGrade}
            months={MONTHS}
            loading={loading}
            error={error}
            hasResult={Boolean(result)}
            onFieldChange={handleInputChange}
            onGradeSelect={handleGradeSelect}
            onJpChange={handleJpChange}
            onJpPerMeetingChange={handleJpPerMeetingChange}
            onAssessmentChange={handleAssessmentChange}
            onGenerate={generateCurriculum}
            onClearData={clearData}
          />
        </div>

        <div id="workspace" className="lg:col-span-8 min-w-0">
          <ResultWorkspace
            result={result}
            loading={loading}
            activeTab={activeTab}
            isSaved={isSaved}
            selectedGrade={selectedGrade}
            months={MONTHS}
            crestImg={crestImg}
            onTabChange={setActiveTab}
            onSave={saveToBrowser}
            onExportWord={handleExportWord}
            onUpdateResult={updateResult}
            onToggleProsemWeek={toggleProsemWeek}
          />
        </div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-stoneBorder bg-parchment/50 mt-8">
        <div className="max-w-[1440px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-500">
          <div className="flex items-center gap-2.5">
            <RubElHizbIcon className="w-4 h-4 text-gold-600 shrink-0" />
            <span>TeachFlow Gen. ATP · Kurikulum Merdeka Sekolah &amp; Madrasah</span>
          </div>
          <span>Kelas 7–12 dipisah mandiri untuk kemudahan penyusunan perangkat ajar</span>
        </div>
      </footer>
    </div>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
