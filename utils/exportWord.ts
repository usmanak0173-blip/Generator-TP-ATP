import { FormData, GeneratedData, GradeOption } from '../types';

export function exportCurriculumToWord(
  result: GeneratedData,
  formData: FormData,
  selectedGrade: GradeOption,
  months: string[]
) {
  const safeSchool = (formData.schoolName || 'MADRASAH_SEKOLAH').trim().replace(/\s+/g, '_');
  const safeClass = selectedGrade.shortLabel.replace(/\s+/g, '_');

  const headerContent = `
    <div style="font-family: Georgia, serif; text-align: center; margin-bottom: 24px; border-bottom: 2px solid #9A742E; padding-bottom: 16px;">
      <p style="font-size: 15pt; color: #9A742E; margin: 0 0 8px 0;">&#1576;&#1616;&#1587;&#1618;&#1605;&#1616; &#1575;&#1604;&#1604;&#1617;&#1607;&#1616; &#1575;&#1604;&#1585;&#1617;&#1614;&#1581;&#1618;&#1605;&#1614;&#1648;&#1606;&#1616; &#1575;&#1604;&#1585;&#1617;&#1614;&#1581;&#1616;&#1610;&#1605;&#1616;</p>
      <h2 style="color: #0B3B2E; margin: 0; font-size: 16pt; letter-spacing: 1px;">PERANGKAT AJAR &amp; KURIKULUM MERDEKA</h2>
      <h3 style="color: #17231E; margin: 6px 0; font-size: 13pt;">${(formData.schoolName || '-').toUpperCase()}</h3>
      <p style="font-family: Arial, sans-serif; font-size: 10pt; color: #31423B; margin: 6px 0 0 0;">
        Mata Pelajaran: <strong>${formData.subject || '-'}</strong> &nbsp;|&nbsp;
        Jenjang: <strong>${selectedGrade.levelLabel}</strong> &nbsp;|&nbsp;
        <strong>${selectedGrade.label}</strong> &nbsp;|&nbsp;
        Metode ATP: ${formData.atpMethod}
      </p>
    </div>
  `;

  const style = `
    <style>
      body { font-family: Arial, sans-serif; color: #17231E; }
      h3.section-title { color: #0B3B2E; font-family: Georgia, serif; border-bottom: 1px solid #9A742E; padding-bottom: 4px; margin-top: 20px; }
      h4.sub-title { color: #0F4C3A; font-family: Arial, sans-serif; font-size: 10.5pt; margin: 14px 0 6px 0; }
      table { border-collapse: collapse; width: 100%; margin-bottom: 18px; font-family: Arial, sans-serif; font-size: 9.5pt; }
      th, td { border: 1px solid #BFC7C2; padding: 5px 6px; vertical-align: top; }
      th { background-color: #0B3B2E; color: #FBF9F4; font-weight: bold; text-align: center; }
      tr.alt-row td { background-color: #F7F4ED; }
      tr.total-row td { background-color: #F6EEDB; font-weight: bold; color: #0B3B2E; }
      .page-break { page-break-before: always; }
    </style>
  `;

  const tpTable = `
    <h3 class="section-title">1. TUJUAN PEMBELAJARAN (TP)</h3>
    <table>
      <thead>
        <tr>
          <th style="width:36px;">No</th>
          <th>Elemen</th>
          <th>Capaian Pembelajaran</th>
          <th>Materi</th>
          <th>Kompetensi</th>
          <th>Tujuan Pembelajaran</th>
        </tr>
      </thead>
      <tbody>
        ${result.tujuanPembelajaran
          .map(
            (row, idx) => `
          <tr class="${idx % 2 === 1 ? 'alt-row' : ''}">
            <td style="text-align:center;">${row.no}</td>
            <td>${row.elemen}</td>
            <td>${row.capaianPembelajaran}</td>
            <td>${row.materi}</td>
            <td>${row.kompetensi}</td>
            <td>${row.tujuanPembelajaran}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;

  const classes = Array.from(new Set(result.atp.map((r) => String(r.kelas)))).sort(
    (a, b) => Number(a) - Number(b)
  );

  let atpTables = `<div class="page-break"></div><h3 class="section-title">2. ALUR TUJUAN PEMBELAJARAN (ATP)</h3>`;
  classes.forEach((cls) => {
    const rows = result.atp.filter((r) => String(r.kelas) === cls);
    atpTables += `
      <h4 class="sub-title">KELAS ${cls} &mdash; FASE ${selectedGrade.phase}</h4>
      <table>
        <thead>
          <tr>
            <th>No</th><th>Smt</th><th>Materi</th><th>Kompetensi</th><th>Elemen</th>
            <th>Tujuan Pembelajaran</th><th>JP</th><th>Asesmen</th><th>Profil Lulusan</th><th>Panca Cinta</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row, idx) => `
            <tr class="${idx % 2 === 1 ? 'alt-row' : ''}">
              <td style="text-align:center;">${row.no}</td>
              <td style="text-align:center;">${row.semester}</td>
              <td>${row.materi}</td>
              <td>${row.kompetensi}</td>
              <td>${row.elemen}</td>
              <td>${row.tujuanPembelajaran}</td>
              <td style="text-align:center;">${row.alokasiWaktu}</td>
              <td>F: ${row.asesmenFormatif}<br/>S: ${row.asesmenSumatif}</td>
              <td>${(row.profilLulusan || []).join(', ')}</td>
              <td>${(row.topikPancaCinta || []).join(', ')}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
  });

  let protaTables = `<div class="page-break"></div><h3 class="section-title">3. PROGRAM TAHUNAN (PROTA)</h3>`;
  const protaClasses = Array.from(new Set(result.prota.map((r) => String(r.kelas)))).sort(
    (a, b) => Number(a) - Number(b)
  );
  protaClasses.forEach((cls) => {
    const rows = result.prota.filter((r) => String(r.kelas) === cls);
    if (rows.length === 0) return;
    protaTables += `
      <h4 class="sub-title">KELAS ${cls} &mdash; FASE ${selectedGrade.phase}</h4>
      <table>
        <thead>
          <tr>
            <th style="width:40px;">No</th>
            <th style="width:70px;">Semester</th>
            <th>Materi / Tujuan Pembelajaran</th>
            <th style="width:90px;">Alokasi (JP)</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row, idx) => `
            <tr class="${idx % 2 === 1 ? 'alt-row' : ''}">
              <td style="text-align:center;">${idx + 1}</td>
              <td style="text-align:center;">${row.semester}</td>
              <td><strong>${row.materi}</strong><br/>${row.tujuanPembelajaran}</td>
              <td style="text-align:center;">${row.alokasiWaktu}</td>
            </tr>`
            )
            .join('')}
          <tr class="total-row">
            <td colspan="3" style="text-align:right;">TOTAL JP / TAHUN</td>
            <td style="text-align:center;">${rows.reduce(
              (sum, r) => sum + (Number(r.alokasiWaktu) || 0),
              0
            )}</td>
          </tr>
        </tbody>
      </table>
    `;
  });

  let prosemTables = `<div class="page-break"></div><h3 class="section-title">4. PROGRAM SEMESTER (PROSEM)</h3>`;
  const prosemClasses = Array.from(new Set(result.prosem.map((r) => String(r.kelas)))).sort(
    (a, b) => Number(a) - Number(b)
  );
  prosemClasses.forEach((cls) => {
    [1, 2].forEach((sem) => {
      const rows = result.prosem.filter(
        (r) => String(r.kelas) === cls && Number(r.semester) === sem
      );
      if (rows.length === 0) return;
      const relevantMonths = sem === 1 ? months.slice(0, 6) : months.slice(6, 12);
      prosemTables += `
        <h4 class="sub-title">KELAS ${cls} &mdash; SEMESTER ${sem === 1 ? 'I (GANJIL)' : 'II (GENAP)'}</h4>
        <table>
          <thead>
            <tr>
              <th rowspan="2">No</th>
              <th rowspan="2">Materi / Tujuan Pembelajaran</th>
              <th rowspan="2">JP</th>
              ${relevantMonths.map((m) => `<th colspan="5">${m}</th>`).join('')}
            </tr>
            <tr>
              ${relevantMonths.map(() => `<th>1</th><th>2</th><th>3</th><th>4</th><th>5</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map((row) => {
                let cells = '';
                relevantMonths.forEach((m) => {
                  const alloc = row.scheduleAllocation?.find((s) => s.month === m);
                  const weeks = alloc ? alloc.weeks : [];
                  for (let w = 1; w <= 5; w++) {
                    cells += `<td style="text-align:center; ${
                      weeks.includes(w)
                        ? row.isAssessment
                          ? 'background:#EBD9B3; font-weight:bold;'
                          : 'background:#E5EFEA; font-weight:bold;'
                        : ''
                    }">${weeks.includes(w) ? '&#10003;' : ''}</td>`;
                  }
                });
                const isSpecial = row.isAssessment || row.assessmentType === 'Cadangan';
                const title = isSpecial
                  ? `<strong>${row.assessmentType || row.materi}</strong>`
                  : row.tujuanPembelajaran;
                return `<tr><td style="text-align:center;">${row.no}</td><td><strong>${row.materi}</strong><br/>${title}</td><td style="text-align:center;">${row.alokasiWaktu}</td>${cells}</tr>`;
              })
              .join('')}
          </tbody>
        </table>
      `;
    });
  });

  let mingguEfektifTables = '';
  if (result.mingguEfektif && result.mingguEfektif.length > 0) {
    mingguEfektifTables = `<div class="page-break"></div><h3 class="section-title">5. RINCIAN PEKAN EFEKTIF (RPE)</h3>`;
    [1, 2].forEach((sem) => {
      const rows = result.mingguEfektif.filter((r) => Number(r.semester) === sem);
      if (rows.length === 0) return;
      const totalMinggu = rows.reduce((sum, r) => sum + (Number(r.jumlahMinggu) || 0), 0);
      const totalEfektif = rows.reduce((sum, r) => sum + (Number(r.mingguEfektif) || 0), 0);
      const totalTidakEfektif = rows.reduce(
        (sum, r) => sum + (Number(r.mingguTidakEfektif) || 0),
        0
      );

      mingguEfektifTables += `
        <h4 class="sub-title">SEMESTER ${sem === 1 ? 'GANJIL (I)' : 'GENAP (II)'}</h4>
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Bulan</th>
              <th>Jumlah Minggu</th>
              <th>Minggu Efektif</th>
              <th>Minggu Tidak Efektif</th>
              <th>Keterangan / Kegiatan</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row, idx) => `
              <tr class="${idx % 2 === 1 ? 'alt-row' : ''}">
                <td style="text-align:center;">${idx + 1}</td>
                <td>${row.bulan}</td>
                <td style="text-align:center;">${row.jumlahMinggu}</td>
                <td style="text-align:center; font-weight:bold; color:#0B3B2E;">${row.mingguEfektif}</td>
                <td style="text-align:center; font-weight:bold; color:#9A742E;">${row.mingguTidakEfektif}</td>
                <td>${row.keterangan || ''}</td>
              </tr>`
              )
              .join('')}
            <tr class="total-row">
              <td colspan="2" style="text-align:right;">TOTAL</td>
              <td style="text-align:center;">${totalMinggu}</td>
              <td style="text-align:center;">${totalEfektif}</td>
              <td style="text-align:center;">${totalTidakEfektif}</td>
              <td>Akumulasi Pekan Efektif KBM</td>
            </tr>
          </tbody>
        </table>
      `;
    });
  }

  const fullContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Perangkat Ajar ${selectedGrade.label}</title>${style}</head>
      <body>${headerContent}${tpTable}${atpTables}${protaTables}${prosemTables}${mingguEfektifTables}</body>
    </html>
  `;

  const blob = new Blob([fullContent], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `PERANGKAT_AJAR_${safeSchool}_${safeClass}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
