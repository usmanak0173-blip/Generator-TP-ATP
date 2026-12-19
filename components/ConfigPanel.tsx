import React, { useState } from 'react';
import {
  ATPMethod,
  AssessmentSchedule,
  EducationLevel,
  FormData,
  GRADE_OPTIONS,
  GradeOption,
  GradeOptionId,
} from '../types';
import { BookOpen, Loader2, RotateCcw } from 'lucide-react';
import { IslamicDivider } from './IslamicOrnaments';

interface ConfigPanelProps {
  formData: FormData;
  selectedGrade: GradeOption;
  months: string[];
  loading: boolean;
  error: string | null;
  hasResult: boolean;
  onFieldChange: (field: keyof FormData, value: any) => void;
  onGradeSelect: (optionId: GradeOptionId) => void;
  onJpChange: (cls: string, val: number) => void;
  onJpPerMeetingChange: (cls: string, val: number) => void;
  onAssessmentChange: (
    type: 'sts1' | 'sts2' | 'sas' | 'sat',
    field: keyof AssessmentSchedule,
    val: any
  ) => void;
  onGenerate: () => void;
  onClearData: () => void;
}

const LEVELS: Array<{ id: EducationLevel; label: string }> = [
  { id: 'SD_MI', label: 'SD / MI' },
  { id: 'SMP_MTS', label: 'SMP / MTs' },
  { id: 'SMA_MA', label: 'SMA / MA' },
];

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  formData,
  selectedGrade,
  months,
  loading,
  error,
  hasResult,
  onFieldChange,
  onGradeSelect,
  onJpChange,
  onJpPerMeetingChange,
  onAssessmentChange,
  onGenerate,
  onClearData,
}) => {
  const [confirmingClear, setConfirmingClear] = useState(false);

  const activeLevelOptions = GRADE_OPTIONS.filter(
    (opt) => opt.level === selectedGrade.level
  );

  const handleLevelSwitch = (level: EducationLevel) => {
    if (level === selectedGrade.level) return;
    const firstOption = GRADE_OPTIONS.find((opt) => opt.level === level);
    if (firstOption) {
      onGradeSelect(firstOption.id);
    }
  };

  return (
    <section
      id="konfigurasi"
      className="bg-white border border-stoneBorder rounded-xl p-6 sm:p-7"
    >
      <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-stoneBorder">
        <div>
          <h2 className="font-display text-2xl font-semibold text-emeraldRoyal-900 tracking-tight">
            Konfigurasi Kurikulum
          </h2>
          <p className="text-xs text-ink-500 mt-1">
            Atur identitas, kelas sasaran, CP, dan kalender asesmen.
          </p>
        </div>
        <span className="text-xs font-medium text-gold-700 whitespace-nowrap shrink-0">
          {selectedGrade.shortLabel} · Fase {selectedGrade.phase}
        </span>
      </div>

      <div className="mt-6 space-y-6">
        {/* Jenjang & Pilihan Kelas Terpisah */}
        <div>
          <label className="block text-xs font-semibold text-ink-700 mb-2">
            Jenjang Pendidikan &amp; Kelas
          </label>
          <div className="grid grid-cols-3 gap-1 p-1 bg-parchment rounded-lg">
            {LEVELS.map((lvl) => {
              const isActive = selectedGrade.level === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleLevelSwitch(lvl.id)}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-emeraldRoyal-900 text-ivory'
                      : 'text-ink-700 hover:text-emeraldRoyal-900'
                  }`}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2 mt-2.5">
            {activeLevelOptions.map((opt) => {
              const isSelected = opt.id === selectedGrade.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onGradeSelect(opt.id)}
                  className={`py-2.5 px-2 rounded-lg border text-center transition-all ${
                    isSelected
                      ? 'border-gold-500 bg-gold-100/70 text-emeraldRoyal-950 font-semibold'
                      : 'border-stoneBorder bg-ivory/60 text-ink-700 hover:border-gold-400'
                  }`}
                >
                  <div className="text-xs leading-tight whitespace-nowrap">
                    {opt.shortLabel}
                  </div>
                  <div className="text-[11px] text-ink-500 mt-0.5 tabular-nums whitespace-nowrap">
                    {opt.level === 'SD_MI'
                      ? `Kls ${opt.classes.join('–')}`
                      : `Fase ${opt.phase}`}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-ink-500 mt-2">
            {selectedGrade.description}. Kelas 7–12 dipisah mandiri agar penyusunan TP, ATP, Prota, dan Prosem lebih fokus.
          </p>
        </div>

        <IslamicDivider />

        {/* Identitas Madrasah & Mapel */}
        <div className="space-y-4">
          <div>
            <label
              htmlFor="schoolName"
              className="block text-xs font-semibold text-ink-700 mb-1.5"
            >
              Nama Madrasah / Sekolah
            </label>
            <input
              id="schoolName"
              type="text"
              className="w-full px-3.5 py-2.5 bg-ivory/40 border border-stoneBorder rounded-lg text-sm text-ink-900 placeholder:text-ink-400 focus:bg-white focus:border-emeraldRoyal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 transition-colors"
              value={formData.schoolName}
              onChange={(e) => onFieldChange('schoolName', e.target.value)}
              placeholder="Contoh: MTsN 1 / MA Al-Hikmah"
            />
          </div>

          <div>
            <label
              htmlFor="subject"
              className="block text-xs font-semibold text-ink-700 mb-1.5"
            >
              Mata Pelajaran
            </label>
            <input
              id="subject"
              type="text"
              className="w-full px-3.5 py-2.5 bg-ivory/40 border border-stoneBorder rounded-lg text-sm text-ink-900 placeholder:text-ink-400 focus:bg-white focus:border-emeraldRoyal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 transition-colors"
              value={formData.subject}
              onChange={(e) => onFieldChange('subject', e.target.value)}
              placeholder="Contoh: Fikih, Al-Qur'an Hadis, Matematika"
            />
          </div>

          <div>
            <label
              htmlFor="atpMethod"
              className="block text-xs font-semibold text-ink-700 mb-1.5"
            >
              Metode Pengurutan ATP
            </label>
            <select
              id="atpMethod"
              className="w-full px-3.5 py-2.5 bg-ivory/40 border border-stoneBorder rounded-lg text-sm text-ink-900 focus:bg-white focus:border-emeraldRoyal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 transition-colors"
              value={formData.atpMethod}
              onChange={(e) => onFieldChange('atpMethod', e.target.value)}
            >
              {Object.values(ATPMethod).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="cp"
              className="block text-xs font-semibold text-ink-700 mb-1.5"
            >
              Capaian Pembelajaran (CP)
            </label>
            <textarea
              id="cp"
              className="w-full px-3.5 py-2.5 bg-ivory/40 border border-stoneBorder rounded-lg text-sm text-ink-900 placeholder:text-ink-400 h-28 resize-y focus:bg-white focus:border-emeraldRoyal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 transition-colors leading-relaxed"
              value={formData.cp}
              onChange={(e) => onFieldChange('cp', e.target.value)}
              placeholder={`Tempel teks CP untuk ${selectedGrade.label} di sini...`}
            />
          </div>
        </div>

        {/* Alokasi Waktu JP */}
        <div className="pt-5 border-t border-stoneBorder">
          <h3 className="text-xs font-semibold text-emeraldRoyal-900 mb-3">
            Alokasi Jam Pelajaran (JP)
          </h3>
          <div className="space-y-3">
            {selectedGrade.classes.map((cls) => (
              <div
                key={cls}
                className="flex flex-col gap-2 pb-3 last:pb-0 border-b last:border-b-0 border-stoneBorder/70"
              >
                <div className="text-xs font-medium text-gold-700">
                  Kelas {cls} · Fase {selectedGrade.phase}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`jp-year-${cls}`}
                      className="block text-[11px] text-ink-500 mb-1"
                    >
                      JP / Tahun
                    </label>
                    <input
                      id={`jp-year-${cls}`}
                      type="number"
                      min={1}
                      className="w-full px-3 py-2 bg-ivory/40 border border-stoneBorder rounded-lg text-sm tabular-nums text-ink-900 focus:bg-white focus:border-emeraldRoyal-700 focus:outline-none"
                      value={formData.classJpMap[cls] ?? ''}
                      onChange={(e) =>
                        onJpChange(cls, parseInt(e.target.value, 10) || 0)
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`jp-meet-${cls}`}
                      className="block text-[11px] text-ink-500 mb-1"
                    >
                      JP / Pertemuan
                    </label>
                    <input
                      id={`jp-meet-${cls}`}
                      type="number"
                      min={1}
                      className="w-full px-3 py-2 bg-ivory/40 border border-stoneBorder rounded-lg text-sm tabular-nums text-ink-900 focus:bg-white focus:border-emeraldRoyal-700 focus:outline-none"
                      value={formData.jpPerMeeting[cls] ?? ''}
                      onChange={(e) =>
                        onJpPerMeetingChange(
                          cls,
                          parseInt(e.target.value, 10) || 0
                        )
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Jadwal Asesmen */}
        <div className="pt-5 border-t border-stoneBorder">
          <h3 className="text-xs font-semibold text-emeraldRoyal-900 mb-3">
            Perkiraan Jadwal Asesmen
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { label: 'STS 1 (Ganjil)', key: 'sts1' },
                { label: 'SAS (Ganjil)', key: 'sas' },
                { label: 'STS 2 (Genap)', key: 'sts2' },
                { label: 'SAT (Genap)', key: 'sat' },
              ] as const
            ).map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="text-[11px] font-medium text-ink-500">
                  {item.label}
                </div>
                <div className="flex gap-1.5">
                  <select
                    aria-label={`Bulan ${item.label}`}
                    className="flex-1 min-w-0 px-2 py-1.5 bg-ivory/40 border border-stoneBorder rounded-md text-xs text-ink-900 focus:bg-white focus:border-emeraldRoyal-700 focus:outline-none"
                    value={formData[item.key].month}
                    onChange={(e) =>
                      onAssessmentChange(item.key, 'month', e.target.value)
                    }
                  >
                    {months.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={`Minggu ${item.label}`}
                    className="w-16 shrink-0 px-1.5 py-1.5 bg-ivory/40 border border-stoneBorder rounded-md text-xs tabular-nums text-ink-900 focus:bg-white focus:border-emeraldRoyal-700 focus:outline-none"
                    value={formData[item.key].week}
                    onChange={(e) =>
                      onAssessmentChange(
                        item.key,
                        'week',
                        parseInt(e.target.value, 10)
                      )
                    }
                  >
                    {[1, 2, 3, 4, 5].map((w) => (
                      <option key={w} value={w}>
                        M{w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 space-y-2.5">
          <button
            type="button"
            onClick={onGenerate}
            disabled={loading}
            className={`w-full py-3 px-5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all border whitespace-nowrap ${
              loading
                ? 'bg-emeraldRoyal-800/60 border-transparent text-ivory/80 cursor-not-allowed'
                : 'bg-emeraldRoyal-900 border-gold-500/70 text-ivory hover:bg-emeraldRoyal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-gold-300" />
                <span>Menyusun Perangkat...</span>
              </>
            ) : (
              <>
                <BookOpen className="w-4 h-4 text-gold-300" />
                <span>Susun Perangkat {selectedGrade.shortLabel}</span>
              </>
            )}
          </button>

          {hasResult && !confirmingClear && (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="w-full py-2 px-4 rounded-lg text-xs font-medium text-ink-500 hover:text-ink-900 hover:bg-parchment/80 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Bersihkan Hasil Tersimpan</span>
            </button>
          )}

          {hasResult && confirmingClear && (
            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <span className="text-ink-700">Hapus hasil tersimpan?</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="px-2.5 py-1 rounded text-ink-600 hover:bg-parchment whitespace-nowrap"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingClear(false);
                    onClearData();
                  }}
                  className="px-2.5 py-1 rounded bg-red-700 text-white font-medium hover:bg-red-800 whitespace-nowrap"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="text-xs text-red-800 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-lg leading-relaxed"
            >
              {error}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
