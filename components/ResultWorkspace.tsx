import React from 'react';
import { GeneratedData, GradeOption } from '../types';
import { Check, CheckCircle2, FileDown, Save } from 'lucide-react';
import { CrestEmblem, IslamicDivider } from './IslamicOrnaments';

export type WorkspaceTab = 'TP' | 'ATP' | 'PROTA' | 'PROSEM' | 'EFEKTIF';

interface ResultWorkspaceProps {
  result: GeneratedData | null;
  loading: boolean;
  activeTab: WorkspaceTab;
  isSaved: boolean;
  selectedGrade: GradeOption;
  months: string[];
  crestImg: string;
  onTabChange: (tab: WorkspaceTab) => void;
  onSave: () => void;
  onExportWord: () => void;
  onUpdateResult: (
    key: keyof GeneratedData,
    index: number,
    field: string,
    value: any
  ) => void;
  onToggleProsemWeek: (rowIndex: number, month: string, week: number) => void;
}

const TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'TP', label: 'TP' },
  { id: 'ATP', label: 'ATP' },
  { id: 'PROTA', label: 'Prota' },
  { id: 'PROSEM', label: 'Prosem' },
  { id: 'EFEKTIF', label: 'Pekan Efektif' },
];

const EditableCell: React.FC<{
  value: any;
  onChange: (val: any) => void;
  type?: 'text' | 'number';
  isTextArea?: boolean;
  align?: 'left' | 'center';
}> = ({ value, onChange, type = 'text', isTextArea = false, align = 'left' }) => {
  const alignClass = align === 'center' ? 'text-center' : 'text-left';

  if (isTextArea) {
    return (
      <textarea
        className={`w-full min-h-[36px] px-1.5 py-1 border border-transparent rounded bg-transparent focus:bg-white focus:border-gold-400 focus:outline-none resize-none transition-colors text-inherit leading-relaxed ${alignClass}`}
        value={value ?? ''}
        rows={2}
        onInput={(e) => {
          const target = e.target as HTMLTextAreaElement;
          target.style.height = 'auto';
          target.style.height = `${target.scrollHeight}px`;
        }}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  return (
    <input
      type={type}
      className={`w-full px-1.5 py-1 border border-transparent rounded bg-transparent focus:bg-white focus:border-gold-400 focus:outline-none transition-colors text-inherit tabular-nums ${alignClass}`}
      value={value ?? ''}
      onChange={(e) =>
        onChange(type === 'number' ? parseInt(e.target.value, 10) || 0 : e.target.value)
      }
    />
  );
};

export const ResultWorkspace: React.FC<ResultWorkspaceProps> = ({
  result,
  loading,
  activeTab,
  isSaved,
  selectedGrade,
  months,
  crestImg,
  onTabChange,
  onSave,
  onExportWord,
  onUpdateResult,
  onToggleProsemWeek,
}) => {
  if (loading) {
    return (
      <section className="bg-white border border-stoneBorder rounded-xl p-8 sm:p-12 min-h-[560px] flex flex-col justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="flex justify-center mb-6">
            <CrestEmblem src={crestImg} alt="Ornamen geometris islami" sizeClass="w-20 h-20" />
          </div>
          <h3 className="font-display text-3xl font-semibold text-emeraldRoyal-900">
            Sedang Menyusun Dokumen
          </h3>
          <p className="text-sm text-ink-500 mt-2 leading-relaxed">
            Menyelaraskan Tujuan Pembelajaran, ATP, Prota, Prosem, dan Rincian Pekan Efektif khusus untuk {selectedGrade.label}.
          </p>
          <IslamicDivider className="my-6" />
          <div className="space-y-3 text-left">
            <div className="h-3.5 bg-parchment rounded w-full animate-pulse" />
            <div className="h-3.5 bg-parchment rounded w-5/6 animate-pulse" />
            <div className="h-3.5 bg-parchment rounded w-4/6 animate-pulse" />
          </div>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="bg-white border border-stoneBorder rounded-xl p-8 sm:p-14 min-h-[560px] flex flex-col items-center justify-center text-center islamic-lattice">
        <div className="bg-white/95 border border-stoneBorder/80 rounded-xl px-8 py-10 max-w-lg w-full">
          <div className="flex justify-center mb-5">
            <CrestEmblem src={crestImg} alt="Lambang geometris islami" sizeClass="w-20 h-20" />
          </div>
          <p className="text-xs font-medium text-gold-700 tracking-wide mb-1.5">
            {selectedGrade.levelLabel} · {selectedGrade.label}
          </p>
          <h3 className="font-display text-3xl sm:text-4xl font-semibold text-emeraldRoyal-900 text-balance">
            Ruang Kerja Perangkat Ajar
          </h3>
          <p className="text-sm text-ink-500 mt-3 leading-relaxed">
            Lengkapi konfigurasi di samping lalu tekan tombol susun perangkat untuk menghasilkan TP, ATP, Prota, Prosem, dan Rincian Pekan Efektif yang siap diedit serta diunduh ke format Word.
          </p>

          <IslamicDivider className="my-7" />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left text-xs text-ink-700">
            <div>
              <div className="font-mono text-gold-700 font-semibold mb-1 tabular-nums">01</div>
              <p className="leading-relaxed text-ink-500">
                Pilih jenjang dan kelas secara terpisah (Kelas 7–12 mandiri).
              </p>
            </div>
            <div>
              <div className="font-mono text-gold-700 font-semibold mb-1 tabular-nums">02</div>
              <p className="leading-relaxed text-ink-500">
                Edit langsung teks tabel dan tandai minggu pada kisi Prosem.
              </p>
            </div>
            <div>
              <div className="font-mono text-gold-700 font-semibold mb-1 tabular-nums">03</div>
              <p className="leading-relaxed text-ink-500">
                Simpan di perangkat atau unduh dokumen rapi ke Microsoft Word.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white border border-stoneBorder rounded-xl overflow-hidden">
      {/* Workspace Toolbar */}
      <div className="px-5 py-4 border-b border-stoneBorder flex flex-wrap gap-3 justify-between items-center bg-ivory/70">
        <div
          className="flex flex-wrap gap-1 p-1 bg-parchment rounded-lg"
          role="tablist"
          aria-label="Dokumen Kurikulum"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-emeraldRoyal-900 text-ivory'
                    : 'text-ink-700 hover:text-emeraldRoyal-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isSaved ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emeraldRoyal-800 whitespace-nowrap shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 text-gold-600" />
              <span>Tersimpan</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={onSave}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-gold-500/70 bg-gold-100/70 text-emeraldRoyal-950 rounded-lg hover:bg-gold-200/70 transition-colors text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5 text-gold-700" />
              <span>Simpan</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExportWord}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emeraldRoyal-900 text-ivory rounded-lg hover:bg-emeraldRoyal-800 transition-colors text-xs font-semibold border border-gold-500/50 whitespace-nowrap shrink-0"
          >
            <FileDown className="w-3.5 h-3.5 text-gold-300" />
            <span>Unduh Word</span>
          </button>
        </div>
      </div>

      {/* Document Content */}
      <div className="p-5 sm:p-6 overflow-x-auto custom-scrollbar">
        {activeTab === 'TP' && (
          <div>
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold text-emeraldRoyal-900">
                Tujuan Pembelajaran
              </h3>
              <span className="text-xs text-ink-500 tabular-nums whitespace-nowrap">
                {result.tujuanPembelajaran.length} butir · {selectedGrade.label}
              </span>
            </div>
            <table className="min-w-[820px] w-full text-xs border-collapse">
              <thead>
                <tr className="bg-emeraldRoyal-900 text-ivory">
                  <th className="border border-emeraldRoyal-800 px-2.5 py-2.5 text-center w-12 font-semibold">
                    No
                  </th>
                  <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left w-36 font-semibold">
                    Elemen
                  </th>
                  <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left font-semibold">
                    Capaian Pembelajaran
                  </th>
                  <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left w-36 font-semibold">
                    Materi
                  </th>
                  <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left w-32 font-semibold">
                    Kompetensi
                  </th>
                  <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left font-semibold">
                    Tujuan Pembelajaran
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.tujuanPembelajaran.map((row, idx) => (
                  <tr
                    key={idx}
                    className="odd:bg-white even:bg-ivory/60 hover:bg-emeraldRoyal-50/60 transition-colors"
                  >
                    <td className="border border-stoneBorder p-1 align-top">
                      <EditableCell
                        value={row.no}
                        onChange={(v) =>
                          onUpdateResult('tujuanPembelajaran', idx, 'no', v)
                        }
                        type="number"
                        align="center"
                      />
                    </td>
                    <td className="border border-stoneBorder p-1 align-top font-medium text-emeraldRoyal-900">
                      <EditableCell
                        value={row.elemen}
                        onChange={(v) =>
                          onUpdateResult('tujuanPembelajaran', idx, 'elemen', v)
                        }
                        isTextArea
                      />
                    </td>
                    <td className="border border-stoneBorder p-1 align-top text-ink-700">
                      <EditableCell
                        value={row.capaianPembelajaran}
                        onChange={(v) =>
                          onUpdateResult(
                            'tujuanPembelajaran',
                            idx,
                            'capaianPembelajaran',
                            v
                          )
                        }
                        isTextArea
                      />
                    </td>
                    <td className="border border-stoneBorder p-1 align-top font-medium text-ink-900">
                      <EditableCell
                        value={row.materi}
                        onChange={(v) =>
                          onUpdateResult('tujuanPembelajaran', idx, 'materi', v)
                        }
                        isTextArea
                      />
                    </td>
                    <td className="border border-stoneBorder p-1 align-top text-ink-700">
                      <EditableCell
                        value={row.kompetensi}
                        onChange={(v) =>
                          onUpdateResult(
                            'tujuanPembelajaran',
                            idx,
                            'kompetensi',
                            v
                          )
                        }
                        isTextArea
                      />
                    </td>
                    <td className="border border-stoneBorder p-1 align-top text-ink-900">
                      <EditableCell
                        value={row.tujuanPembelajaran}
                        onChange={(v) =>
                          onUpdateResult(
                            'tujuanPembelajaran',
                            idx,
                            'tujuanPembelajaran',
                            v
                          )
                        }
                        isTextArea
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'ATP' && (
          <div>
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold text-emeraldRoyal-900">
                Alur Tujuan Pembelajaran
              </h3>
              <span className="text-xs text-ink-500 tabular-nums whitespace-nowrap">
                {result.atp.length} alur · {selectedGrade.label}
              </span>
            </div>
            <table className="min-w-[880px] w-full text-xs border-collapse">
              <thead>
                <tr className="bg-emeraldRoyal-900 text-ivory">
                  <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-14 font-semibold">
                    Kls
                  </th>
                  <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-14 font-semibold">
                    Smt
                  </th>
                  <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left font-semibold">
                    Materi &amp; Tujuan Pembelajaran
                  </th>
                  <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-16 font-semibold">
                    JP
                  </th>
                  <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left w-52 font-semibold">
                    Asesmen (Formatif / Sumatif)
                  </th>
                  <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left w-52 font-semibold">
                    Profil Lulusan &amp; Panca Cinta
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.atp.map((row, idx) => (
                  <tr
                    key={idx}
                    className="odd:bg-white even:bg-ivory/60 hover:bg-emeraldRoyal-50/60 transition-colors"
                  >
                    <td className="border border-stoneBorder p-1 align-top font-medium">
                      <EditableCell
                        value={row.kelas}
                        onChange={(v) => onUpdateResult('atp', idx, 'kelas', v)}
                        align="center"
                      />
                    </td>
                    <td className="border border-stoneBorder p-1 align-top">
                      <EditableCell
                        value={row.semester}
                        onChange={(v) =>
                          onUpdateResult('atp', idx, 'semester', v)
                        }
                        type="number"
                        align="center"
                      />
                    </td>
                    <td className="border border-stoneBorder p-1.5 align-top">
                      <div className="font-semibold text-emeraldRoyal-900">
                        <EditableCell
                          value={row.materi}
                          onChange={(v) =>
                            onUpdateResult('atp', idx, 'materi', v)
                          }
                          isTextArea
                        />
                      </div>
                      <div className="border-t border-stoneBorder/70 mt-1 pt-1 text-ink-700">
                        <EditableCell
                          value={row.tujuanPembelajaran}
                          onChange={(v) =>
                            onUpdateResult('atp', idx, 'tujuanPembelajaran', v)
                          }
                          isTextArea
                        />
                      </div>
                    </td>
                    <td className="border border-stoneBorder p-1 align-top font-semibold text-gold-700">
                      <EditableCell
                        value={row.alokasiWaktu}
                        onChange={(v) =>
                          onUpdateResult('atp', idx, 'alokasiWaktu', v)
                        }
                        type="number"
                        align="center"
                      />
                    </td>
                    <td className="border border-stoneBorder p-1.5 align-top">
                      <div className="text-[11px] font-medium text-emeraldRoyal-800 px-1">
                        Formatif
                      </div>
                      <EditableCell
                        value={row.asesmenFormatif}
                        onChange={(v) =>
                          onUpdateResult('atp', idx, 'asesmenFormatif', v)
                        }
                        isTextArea
                      />
                      <div className="text-[11px] font-medium text-gold-700 px-1 mt-1 pt-1 border-t border-stoneBorder/70">
                        Sumatif
                      </div>
                      <EditableCell
                        value={row.asesmenSumatif}
                        onChange={(v) =>
                          onUpdateResult('atp', idx, 'asesmenSumatif', v)
                        }
                        isTextArea
                      />
                    </td>
                    <td className="border border-stoneBorder p-1.5 align-top">
                      <div className="text-[11px] font-medium text-ink-500 px-1">
                        Profil Lulusan
                      </div>
                      <EditableCell
                        value={(row.profilLulusan || []).join(', ')}
                        onChange={(v) =>
                          onUpdateResult(
                            'atp',
                            idx,
                            'profilLulusan',
                            v.split(',').map((s: string) => s.trim())
                          )
                        }
                        isTextArea
                      />
                      <div className="text-[11px] font-medium text-emeraldRoyal-800 px-1 mt-1 pt-1 border-t border-stoneBorder/70">
                        Panca Cinta
                      </div>
                      <EditableCell
                        value={(row.topikPancaCinta || []).join(', ')}
                        onChange={(v) =>
                          onUpdateResult(
                            'atp',
                            idx,
                            'topikPancaCinta',
                            v.split(',').map((s: string) => s.trim())
                          )
                        }
                        isTextArea
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'PROTA' && (
          <div className="space-y-8">
            {Array.from(new Set(result.prota.map((p) => String(p.kelas))))
              .sort((a, b) => Number(a) - Number(b))
              .map((cls) => {
                const rows = result.prota.filter(
                  (r) => String(r.kelas) === cls
                );
                const totalJp = rows.reduce(
                  (sum, r) => sum + (Number(r.alokasiWaktu) || 0),
                  0
                );
                return (
                  <div key={cls}>
                    <div className="mb-3 flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-2xl font-semibold text-emeraldRoyal-900">
                        Program Tahunan — Kelas {cls}
                      </h3>
                      <span className="text-xs text-gold-700 font-medium tabular-nums whitespace-nowrap">
                        Total {totalJp} JP · Fase {selectedGrade.phase}
                      </span>
                    </div>
                    <table className="w-full text-xs border-collapse min-w-[600px]">
                      <thead>
                        <tr className="bg-emeraldRoyal-900 text-ivory">
                          <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-12 font-semibold">
                            No
                          </th>
                          <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-20 font-semibold">
                            Semester
                          </th>
                          <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left font-semibold">
                            Materi / Tujuan Pembelajaran
                          </th>
                          <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-24 font-semibold">
                            JP
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row, idx) => {
                          const originalIdx = result.prota.indexOf(row);
                          return (
                            <tr
                              key={idx}
                              className="odd:bg-white even:bg-ivory/60 hover:bg-emeraldRoyal-50/60 transition-colors"
                            >
                              <td className="border border-stoneBorder p-1.5 text-center font-mono text-ink-500 tabular-nums align-top">
                                {idx + 1}
                              </td>
                              <td className="border border-stoneBorder p-1 align-top">
                                <EditableCell
                                  value={row.semester}
                                  onChange={(v) =>
                                    onUpdateResult(
                                      'prota',
                                      originalIdx,
                                      'semester',
                                      v
                                    )
                                  }
                                  type="number"
                                  align="center"
                                />
                              </td>
                              <td className="border border-stoneBorder p-1.5 align-top">
                                <div className="font-semibold text-emeraldRoyal-900">
                                  <EditableCell
                                    value={row.materi}
                                    onChange={(v) =>
                                      onUpdateResult(
                                        'prota',
                                        originalIdx,
                                        'materi',
                                        v
                                      )
                                    }
                                    isTextArea
                                  />
                                </div>
                                <div className="text-ink-700 mt-1 pt-1 border-t border-stoneBorder/70">
                                  <EditableCell
                                    value={row.tujuanPembelajaran}
                                    onChange={(v) =>
                                      onUpdateResult(
                                        'prota',
                                        originalIdx,
                                        'tujuanPembelajaran',
                                        v
                                      )
                                    }
                                    isTextArea
                                  />
                                </div>
                              </td>
                              <td className="border border-stoneBorder p-1 align-top font-semibold text-gold-700">
                                <EditableCell
                                  value={row.alokasiWaktu}
                                  onChange={(v) =>
                                    onUpdateResult(
                                      'prota',
                                      originalIdx,
                                      'alokasiWaktu',
                                      v
                                    )
                                  }
                                  type="number"
                                  align="center"
                                />
                              </td>
                            </tr>
                          );
                        })}
                        <tr className="bg-gold-100/70 font-semibold text-emeraldRoyal-950">
                          <td
                            colSpan={3}
                            className="border border-stoneBorder px-3 py-2.5 text-right"
                          >
                            Total Alokasi Jam Pelajaran / Tahun
                          </td>
                          <td className="border border-stoneBorder px-2 py-2.5 text-center font-mono tabular-nums">
                            {totalJp}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })}
          </div>
        )}

        {activeTab === 'PROSEM' && (
          <div className="space-y-10">
            {Array.from(
              new Set(result.prosem.map((p) => `${p.kelas}-${p.semester}`))
            )
              .sort((a: string, b: string) => {
                const [cA, sA] = a.split('-').map(Number);
                const [cB, sB] = b.split('-').map(Number);
                if (cA !== cB) return (cA || 0) - (cB || 0);
                return (sA || 0) - (sB || 0);
              })
              .map((groupKey: string) => {
                const [cls, sem] = groupKey.split('-');
                const rowsWithIndices = result.prosem
                  .map((row, originalIndex) => ({ row, originalIndex }))
                  .filter(
                    (item) =>
                      String(item.row.kelas) === cls &&
                      Number(item.row.semester) === Number(sem)
                  );

                const relevantMonths =
                  sem === '1' ? months.slice(0, 6) : months.slice(6, 12);

                return (
                  <div key={groupKey}>
                    <div className="mb-3 flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-2xl font-semibold text-emeraldRoyal-900">
                        Program Semester — Kelas {cls}, Semester{' '}
                        {sem === '1' ? 'Ganjil' : 'Genap'}
                      </h3>
                      <span className="text-xs text-ink-500 whitespace-nowrap">
                        Klik sel minggu 1–5 untuk menandai
                      </span>
                    </div>
                    <div className="overflow-x-auto custom-scrollbar">
                      <table className="w-full min-w-[960px] text-[11px] border-collapse table-fixed">
                        <thead>
                          <tr className="bg-emeraldRoyal-900 text-ivory">
                            <th
                              className="border border-emeraldRoyal-800 p-1.5 w-9 font-semibold"
                              rowSpan={2}
                            >
                              No
                            </th>
                            <th
                              className="border border-emeraldRoyal-800 p-2 w-52 text-left font-semibold"
                              rowSpan={2}
                            >
                              Materi / Tujuan Pembelajaran
                            </th>
                            <th
                              className="border border-emeraldRoyal-800 p-1.5 w-10 font-semibold"
                              rowSpan={2}
                            >
                              JP
                            </th>
                            {relevantMonths.map((m) => (
                              <th
                                key={m}
                                className="border border-emeraldRoyal-800 p-1.5 font-semibold text-center text-gold-200"
                                colSpan={5}
                              >
                                {m}
                              </th>
                            ))}
                          </tr>
                          <tr className="bg-parchment text-ink-700">
                            {relevantMonths.map((m) => (
                              <React.Fragment key={m + 'weeks'}>
                                {[1, 2, 3, 4, 5].map((w) => (
                                  <th
                                    key={w}
                                    className="border border-stoneBorder py-1 text-[10px] w-6 tabular-nums font-medium"
                                  >
                                    {w}
                                  </th>
                                ))}
                              </React.Fragment>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {rowsWithIndices.map(({ row, originalIndex }, idx) => {
                            const isSpecial =
                              row.isAssessment ||
                              row.assessmentType === 'Cadangan';
                            return (
                              <tr
                                key={idx}
                                className={
                                  isSpecial
                                    ? 'bg-gold-100/60'
                                    : 'odd:bg-white even:bg-ivory/50'
                                }
                              >
                                <td className="border border-stoneBorder p-0.5 text-center text-ink-500">
                                  <EditableCell
                                    value={row.no}
                                    onChange={(v) =>
                                      onUpdateResult(
                                        'prosem',
                                        originalIndex,
                                        'no',
                                        v
                                      )
                                    }
                                    type="number"
                                    align="center"
                                  />
                                </td>
                                <td className="border border-stoneBorder p-1.5 align-top">
                                  <div className="font-semibold text-emeraldRoyal-900">
                                    <EditableCell
                                      value={row.assessmentType || row.materi}
                                      onChange={(v) =>
                                        onUpdateResult(
                                          'prosem',
                                          originalIndex,
                                          row.assessmentType
                                            ? 'assessmentType'
                                            : 'materi',
                                          v
                                        )
                                      }
                                      isTextArea
                                    />
                                  </div>
                                  {!row.assessmentType && (
                                    <div className="text-ink-700 mt-0.5 border-t border-stoneBorder/60 pt-0.5">
                                      <EditableCell
                                        value={row.tujuanPembelajaran}
                                        onChange={(v) =>
                                          onUpdateResult(
                                            'prosem',
                                            originalIndex,
                                            'tujuanPembelajaran',
                                            v
                                          )
                                        }
                                        isTextArea
                                      />
                                    </div>
                                  )}
                                </td>
                                <td className="border border-stoneBorder p-0.5 text-center font-semibold text-gold-700">
                                  <EditableCell
                                    value={row.alokasiWaktu}
                                    onChange={(v) =>
                                      onUpdateResult(
                                        'prosem',
                                        originalIndex,
                                        'alokasiWaktu',
                                        v
                                      )
                                    }
                                    type="number"
                                    align="center"
                                  />
                                </td>
                                {relevantMonths.map((m) => {
                                  const alloc = row.scheduleAllocation?.find(
                                    (s) => s.month === m
                                  );
                                  const weeks = alloc ? alloc.weeks : [];
                                  return (
                                    <React.Fragment key={m}>
                                      {[1, 2, 3, 4, 5].map((w) => {
                                        const checked = weeks.includes(w);
                                        return (
                                          <td
                                            key={w}
                                            className="border border-stoneBorder p-0 text-center"
                                          >
                                            <button
                                              type="button"
                                              aria-label={`${m} minggu ${w} untuk ${row.assessmentType || row.materi}`}
                                              aria-pressed={checked}
                                              onClick={() =>
                                                onToggleProsemWeek(
                                                  originalIndex,
                                                  m,
                                                  w
                                                )
                                              }
                                              className={`w-full h-8 flex items-center justify-center transition-colors ${
                                                checked
                                                  ? isSpecial
                                                    ? 'bg-gold-500 text-ivory'
                                                    : 'bg-emeraldRoyal-800 text-gold-200'
                                                  : 'hover:bg-emeraldRoyal-50'
                                              }`}
                                            >
                                              {checked && (
                                                <Check className="w-3 h-3 stroke-[3]" />
                                              )}
                                            </button>
                                          </td>
                                        );
                                      })}
                                    </React.Fragment>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {activeTab === 'EFEKTIF' && result.mingguEfektif && (
          <div className="space-y-8">
            <div className="pb-4 border-b border-stoneBorder">
              <h3 className="font-display text-2xl font-semibold text-emeraldRoyal-900">
                Rincian Pekan Efektif (RPE)
              </h3>
              <p className="text-xs text-ink-500 mt-1">
                Distribusi minggu efektif dan tidak efektif selama satu tahun ajaran untuk {selectedGrade.label}.
              </p>
            </div>

            {[1, 2].map((sem) => {
              const rows = result.mingguEfektif.filter(
                (r) => Number(r.semester) === sem
              );
              const totalMinggu = rows.reduce(
                (sum, r) => sum + (Number(r.jumlahMinggu) || 0),
                0
              );
              const totalEfektif = rows.reduce(
                (sum, r) => sum + (Number(r.mingguEfektif) || 0),
                0
              );
              const totalTidakEfektif = rows.reduce(
                (sum, r) => sum + (Number(r.mingguTidakEfektif) || 0),
                0
              );

              return (
                <div key={sem}>
                  <h4 className="font-display text-xl font-semibold text-emeraldRoyal-900 mb-3">
                    Semester {sem === 1 ? 'Ganjil (I)' : 'Genap (II)'}
                  </h4>
                  <table className="w-full text-xs border-collapse min-w-[640px]">
                    <thead>
                      <tr className="bg-emeraldRoyal-900 text-ivory">
                        <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-12 font-semibold">
                          No
                        </th>
                        <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left w-36 font-semibold">
                          Bulan
                        </th>
                        <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-24 font-semibold">
                          Jml Minggu
                        </th>
                        <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-24 font-semibold">
                          Efektif
                        </th>
                        <th className="border border-emeraldRoyal-800 px-2 py-2.5 w-28 font-semibold">
                          Tdk Efektif
                        </th>
                        <th className="border border-emeraldRoyal-800 px-3 py-2.5 text-left font-semibold">
                          Keterangan Kegiatan
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, idx) => {
                        const originalIdx = result.mingguEfektif.indexOf(row);
                        return (
                          <tr
                            key={idx}
                            className="odd:bg-white even:bg-ivory/60 hover:bg-emeraldRoyal-50/60 transition-colors"
                          >
                            <td className="border border-stoneBorder p-1.5 text-center font-mono text-ink-500 tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="border border-stoneBorder p-1 font-semibold text-ink-900">
                              <EditableCell
                                value={row.bulan}
                                onChange={(v) =>
                                  onUpdateResult(
                                    'mingguEfektif',
                                    originalIdx,
                                    'bulan',
                                    v
                                  )
                                }
                              />
                            </td>
                            <td className="border border-stoneBorder p-1">
                              <EditableCell
                                value={row.jumlahMinggu}
                                onChange={(v) =>
                                  onUpdateResult(
                                    'mingguEfektif',
                                    originalIdx,
                                    'jumlahMinggu',
                                    v
                                  )
                                }
                                type="number"
                                align="center"
                              />
                            </td>
                            <td className="border border-stoneBorder p-1 font-semibold text-emeraldRoyal-800">
                              <EditableCell
                                value={row.mingguEfektif}
                                onChange={(v) =>
                                  onUpdateResult(
                                    'mingguEfektif',
                                    originalIdx,
                                    'mingguEfektif',
                                    v
                                  )
                                }
                                type="number"
                                align="center"
                              />
                            </td>
                            <td className="border border-stoneBorder p-1 font-semibold text-gold-700">
                              <EditableCell
                                value={row.mingguTidakEfektif}
                                onChange={(v) =>
                                  onUpdateResult(
                                    'mingguEfektif',
                                    originalIdx,
                                    'mingguTidakEfektif',
                                    v
                                  )
                                }
                                type="number"
                                align="center"
                              />
                            </td>
                            <td className="border border-stoneBorder p-1 text-ink-700">
                              <EditableCell
                                value={row.keterangan}
                                onChange={(v) =>
                                  onUpdateResult(
                                    'mingguEfektif',
                                    originalIdx,
                                    'keterangan',
                                    v
                                  )
                                }
                                isTextArea
                              />
                            </td>
                          </tr>
                        );
                      })}
                      <tr className="bg-gold-100/70 font-semibold text-emeraldRoyal-950">
                        <td
                          colSpan={2}
                          className="border border-stoneBorder px-3 py-2.5 text-right"
                        >
                          Total Kumulatif
                        </td>
                        <td className="border border-stoneBorder px-2 py-2.5 text-center font-mono tabular-nums">
                          {totalMinggu}
                        </td>
                        <td className="border border-stoneBorder px-2 py-2.5 text-center font-mono tabular-nums text-emeraldRoyal-900">
                          {totalEfektif}
                        </td>
                        <td className="border border-stoneBorder px-2 py-2.5 text-center font-mono tabular-nums text-gold-700">
                          {totalTidakEfektif}
                        </td>
                        <td className="border border-stoneBorder px-3 py-2.5 text-ink-500 font-normal">
                          Akumulasi pekan semester {sem === 1 ? 'ganjil' : 'genap'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
