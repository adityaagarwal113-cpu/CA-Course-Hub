import React, { useState } from 'react';
import { PageView, Course, CALevel } from '../../types';
import { DataService } from '../../services/dataService';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Download, 
  CheckCircle, 
  AlertTriangle, 
  ArrowLeft, 
  FileText,
  Trash2,
  Layers
} from 'lucide-react';

interface BulkImportPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const BulkImportPage: React.FC<BulkImportPageProps> = ({ onNavigate }) => {
  const [fileContent, setFileContent] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [parsedCourses, setParsedCourses] = useState<Partial<Course>[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [importSuccess, setImportSuccess] = useState<number | null>(null);

  const handleDownloadSampleCourseCSV = () => {
    const csvContent = [
      'courseName,subject,facultyName,providerName,level,mode,attempt,views,validity,mrp,partnerPrice,courseType,booksIncluded,language',
      '"CA Final Advanced Auditing Regular Batch","Advanced Auditing & Ethics","CA Kapil Goyal","Aldine CA","CA Final","Google Drive","Nov 2026","1.5 Views","12 Months",13500,10999,"Regular","Hardcopy Books (Set of 3)","Hinglish"',
      '"CA Inter Corporate Laws Fastrack","Corporate & Other Laws","CA Shubham Singhal","VSmart Academy","CA Intermediate","Google Drive","Sept 2026","1.8 Views","6 Months",8500,6499,"Fastrack","Compact Notes + Question Bank","Hinglish"',
      '"CA Final AFM Exam Booster","Advanced Financial Management (AFM)","CA Praveen Sharma","Aldine CA","CA Final","Mobile App","May 2026","Unlimited","Till Exam",9900,7499,"Exam Booster","Digital PDF Formula Chart","English"'
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'sample_ca_courses_import.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = event => {
      const text = event.target?.result as string;
      setFileContent(text);
      parseCourseCSV(text);
    };
    reader.readAsText(file);
  };

  const parseCourseCSV = (csvText: string) => {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
      setParseErrors(['CSV file is empty or has no data rows.']);
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const parsed: Partial<Course>[] = [];
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Handle simple CSV parsing with quotes
      const values: string[] = [];
      let currentVal = '';
      let inQuotes = false;

      for (let charIdx = 0; charIdx < line.length; charIdx++) {
        const char = line[charIdx];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(currentVal.trim().replace(/^"|"$/g, ''));
          currentVal = '';
        } else {
          currentVal += char;
        }
      }
      values.push(currentVal.trim().replace(/^"|"$/g, ''));

      if (values.length < 4) {
        errors.push(`Row ${i + 1}: Insufficient column values`);
        continue;
      }

      const rowObj: any = {};
      headers.forEach((h, idx) => {
        rowObj[h] = values[idx] || '';
      });

      if (!rowObj.courseName || !rowObj.subject || !rowObj.facultyName) {
        errors.push(`Row ${i + 1}: Missing mandatory courseName, subject, or facultyName.`);
        continue;
      }

      parsed.push({
        courseName: rowObj.courseName,
        subject: rowObj.subject,
        facultyName: rowObj.facultyName,
        providerName: rowObj.providerName || 'VSmart Academy',
        level: (rowObj.level as CALevel) || 'CA Final',
        mode: (rowObj.mode as any) || 'Google Drive',
        attempt: rowObj.attempt || 'May 2026 / Nov 2026',
        views: rowObj.views || '1.5 Views',
        validity: rowObj.validity || '12 Months',
        mrp: Number(rowObj.mrp) || 12000,
        partnerPrice: Number(rowObj.partnerPrice) || 9999,
        courseType: (rowObj.courseType as any) || 'Regular',
        booksIncluded: rowObj.booksIncluded || 'Hardcopy Study Material Included',
        language: rowObj.language || 'Hinglish',
        active: true,
        featured: false
      });
    }

    setParsedCourses(parsed);
    setParseErrors(errors);
    setImportSuccess(null);
  };

  const handleCommitImport = () => {
    if (parsedCourses.length === 0) return;
    const result = DataService.importCoursesBulk(parsedCourses);
    setImportSuccess(result.imported);
    setParsedCourses([]);
    setFileContent('');
    setFileName('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div>
          <button
            onClick={() => onNavigate('admin-dashboard')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Dashboard
          </button>
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
              <UploadCloud className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Bulk CSV Course Import Tool
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Bulk upload batches from faculties and partner academies directly into the marketplace database.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleDownloadSampleCourseCSV}
          className="px-4 py-2.5 bg-white hover:bg-slate-50 text-indigo-700 font-semibold border border-indigo-200 rounded-xl text-xs transition flex items-center gap-2 shadow-sm self-start sm:self-auto"
        >
          <Download className="w-4 h-4" /> Download Sample CSV Template
        </button>
      </div>

      {importSuccess !== null && (
        <div className="mb-8 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-900">
          <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="font-bold text-sm">Bulk Import Successful!</h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              Successfully imported {importSuccess} new courses into the active course catalogue.
            </p>
          </div>
        </div>
      )}

      {/* Upload Zone */}
      <div className="bg-white rounded-2xl border-2 border-dashed border-indigo-200 p-8 text-center mb-8 hover:border-indigo-400 transition bg-indigo-50/20">
        <FileSpreadsheet className="w-12 h-12 text-indigo-500 mx-auto mb-3" />
        <h3 className="font-bold text-slate-900 text-base mb-1">
          Upload Courses CSV File
        </h3>
        <p className="text-slate-500 text-xs max-w-md mx-auto mb-5">
          Select or drag your comma-separated spreadsheet. Ensure columns match the sample template headers.
        </p>

        <label className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-sm transition">
          <UploadCloud className="w-4 h-4" /> Choose CSV File
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        {fileName && (
          <div className="mt-3 text-xs font-medium text-slate-700">
            Selected: <span className="font-mono font-bold text-indigo-600">{fileName}</span>
          </div>
        )}
      </div>

      {/* Errors Display */}
      {parseErrors.length > 0 && (
        <div className="mb-8 bg-rose-50 border border-rose-200 rounded-2xl p-5">
          <h4 className="font-bold text-rose-900 text-sm flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            Validation Issues Detected ({parseErrors.length})
          </h4>
          <ul className="list-disc list-inside text-xs text-rose-800 space-y-1">
            {parseErrors.map((err, idx) => (
              <li key={`parse-err-${idx}-${err.slice(0, 20)}`}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Validated Rows Preview */}
      {parsedCourses.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Preview Verified Batches ({parsedCourses.length})
              </h3>
              <p className="text-slate-500 text-xs">Review data before committing to the database.</p>
            </div>

            <button
              onClick={handleCommitImport}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" /> Commit & Import {parsedCourses.length} Courses
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/70 text-slate-700 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3">Course Name</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Faculty</th>
                  <th className="p-3">Level</th>
                  <th className="p-3">Mode</th>
                  <th className="p-3">MRP (₹)</th>
                  <th className="p-3">Partner Price (₹)</th>
                  <th className="p-3">Validity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {parsedCourses.map((c, idx) => (
                  <tr key={c.courseId || `preview-course-${c.courseName}-${idx}`} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-900">{c.courseName}</td>
                    <td className="p-3 text-slate-700">{c.subject}</td>
                    <td className="p-3 text-indigo-700 font-medium">{c.facultyName}</td>
                    <td className="p-3">{c.level}</td>
                    <td className="p-3">{c.mode}</td>
                    <td className="p-3 line-through text-slate-400">₹{c.mrp}</td>
                    <td className="p-3 font-bold text-emerald-600">₹{c.partnerPrice}</td>
                    <td className="p-3 text-slate-600">{c.validity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
