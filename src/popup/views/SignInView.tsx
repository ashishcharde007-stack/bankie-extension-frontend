import { motion } from 'motion/react';

interface SignInViewProps {
  onSignIn: () => void;
}

export default function SignInView({ onSignIn }: SignInViewProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] p-8 text-center bg-gray-50">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-5xl mb-6 shadow-xl shadow-blue-200"
      >
        B
      </motion.div>
      
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Bankie Email Sender</h1>
      <p className="text-gray-500 mb-10">Send emails from any job platform</p>
      
      <button
        onClick={onSignIn}
        className="flex items-center justify-center gap-3 w-full bg-white border border-gray-300 rounded-lg px-6 py-3 text-gray-700 font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
      >
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
        Sign in with Google
      </button>
      
      <p className="mt-6 text-xs text-gray-400 max-w-[240px]">
        We only use Gmail to send emails on your behalf. Your data is secure.
      </p>
    </div>
  );
}
