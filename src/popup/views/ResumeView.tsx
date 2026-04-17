import { useState } from 'react';
import { Upload, Trash2, FileText, ArrowLeft, CheckCircle } from 'lucide-react';

interface ResumeViewProps {
  onViewChange: (view: string) => void;
}

export default function ResumeView({ onViewChange }: ResumeViewProps) {
  const [resumes, setResumes] = useState([
    { id: '1', label: 'Main Resume', filename: 'Ashish_Resume.pdf', date: 'Mar 20, 2024', size: '245 KB', isDefault: true },
    { id: '2', label: 'Frontend Resume', filename: 'Ashish_Frontend.pdf', date: 'Mar 25, 2024', size: '312 KB', isDefault: false }
  ]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      setResumes(resumes.filter(r => r.id !== id));
    }
  };

  const setAsDefault = (id: string) => {
    setResumes(resumes.map(r => ({ ...r, isDefault: r.id === id })));
  };

  return (
    <div className="p-4 bg-gray-50 min-h-[500px]">
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={() => onViewChange('compose')}
          className="flex items-center gap-1 text-gray-500 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Back</span>
        </button>
        <h2 className="text-lg font-bold text-gray-800">Manage Resumes</h2>
      </div>

      <div className="space-y-4">
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center bg-white hover:border-blue-400 transition-all cursor-pointer group">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Upload size={24} />
          </div>
          <p className="text-sm font-bold text-gray-800">Upload New Resume</p>
          <p className="text-xs text-gray-400 mt-1">PDF only, max 5MB</p>
        </div>

        <div className="space-y-3">
          {resumes.map((resume) => (
            <div key={resume.id} className={`bg-white p-4 rounded-xl border ${resume.isDefault ? 'border-blue-200 ring-1 ring-blue-100' : 'border-gray-100'} shadow-sm`}>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-50 text-gray-400 rounded-lg">
                  <FileText size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-800 truncate">{resume.label}</h3>
                    {resume.isDefault && (
                      <span className="flex items-center gap-1 text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                        <CheckCircle size={8} />
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{resume.filename}</p>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400 font-medium">
                    <span>{resume.date}</span>
                    <span>•</span>
                    <span>{resume.size}</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete(resume.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              
              {!resume.isDefault && (
                <button 
                  onClick={() => setAsDefault(resume.id)}
                  className="w-full mt-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-50 transition-all"
                >
                  Set as Default
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
