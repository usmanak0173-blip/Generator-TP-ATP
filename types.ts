export type Phase = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export type EducationLevel = 'SD_MI' | 'SMP_MTS' | 'SMA_MA';

export type GradeOptionId =
  | 'A'
  | 'B'
  | 'C'
  | 'D7'
  | 'D8'
  | 'D9'
  | 'E10'
  | 'F11'
  | 'F12';

export interface GradeOption {
  id: GradeOptionId;
  level: EducationLevel;
  levelLabel: string;
  phase: Phase;
  classes: string[];
  label: string;
  shortLabel: string;
  description: string;
  defaultJp: number;
  defaultJpPerMeeting: number;
}

export const GRADE_OPTIONS: GradeOption[] = [
  {
    id: 'A',
    level: 'SD_MI',
    levelLabel: 'SD / MI',
    phase: 'A',
    classes: ['1', '2'],
    label: 'Fase A (Kelas 1 & 2)',
    shortLabel: 'Fase A',
    description: 'Kelas 1 dan 2 jenjang SD/MI',
    defaultJp: 144,
    defaultJpPerMeeting: 4,
  },
  {
    id: 'B',
    level: 'SD_MI',
    levelLabel: 'SD / MI',
    phase: 'B',
    classes: ['3', '4'],
    label: 'Fase B (Kelas 3 & 4)',
    shortLabel: 'Fase B',
    description: 'Kelas 3 dan 4 jenjang SD/MI',
    defaultJp: 144,
    defaultJpPerMeeting: 4,
  },
  {
    id: 'C',
    level: 'SD_MI',
    levelLabel: 'SD / MI',
    phase: 'C',
    classes: ['5', '6'],
    label: 'Fase C (Kelas 5 & 6)',
    shortLabel: 'Fase C',
    description: 'Kelas 5 dan 6 jenjang SD/MI',
    defaultJp: 144,
    defaultJpPerMeeting: 4,
  },
  {
    id: 'D7',
    level: 'SMP_MTS',
    levelLabel: 'SMP / MTs',
    phase: 'D',
    classes: ['7'],
    label: 'Kelas 7 (Fase D)',
    shortLabel: 'Kelas 7',
    description: 'Perangkat khusus Kelas 7 SMP/MTs',
    defaultJp: 108,
    defaultJpPerMeeting: 3,
  },
  {
    id: 'D8',
    level: 'SMP_MTS',
    levelLabel: 'SMP / MTs',
    phase: 'D',
    classes: ['8'],
    label: 'Kelas 8 (Fase D)',
    shortLabel: 'Kelas 8',
    description: 'Perangkat khusus Kelas 8 SMP/MTs',
    defaultJp: 108,
    defaultJpPerMeeting: 3,
  },
  {
    id: 'D9',
    level: 'SMP_MTS',
    levelLabel: 'SMP / MTs',
    phase: 'D',
    classes: ['9'],
    label: 'Kelas 9 (Fase D)',
    shortLabel: 'Kelas 9',
    description: 'Perangkat khusus Kelas 9 SMP/MTs',
    defaultJp: 96,
    defaultJpPerMeeting: 3,
  },
  {
    id: 'E10',
    level: 'SMA_MA',
    levelLabel: 'SMA / MA / SMK',
    phase: 'E',
    classes: ['10'],
    label: 'Kelas 10 (Fase E)',
    shortLabel: 'Kelas 10',
    description: 'Perangkat khusus Kelas 10 SMA/MA/SMK',
    defaultJp: 108,
    defaultJpPerMeeting: 3,
  },
  {
    id: 'F11',
    level: 'SMA_MA',
    levelLabel: 'SMA / MA / SMK',
    phase: 'F',
    classes: ['11'],
    label: 'Kelas 11 (Fase F)',
    shortLabel: 'Kelas 11',
    description: 'Perangkat khusus Kelas 11 SMA/MA/SMK',
    defaultJp: 108,
    defaultJpPerMeeting: 3,
  },
  {
    id: 'F12',
    level: 'SMA_MA',
    levelLabel: 'SMA / MA / SMK',
    phase: 'F',
    classes: ['12'],
    label: 'Kelas 12 (Fase F)',
    shortLabel: 'Kelas 12',
    description: 'Perangkat khusus Kelas 12 SMA/MA/SMK',
    defaultJp: 96,
    defaultJpPerMeeting: 3,
  },
];

export enum ATPMethod {
  KonkretAbstrak = 'Konkret → Abstrak',
  Deduktif = 'Deduktif',
  MudahSulit = 'Mudah → Sulit',
  Hierarkis = 'Hierarkis',
  Prosedural = 'Prosedural',
  Scaffolding = 'Scaffolding',
}

export interface AssessmentSchedule {
  month: string;
  week: number;
}

export interface FormData {
  schoolName: string;
  subject: string;
  phase: Phase;
  gradeOptionId: GradeOptionId;
  cp: string;
  atpMethod: ATPMethod;
  // Map of class label (e.g., "7") to JP per year
  classJpMap: Record<string, number>;
  // Map of class label (e.g., "7") to JP per meeting
  jpPerMeeting: Record<string, number>;
  sts1: AssessmentSchedule;
  sts2: AssessmentSchedule;
  sas: AssessmentSchedule;
  sat: AssessmentSchedule;
}

// Data structures for the Generated Output (from AI)
export interface GeneratedData {
  tujuanPembelajaran: LearningObjective[];
  atp: ATPRow[];
  prosem: ProsemRow[];
  prota: ProtaRow[];
  mingguEfektif: MingguEfektifRow[];
}

export interface MingguEfektifRow {
  no: number;
  semester: number;
  bulan: string;
  jumlahMinggu: number;
  mingguEfektif: number;
  mingguTidakEfektif: number;
  keterangan: string;
}

export interface LearningObjective {
  no: number;
  elemen: string;
  capaianPembelajaran: string;
  materi: string;
  kompetensi: string;
  tujuanPembelajaran: string;
}

export interface ATPRow {
  no: number;
  semester: number;
  kelas: string;
  materi: string;
  capaianKompetensi: string;
  kompetensi: string;
  elemen: string;
  tujuanPembelajaran: string;
  alokasiWaktu: number;
  asesmenFormatif: string;
  asesmenSumatif: string;
  profilLulusan: string[];
  topikPancaCinta: string[];
}

export interface ProtaRow {
  no: number;
  semester: number;
  kelas: string;
  materi: string;
  tujuanPembelajaran: string;
  alokasiWaktu: number;
}

export interface ProsemRow {
  no: number;
  semester: number;
  kelas: string;
  materi: string;
  tujuanPembelajaran: string;
  alokasiWaktu: number;
  scheduleAllocation: Array<{
    month: string;
    weeks: number[]; // 1-5
  }>;
  isAssessment?: boolean;
  assessmentType?: string; // 'STS1', 'STS2', 'SAS', 'SAT', 'Cadangan'
}