const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const PDFDocument = require('pdfkit');
const studentModel = require('../models/studentModel');

const ALLOWED_GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];
const ALLOWED_DEPARTMENTS = [
  'Computer Science',
  'Electronics',
  'Mechanical',
  'Civil',
  'Information Technology',
];

function sanitizeSpreadsheetCell(value) {
  const str = String(value ?? '');
  if (/^[=+\-@]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function validateImportRow(row, existingEmails, seenEmails) {
  const errors = [];
  const fullName = String(row.full_name || row['Full Name'] || '').trim();
  const email = String(row.email || row['Email'] || '').trim().toLowerCase();
  const phone = String(row.phone || row['Phone'] || '').trim();
  const gender = String(row.gender || row['Gender'] || '').trim();
  const dobRaw = row.date_of_birth || row['Date of Birth'] || '';
  const dateOfBirth = String(dobRaw).trim().slice(0, 10);
  const department = String(row.department || row['Department'] || '').trim();
  const course = String(row.course || row['Course'] || '').trim();
  const yearOfStudy = Number(row.year_of_study || row['Year of Study'] || 0);
  const address = String(row.address || row['Address'] || '').trim();

  if (!fullName || fullName.length < 2) errors.push('Invalid or missing full_name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Invalid email');
  if (!/^[+]?[\d\s\-()]{7,20}$/.test(phone)) errors.push('Invalid phone');
  if (!ALLOWED_GENDERS.includes(gender)) errors.push('Invalid gender');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) errors.push('Invalid date_of_birth (YYYY-MM-DD)');
  if (!ALLOWED_DEPARTMENTS.includes(department)) errors.push('Invalid department');
  if (!course) errors.push('Missing course');
  if (!Number.isInteger(yearOfStudy) || yearOfStudy < 1 || yearOfStudy > 6) {
    errors.push('Invalid year_of_study (1-6)');
  }
  if (!address || address.length < 5) errors.push('Invalid or missing address');

  let isDuplicate = false;
  if (email && (existingEmails.has(email) || seenEmails.has(email))) {
    isDuplicate = true;
    errors.push('Duplicate email address');
  }
  if (email) seenEmails.add(email);

  return {
    data: {
      full_name: fullName,
      email,
      phone,
      gender,
      date_of_birth: dateOfBirth,
      department,
      course,
      year_of_study: yearOfStudy,
      address,
    },
    valid: errors.length === 0,
    isDuplicate,
    errors,
  };
}

async function previewImport(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const workbook = XLSX.readFile(req.file.path, { cellDates: false });
    const firstSheet = workbook.SheetNames[0];
    const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: '' });

    fs.unlink(req.file.path, () => {});

    const { students: existing } = await studentModel.findAll({ limit: 1000 });
    const existingEmails = new Set(existing.map((s) => s.email.toLowerCase()));
    const seenEmails = new Set();

    const evaluated = rawRows.map((row, index) => ({
      rowNumber: index + 2,
      ...validateImportRow(row, existingEmails, seenEmails),
    }));

    const summary = {
      totalRows: evaluated.length,
      validRows: evaluated.filter((r) => r.valid).length,
      invalidRows: evaluated.filter((r) => !r.valid && !r.isDuplicate).length,
      duplicateRows: evaluated.filter((r) => r.isDuplicate).length,
    };

    return res.status(200).json({
      success: true,
      summary,
      rows: evaluated,
    });
  } catch (error) {
    if (req.file?.path) fs.unlink(req.file.path, () => {});
    return next(error);
  }
}

async function confirmImport(req, res, next) {
  try {
    const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid rows provided.' });
    }

    let importedCount = 0;
    const failedRows = [];

    for (const item of rows) {
      try {
        const existing = await studentModel.findByEmail(item.email);
        if (existing) {
          failedRows.push({ email: item.email, reason: 'Duplicate email' });
          continue;
        }
        await studentModel.create(item);
        importedCount += 1;
      } catch (err) {
        failedRows.push({ email: item.email, reason: err.message });
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        importedCount,
        failedCount: failedRows.length,
        failedRows,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getExportRows(query) {
  const { students } = await studentModel.findAll({
    search: String(query.search || '').trim(),
    department: String(query.department || '').trim(),
    gender: String(query.gender || '').trim(),
    limit: 1000,
  });

  return students.map((s) => ({
    'Student ID': sanitizeSpreadsheetCell(s.student_id),
    'Full Name': sanitizeSpreadsheetCell(s.full_name),
    Email: sanitizeSpreadsheetCell(s.email),
    Phone: sanitizeSpreadsheetCell(s.phone),
    Gender: sanitizeSpreadsheetCell(s.gender),
    'Date of Birth': sanitizeSpreadsheetCell(s.date_of_birth),
    Department: sanitizeSpreadsheetCell(s.department),
    Course: sanitizeSpreadsheetCell(s.course),
    'Year of Study': s.year_of_study,
    Address: sanitizeSpreadsheetCell(s.address),
  }));
}

async function exportCsv(req, res, next) {
  try {
    const rows = await getExportRows(req.query);
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="campusenroll-students.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    return next(error);
  }
}

async function exportExcel(req, res, next) {
  try {
    const rows = await getExportRows(req.query);
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="campusenroll-students.xlsx"');
    return res.status(200).send(buffer);
  } catch (error) {
    return next(error);
  }
}

async function exportPdf(req, res, next) {
  try {
    const rows = await getExportRows(req.query);
    const doc = new PDFDocument({ margin: 36, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="campusenroll-students.pdf"');
    doc.pipe(res);

    doc.fontSize(18).font('Helvetica-Bold').text('CampusEnroll — Student Directory');
    doc.fontSize(10).font('Helvetica').fillColor('#777873')
      .text(`Generated on ${new Date().toLocaleDateString()} · Total: ${rows.length}`);
    doc.moveDown(1);

    rows.forEach((r, idx) => {
      doc.fillColor('#202124').fontSize(11).font('Helvetica-Bold')
        .text(`${idx + 1}. ${r['Full Name']} (${r['Student ID']})`);
      doc.fillColor('#555555').fontSize(9).font('Helvetica')
        .text(`${r.Department} · ${r.Course} (Year ${r['Year of Study']}) · ${r.Email}`);
      doc.moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  previewImport,
  confirmImport,
  exportCsv,
  exportExcel,
  exportPdf,
};
