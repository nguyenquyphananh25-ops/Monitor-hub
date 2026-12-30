import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';

async function generateTemplate() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'ULIS - VNU';
  workbook.lastModifiedBy = 'ULIS Class Monitor Hub';
  workbook.created = new Date();
  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet('DanhSachLop', {
    views: [{ showGridLines: true }]
  });

  // I. COLUMN WIDTHS (Mục IV trong PDF)
  // A: 5.67, B: 24.33, C: 36.33, D: 22.89, E: 23.22
  worksheet.columns = [
    { key: 'colA', width: 5.67 },
    { key: 'colB', width: 24.33 },
    { key: 'colC', width: 36.33 },
    { key: 'colD', width: 22.89 },
    { key: 'colE', width: 23.22 }
  ];

  // Helper styles
  const thinBorder = {
    top: { style: 'thin', color: { argb: 'FF000000' } },
    left: { style: 'thin', color: { argb: 'FF000000' } },
    bottom: { style: 'thin', color: { argb: 'FF000000' } },
    right: { style: 'thin', color: { argb: 'FF000000' } }
  };

  const bgHeaderBlue = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFA4C2F4' }
  };

  const bgTableColHeader = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFC9DAF8' }
  };

  const bgWhite = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFFFFFF' }
  };

  // II. ROW 1: Height 27pt
  // A1:B1 (Merge): "ĐẠI HỌC QUỐC GIA HÀ NỘI" (Times New Roman, 11pt, regular, middle/center, #A4C2F4)
  // C1:E1 (Merge): "DANH SÁCH LỚP ......" (Times New Roman, 14pt, bold, middle/center, #A4C2F4)
  const row1 = worksheet.getRow(1);
  row1.height = 27;
  worksheet.mergeCells('A1:B1');
  worksheet.mergeCells('C1:E1');

  const cellA1 = worksheet.getCell('A1');
  cellA1.value = 'ĐẠI HỌC QUỐC GIA HÀ NỘI';
  cellA1.font = { name: 'Times New Roman', size: 11, bold: false, color: { argb: 'FF000000' } };
  cellA1.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  cellA1.fill = bgHeaderBlue;

  // Also style merged neighbor cells so Excel renders background cleanly
  worksheet.getCell('B1').fill = bgHeaderBlue;

  const cellC1 = worksheet.getCell('C1');
  cellC1.value = 'DANH SÁCH LỚP ......';
  cellC1.font = { name: 'Times New Roman', size: 14, bold: true, color: { argb: 'FF000000' } };
  cellC1.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  cellC1.fill = bgHeaderBlue;
  worksheet.getCell('D1').fill = bgHeaderBlue;
  worksheet.getCell('E1').fill = bgHeaderBlue;

  // ROW 2: Height 27pt
  // A2:B2 (Merge): "TRƯỜNG ĐẠI HỌC NGOẠI NGỮ" (Times New Roman, 11pt, bold, middle/center, #A4C2F4)
  // C2:E2 (Merge): "HỌC KỲ ..... NĂM HỌC: ...... - ......." (Times New Roman, 14pt, regular, middle/center, #A4C2F4)
  const row2 = worksheet.getRow(2);
  row2.height = 27;
  worksheet.mergeCells('A2:B2');
  worksheet.mergeCells('C2:E2');

  const cellA2 = worksheet.getCell('A2');
  cellA2.value = 'TRƯỜNG ĐẠI HỌC NGOẠI NGỮ';
  cellA2.font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF000000' } };
  cellA2.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  cellA2.fill = bgHeaderBlue;
  worksheet.getCell('B2').fill = bgHeaderBlue;

  const cellC2 = worksheet.getCell('C2');
  cellC2.value = 'HỌC KỲ ..... NĂM HỌC: ...... - .......';
  cellC2.font = { name: 'Times New Roman', size: 14, bold: false, color: { argb: 'FF000000' } };
  cellC2.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  cellC2.fill = bgHeaderBlue;
  worksheet.getCell('D2').fill = bgHeaderBlue;
  worksheet.getCell('E2').fill = bgHeaderBlue;

  // ROW 3: Height 21pt
  // C3:E3 (Merge): "Lớp ………… Khoá ………… Khoa: …………" (Times New Roman, 11pt, bold, middle/center or middle/left, nền trắng)
  const row3 = worksheet.getRow(3);
  row3.height = 21;
  worksheet.mergeCells('C3:E3');

  const cellC3 = worksheet.getCell('C3');
  cellC3.value = 'Lớp ………… Khoá ………… Khoa: …………';
  cellC3.font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF000000' } };
  cellC3.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };

  // ROW 4: Height 14.25pt
  // A4:E4 để trống — Không nền, không viền
  const row4 = worksheet.getRow(4);
  row4.height = 14.25;

  // III. ROWS 5–6: TIÊU ĐỀ CỘT GỘP DỌC
  // A5:A6 -> STT
  // B5:B6 -> MSSV
  // C5:C6 -> HỌ VÀ TÊN
  // D5:D6 -> NGÀY SINH
  // E5:E6 -> NƠI SINH
  const row5 = worksheet.getRow(5);
  row5.height = 21;
  const row6 = worksheet.getRow(6);
  row6.height = 21;

  const headers = [
    { col: 'A', merge: 'A5:A6', text: 'STT' },
    { col: 'B', merge: 'B5:B6', text: 'MSSV' },
    { col: 'C', merge: 'C5:C6', text: 'HỌ VÀ TÊN' },
    { col: 'D', merge: 'D5:D6', text: 'NGÀY SINH' },
    { col: 'E', merge: 'E5:E6', text: 'NƠI SINH' }
  ];

  headers.forEach(h => {
    worksheet.mergeCells(h.merge);
    const cellTop = worksheet.getCell(`${h.col}5`);
    cellTop.value = h.text;
    cellTop.font = { name: 'Times New Roman', size: 12, bold: true, color: { argb: 'FF000000' } };
    cellTop.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cellTop.fill = bgTableColHeader;
    cellTop.border = thinBorder;

    const cellBottom = worksheet.getCell(`${h.col}6`);
    cellBottom.fill = bgTableColHeader;
    cellBottom.border = thinBorder;
  });

  // IV. ROWS 7–36: DỮ LIỆU SINH VIÊN (30 vị trí, height 24pt)
  // Font: Times New Roman, 12pt, regular. Chữ đen, nền trắng, border thin black.
  // Alignments: A: Center, B: Center, C: Left, D: Center, E: Left
  const sampleStudents = [
    { stt: 1, mssv: '23040112', name: 'Nguyễn Thu Hà', dob: '12/04/2005', pob: 'Hà Nội' },
    { stt: 2, mssv: '23040115', name: 'Lê Quang Minh', dob: '18/02/2005', pob: 'Hải Phòng' },
    { stt: 3, mssv: '23040120', name: 'Trần Bảo Ngọc', dob: '29/07/2005', pob: 'Nam Định' },
    { stt: 4, mssv: '23040125', name: 'Phạm Thị Mai Trang', dob: '14/01/2005', pob: 'Nghệ An' },
    { stt: 5, mssv: '23040131', name: 'Đỗ Hoàng Nam', dob: '05/09/2005', pob: 'Quảng Ninh' }
  ];

  for (let i = 1; i <= 30; i++) {
    const rowIdx = 6 + i; // Row 7 to 36
    const row = worksheet.getRow(rowIdx);
    row.height = 24;

    const student = sampleStudents[i - 1] || null;

    // Col A: STT
    const cA = worksheet.getCell(`A${rowIdx}`);
    cA.value = i;
    cA.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
    cA.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cA.fill = bgWhite;
    cA.border = thinBorder;

    // Col B: MSSV (explicit string to keep leading zeros)
    const cB = worksheet.getCell(`B${rowIdx}`);
    cB.value = student ? String(student.mssv) : '';
    cB.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
    cB.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cB.fill = bgWhite;
    cB.border = thinBorder;
    cB.numFmt = '@'; // Text format

    // Col C: Họ và tên
    const cC = worksheet.getCell(`C${rowIdx}`);
    cC.value = student ? student.name : '';
    cC.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
    cC.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    cC.fill = bgWhite;
    cC.border = thinBorder;

    // Col D: Ngày sinh (dd/mm/yyyy as text)
    const cD = worksheet.getCell(`D${rowIdx}`);
    cD.value = student ? student.dob : '';
    cD.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
    cD.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cD.fill = bgWhite;
    cD.border = thinBorder;
    cD.numFmt = '@'; // Text format

    // Col E: Nơi sinh
    const cE = worksheet.getCell(`E${rowIdx}`);
    cE.value = student ? student.pob : '';
    cE.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
    cE.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    cE.fill = bgWhite;
    cE.border = thinBorder;
  }

  // V. ROW 37: DÒNG TỔNG KẾT CUỐI DANH SÁCH (Height 15.75pt)
  // Gộp A37:C37 -> "Danh sách này có ....... sinh viên"
  // D37 và E37 để trống. Không có đường viền!
  // Font: Times New Roman, 12pt, Italic (không đậm)
  // Căn trái theo chiều ngang, giữa theo chiều dọc, wrapText: true
  const row37 = worksheet.getRow(37);
  row37.height = 15.75;
  worksheet.mergeCells('A37:C37');

  const cellA37 = worksheet.getCell('A37');
  cellA37.value = 'Danh sách này có ....... sinh viên';
  cellA37.font = { name: 'Times New Roman', size: 12, italic: true, bold: false, color: { argb: 'FF000000' } };
  cellA37.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
  cellA37.fill = bgWhite;

  // Ensure D37 and E37 have no borders and blank
  worksheet.getCell('D37').value = '';
  worksheet.getCell('E37').value = '';

  const outputDir = path.resolve('public');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, 'Template_DanhSachLop_ULIS.xlsx');
  await workbook.xlsx.writeFile(outputPath);
  console.log('Template created successfully at:', outputPath);
}

generateTemplate().catch(err => {
  console.error('Error generating template:', err);
  process.exit(1);
});
