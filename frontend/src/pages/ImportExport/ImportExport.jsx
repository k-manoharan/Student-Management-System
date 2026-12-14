import { useState } from 'react';
import { Upload, Download, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, Button, Badge, EmptyState } from '../../components/common';
import api from '../../services/api';

export default function ImportExport() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  const handlePreview = async () => {
    if (!file) {
      toast.error('Please choose a CSV or XLSX file.');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/students/import/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPreview(res.data);
      toast.success('File validated. Review the preview below.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to preview file.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    const validRows = (preview?.rows || []).filter((r) => r.valid).map((r) => r.data);
    if (validRows.length === 0) {
      toast.error('No valid rows to import.');
      return;
    }
    setImporting(true);
    try {
      const res = await api.post('/students/import/confirm', { rows: validRows });
      toast.success(`Imported ${res.data?.data?.importedCount || 0} students.`);
      setPreview(null);
      setFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const handleExport = (type) => {
    const base = import.meta.env.VITE_API_BASE_URL || '/api';
    window.open(`${base}/students/export/${type}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadSampleCsv = () => {
    const headers = 'full_name,email,phone,gender,date_of_birth,department,course,year_of_study,address';
    const sample = 'Aisha Sharma,aisha.sharma@university.edu,+91 98765 43210,Female,2004-05-14,Computer Science,B.Tech Computer Science,2,"42 MG Road, Bengaluru"';
    const blob = new Blob([`${headers}\n${sample}\n`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-students.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bulk Import &amp; Export</h1>
          <p className="page-subtitle">
            Import student records from CSV/Excel with validation, or export directories.
          </p>
        </div>
      </div>

      <div className="bento-grid">
        <Card className="bento-col-7">
          <h2 className="section-heading" style={{ marginBottom: '0.75rem' }}>
            Bulk Import (CSV / XLSX)
          </h2>
          <p className="page-subtitle" style={{ marginBottom: '1rem' }}>
            Upload a spreadsheet with columns: full_name, email, phone, gender, date_of_birth, department, course, year_of_study, address.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <Button variant="primary" onClick={handlePreview} disabled={loading || !file}>
              <Upload size={16} />
              <span>{loading ? 'Validating...' : 'Preview & Validate'}</span>
            </Button>
            <Button variant="secondary" onClick={handleDownloadSampleCsv}>
              <Download size={16} />
              <span>Sample CSV</span>
            </Button>
          </div>
        </Card>

        <Card className="bento-col-5">
          <h2 className="section-heading" style={{ marginBottom: '0.75rem' }}>
            Bulk Export
          </h2>
          <p className="page-subtitle" style={{ marginBottom: '1rem' }}>
            Download all student records in your preferred format.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Button variant="secondary" onClick={() => handleExport('csv')}>
              <Download size={15} />
              <span>Export CSV</span>
            </Button>
            <Button variant="secondary" onClick={() => handleExport('excel')}>
              <Download size={15} />
              <span>Export Excel</span>
            </Button>
            <Button variant="secondary" onClick={() => handleExport('pdf')}>
              <Download size={15} />
              <span>Export PDF</span>
            </Button>
          </div>
        </Card>

        <Card className="bento-col-12">
          <div className="card-header">
            <h2 className="section-heading">Import Preview</h2>
            {preview?.summary?.validRows > 0 && (
              <Button variant="primary" size="sm" onClick={handleConfirmImport} disabled={importing}>
                <CheckCircle2 size={15} />
                <span>{importing ? 'Importing...' : `Confirm Import (${preview.summary.validRows} valid)`}</span>
              </Button>
            )}
          </div>

          {!preview ? (
            <EmptyState
              title="No file previewed"
              description="Upload a CSV or XLSX file and click Preview & Validate."
            />
          ) : (
            <div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <Badge variant="neutral">Total: {preview.summary.totalRows}</Badge>
                <Badge variant="success">Valid: {preview.summary.validRows}</Badge>
                <Badge variant="danger">Invalid: {preview.summary.invalidRows}</Badge>
                <Badge variant="warning">Duplicates: {preview.summary.duplicateRows}</Badge>
              </div>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.rows.map((r) => (
                      <tr key={r.rowNumber}>
                        <td>{r.rowNumber}</td>
                        <td>{r.data.full_name || '—'}</td>
                        <td>{r.data.email || '—'}</td>
                        <td>
                          <Badge variant={r.valid ? 'success' : r.isDuplicate ? 'warning' : 'danger'}>
                            {r.valid ? 'Valid' : r.isDuplicate ? 'Duplicate' : 'Invalid'}
                          </Badge>
                        </td>
                        <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          {r.errors.join(', ') || 'Ready'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
