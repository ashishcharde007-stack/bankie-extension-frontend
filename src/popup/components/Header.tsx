import { LogOut, Settings, User } from 'lucide-react';

interface HeaderProps {
  user: any;
  onSignOut: () => void;
  onViewChange: (view: string) => void;
}

export default function Header({ user, onSignOut, onViewChange }: HeaderProps) {
  return (
    <header className="flex items-center justify-between p-4 border-b border-gray-100 bg-white sticky top-0 z-10">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => onViewChange('compose')}>
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
          B
        </div>
        <span className="font-bold text-gray-800">Bankie</span>
      </div>
      
      <div className="flex items-center gap-3">
        <button 
          onClick={() => onViewChange('templates')}
          className="p-2 text-gray-500 hover:bg-gray-50 rounded-full transition-colors"
          title="Templates"
        >
          <Settings size={20} />
        </button>
        
        <div className="group relative">
          <img 
            src={user?.picture || 'https://picsum.photos/seed/user/100/100'} 
            alt={user?.name} 
            className="w-8 h-8 rounded-full border border-gray-200 cursor-pointer"
          />
          <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20">
            <div className="p-3 border-b border-gray-50">
              <p className="text-sm font-semibold text-gray-800 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <button 
              onClick={() => onViewChange('resumes')}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left"
            >
              <User size={16} />
              Manage Resumes
            </button>
            <button 
              onClick={onSignOut}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
