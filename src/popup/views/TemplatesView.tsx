import { useState } from 'react';
import { Plus, Trash2, Edit2, ArrowLeft, Layout } from 'lucide-react';

interface TemplatesViewProps {
  onViewChange: (view: string) => void;
}

export default function TemplatesView({ onViewChange }: TemplatesViewProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [templates, setTemplates] = useState([
    { id: '1', name: 'Software Engineer Application', subject: 'Application for Software Engineer position', body: 'Hi,\n\nI am writing to express my interest...', platform: 'LinkedIn' },
    { id: '2', name: 'Product Manager Referral', subject: 'Referral for PM role', body: 'Hello,\n\nI am reaching out regarding...', platform: 'General' }
  ]);

  const [newTemplate, setNewTemplate] = useState({ name: '', subject: '', body: '' });

  const handleCreate = () => {
    if (!newTemplate.name || !newTemplate.subject || !newTemplate.body) return;
    const template = {
      ...newTemplate,
      id: Date.now().toString(),
      platform: 'Custom'
    };
    setTemplates([template, ...templates]);
    setIsCreating(false);
    setNewTemplate({ name: '', subject: '', body: '' });
  };

  const handleDelete = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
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
        <h2 className="text-lg font-bold text-gray-800">Email Templates</h2>
      </div>

      {isCreating ? (
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Template Name</label>
            <input
              type="text"
              value={newTemplate.name}
              onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Frontend Dev Application"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Subject</label>
            <input
              type="text"
              value={newTemplate.subject}
              onChange={(e) => setNewTemplate({ ...newTemplate, subject: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Email subject"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Body</label>
            <textarea
              rows={6}
              value={newTemplate.body}
              onChange={(e) => setNewTemplate({ ...newTemplate, body: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Write your template body..."
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button 
              onClick={() => setIsCreating(false)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
            <button 
              onClick={handleCreate}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Save Template
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <button 
            onClick={() => setIsCreating(true)}
            className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-all"
          >
            <Plus size={20} />
            <span className="font-medium">Create New Template</span>
          </button>

          {templates.map((template) => (
            <div key={template.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-blue-200 transition-all group">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-gray-800">{template.name}</h3>
                  <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                    {template.platform}
                  </span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Edit2 size={14} />
                  </button>
                  <button 
                    onClick={() => handleDelete(template.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2 mb-3">{template.body}</p>
              <button 
                onClick={() => onViewChange('compose')}
                className="w-full py-2 bg-gray-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-600 hover:text-white transition-all"
              >
                Use this template
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
