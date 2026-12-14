const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const importExportController = require('../controllers/importExportController');

const tempDir = path.join(__dirname, '../../storage/tmp');
fs.mkdirSync(tempDir, { recursive: true });

const upload = multer({
  dest: tempDir,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.csv' || ext === '.xlsx') {
      cb(null, true);
    } else {
      cb(new Error('Only .csv and .xlsx files are allowed.'));
    }
  },
});

const router = express.Router();

router.post('/import/preview', upload.single('file'), importExportController.previewImport);
router.post('/import/confirm', importExportController.confirmImport);
router.get('/export/csv', importExportController.exportCsv);
router.get('/export/excel', importExportController.exportExcel);
router.get('/export/pdf', importExportController.exportPdf);

module.exports = router;
