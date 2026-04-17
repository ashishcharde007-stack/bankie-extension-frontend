import { FileText, ChevronDown } from 'lucide-react';

interface ResumeSelectorProps {
  resumes: any[];
  selectedId: string;
  onChange: (id: string) => void;
}

export default function ResumeSelector({ resumes, selectedId, onChange }: ResumeSelectorProps) {
  return (
    <div className="relative">
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
        Resume Attachment
      </label>
      <div className="relative">
        <select
          value={selectedId}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none bg-white border border-gray-300 rounded-lg pl-10 pr-10 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all cursor-pointer"
        >
          <option value="">Select a resume...</option>
          {resumes.map((resume) => (
            <option key={resume.id} value={resume.id}>
              {resume.label} ({resume.filename})
            </option>
          ))}
          <option value="new">+ Upload New Resume</option>
        </select>
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          <FileText size={18} />
        </div>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          <ChevronDown size={18} />
        </div>
      </div>
    </div>
  );
}
