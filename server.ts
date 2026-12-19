import 'dotenv/config';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MODEL_NAME = 'gemini-3.1-pro-preview';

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

const ATP_METHODS = [
  'Konkret → Abstrak',
  'Deduktif',
  'Mudah → Sulit',
  'Hierarkis',
  'Prosedural',
  'Scaffolding',
];

const GRADE_LOOKUP: Record<
  string,
  {
    levelLabel: string;
    phase: string;
    classes: string[];
    defaultJp: number;
    defaultJpPerMeeting: number;
  }
> = {
  A: {
    levelLabel: 'SD / MI',
    phase: 'A',
    classes: ['1', '2'],
    defaultJp: 144,
    defaultJpPerMeeting: 4,
  },
  B: {
    levelLabel: 'SD / MI',
    phase: 'B',
    classes: ['3', '4'],
    defaultJp: 144,
    defaultJpPerMeeting: 4,
  },
  C: {
    levelLabel: 'SD / MI',
    phase: 'C',
    classes: ['5', '6'],
    defaultJp: 144,
    defaultJpPerMeeting: 4,
  },
  D7: {
    levelLabel: 'SMP / MTs',
    phase: 'D',
    classes: ['7'],
    defaultJp: 108,
    defaultJpPerMeeting: 3,
  },
  D8: {
    levelLabel: 'SMP / MTs',
    phase: 'D',
    classes: ['8'],
    defaultJp: 108,
    defaultJpPerMeeting: 3,
  },
  D9: {
    levelLabel: 'SMP / MTs',
    phase: 'D',
    classes: ['9'],
    defaultJp: 96,
    defaultJpPerMeeting: 3,
  },
  E10: {
    levelLabel: 'SMA / MA / SMK',
    phase: 'E',
    classes: ['10'],
    defaultJp: 108,
    defaultJpPerMeeting: 3,
  },
  F11: {
    levelLabel: 'SMA / MA / SMK',
    phase: 'F',
    classes: ['11'],
    defaultJp: 108,
    defaultJpPerMeeting: 3,
  },
  F12: {
    levelLabel: 'SMA / MA / SMK',
    phase: 'F',
    classes: ['12'],
    defaultJp: 96,
    defaultJpPerMeeting: 3,
  },
};

function sanitizePositiveInt(val: unknown, fallback: number, max: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(1, Math.round(num)));
}

function sanitizeSchedule(
  raw: unknown,
  fallbackMonth: string,
  fallbackWeek: number
): { month: string; week: number } {
  if (!raw || typeof raw !== 'object') {
    return { month: fallbackMonth, week: fallbackWeek };
  }
  const obj = raw as { month?: unknown; week?: unknown };
  const month =
    typeof obj.month === 'string' && MONTHS.includes(obj.month)
      ? obj.month
      : fallbackMonth;
  const week = sanitizePositiveInt(obj.week, fallbackWeek, 5);
  return { month, week };
}

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY belum dikonfigurasi pada server. Silakan periksa panel Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/curriculum/generate', async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Format permintaan tidak valid.' });
        return;
      }

      const schoolName =
        typeof body.schoolName === 'string' ? body.schoolName.trim() : '';
      const subject =
        typeof body.subject === 'string' ? body.subject.trim() : '';
      const cp = typeof body.cp === 'string' ? body.cp.trim() : '';

      if (!schoolName || !subject || !cp) {
        res.status(400).json({
          error:
            'Mohon lengkapi Nama Madrasah/Sekolah, Mata Pelajaran, dan teks CP terlebih dahulu.',
        });
        return;
      }

      if (schoolName.length > 200 || subject.length > 200 || cp.length > 12000) {
        res.status(400).json({
          error: 'Panjang teks input melebihi batas yang diperbolehkan.',
        });
        return;
      }

      const gradeOptionId =
        typeof body.gradeOptionId === 'string' && GRADE_LOOKUP[body.gradeOptionId]
          ? body.gradeOptionId
          : 'D7';
      const grade = GRADE_LOOKUP[gradeOptionId];

      const atpMethod =
        typeof body.atpMethod === 'string' && ATP_METHODS.includes(body.atpMethod)
          ? body.atpMethod
          : ATP_METHODS[0];

      const classJpMapInput =
        body.classJpMap && typeof body.classJpMap === 'object'
          ? (body.classJpMap as Record<string, unknown>)
          : {};
      const jpPerMeetingInput =
        body.jpPerMeeting && typeof body.jpPerMeeting === 'object'
          ? (body.jpPerMeeting as Record<string, unknown>)
          : {};

      const classJpMap: Record<string, number> = {};
      const jpPerMeeting: Record<string, number> = {};
      for (const cls of grade.classes) {
        classJpMap[cls] = sanitizePositiveInt(
          classJpMapInput[cls],
          grade.defaultJp,
          1000
        );
        jpPerMeeting[cls] = sanitizePositiveInt(
          jpPerMeetingInput[cls],
          grade.defaultJpPerMeeting,
          40
        );
      }

      const sts1 = sanitizeSchedule(body.sts1, 'September', 2);
      const sts2 = sanitizeSchedule(body.sts2, 'Maret', 2);
      const sas = sanitizeSchedule(body.sas, 'Desember', 2);
      const sat = sanitizeSchedule(body.sat, 'Juni', 2);

      const classes = grade.classes;
      const isSingleClass = classes.length === 1;
      const targetClassText = isSingleClass
        ? `KHUSUS KELAS ${classes[0]} SAJA (Fase ${grade.phase}, jenjang ${grade.levelLabel}). JANGAN mencampurkan atau menghasilkan data untuk kelas lain di luar Kelas ${classes[0]}.`
        : `Fase ${grade.phase} (Kelas ${classes.join(' dan ')}, jenjang ${grade.levelLabel}).`;

      const prompt = `
        BERTINDAK SEBAGAI: Pengembang Kurikulum Merdeka Indonesia (${grade.levelLabel} — Sekolah & Madrasah).

        TUGAS:
        Susun dokumen perangkat ajar lengkap (TP, ATP, Program Tahunan/PROTA, Program Semester/PROSEM, serta Rincian Pekan Efektif/RPE) berdasarkan data berikut:

        DATA INPUT:
        - Sekolah / Madrasah: ${schoolName}
        - Mata Pelajaran: ${subject}
        - Jenjang: ${grade.levelLabel}
        - Target Kelas: ${targetClassText}
        - Capaian Pembelajaran (CP): ${cp}
        - Metode Pengurutan ATP: ${atpMethod}
        - Alokasi Waktu:
          ${classes
            .map(
              (c) =>
                `Kelas ${c}: Total ${classJpMap[c]} JP/Tahun, JP per Pertemuan: ${jpPerMeeting[c]} JP`
            )
            .join('\n          ')}
        - Perkiraan Jadwal Asesmen:
          STS 1: ${sts1.month} Minggu ${sts1.week}
          STS 2: ${sts2.month} Minggu ${sts2.week}
          SAS: ${sas.month} Minggu ${sas.week}
          SAT: ${sat.month} Minggu ${sat.week}

        KETENTUAN WAJIB:
        1. Gunakan istilah "murid" bukan "peserta didik".
        2. KONSISTENSI KETAT: Kalimat TP di 'tujuanPembelajaran', 'atp', 'prota', dan 'prosem' harus identik.
        3. PEMISAHAN KELAS KETAT: ${
          isSingleClass
            ? `Semua nilai field "kelas" di 'atp', 'prota', dan 'prosem' HARUS "${classes[0]}". Jangan buat baris untuk kelas lain.`
            : `Distribusi kelas hanya boleh bernilai ${classes.map((c) => `"${c}"`).join(' atau ')}.`
        }
        4. SATU TP SATU KKO (Kata Kerja Operasional terukur).
        5. KELIPATAN JP: Alokasi JP per TP wajib kelipatan dari 'JP per Pertemuan'.
        6. AKURASI TOTAL JP: Jumlah total alokasiWaktu per kelas pada ATP, PROTA, dan PROSEM HARUS SAMA PERSIS dengan JP/Tahun input (${classes
          .map((c) => `Kelas ${c} = ${classJpMap[c]} JP`)
          .join(', ')}).
        7. Sertakan 2–3 dimensi Profil Lulusan dan 2–3 topik Panca Cinta (kurikulum berbasis cinta Kemenag/madrasah).
        8. Sertakan Rincian Pekan Efektif ('mingguEfektif') untuk 12 bulan (Juli s.d. Juni) dengan kegiatan akademik yang rasional.

        OUTPUT FORMAT (JSON MURNI TANPA MARKDOWN):
        {
          "tujuanPembelajaran": [
            { "no": 1, "elemen": "...", "capaianPembelajaran": "...", "materi": "...", "kompetensi": "...", "tujuanPembelajaran": "..." }
          ],
          "atp": [
            { "no": 1, "semester": 1, "kelas": "${classes[0]}", "materi": "...", "capaianKompetensi": "...", "kompetensi": "...", "elemen": "...", "tujuanPembelajaran": "...", "alokasiWaktu": ${jpPerMeeting[classes[0]]}, "asesmenFormatif": "...", "asesmenSumatif": "...", "profilLulusan": ["..."], "topikPancaCinta": ["..."] }
          ],
          "prosem": [
            { "no": 1, "semester": 1, "kelas": "${classes[0]}", "materi": "...", "tujuanPembelajaran": "...", "alokasiWaktu": ${jpPerMeeting[classes[0]]}, "scheduleAllocation": [{ "month": "Juli", "weeks": [3] }], "isAssessment": false, "assessmentType": null }
          ],
          "prota": [
            { "no": 1, "semester": 1, "kelas": "${classes[0]}", "materi": "...", "tujuanPembelajaran": "...", "alokasiWaktu": ${jpPerMeeting[classes[0]]} }
          ],
          "mingguEfektif": [
            { "no": 1, "semester": 1, "bulan": "Juli", "jumlahMinggu": 4, "mingguEfektif": 3, "mingguTidakEfektif": 1, "keterangan": "Libur Kenaikan Kelas, Kegiatan MATSAMA/MPLS" }
          ]
        }
      `;

      const ai = createGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = response.text;
      if (!text) {
        res.status(502).json({
          error: 'Layanan penyusun tidak mengembalikan hasil. Silakan coba lagi.',
        });
        return;
      }

      const jsonText = extractJsonText(text);
      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonText);
      } catch {
        res.status(502).json({
          error:
            'Format hasil dari layanan penyusun tidak valid. Silakan coba susun ulang.',
        });
        return;
      }

      res.json(parsed);
    } catch (err: unknown) {
      console.error('Curriculum generation error:', err);
      const message =
        err instanceof Error
          ? err.message
          : 'Terjadi kendala saat menyusun perangkat ajar.';
      const status =
        message.includes('GEMINI_API_KEY')
          ? 500
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : message.includes('403') || message.includes('PERMISSION_DENIED')
              ? 403
              : 500;
      res.status(status).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
        return;
      }
      if (fs.existsSync(indexHtmlPath)) {
        res.sendFile(indexHtmlPath);
      } else {
        res.status(404).send('Build output tidak ditemukan.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server berjalan pada http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
