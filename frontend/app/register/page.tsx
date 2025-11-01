import { Metadata } from 'next';
import RegisterForm from '@/components/RegisterForm';

export const metadata: Metadata = {
  title: 'Register - CollabSpace',
  description: 'Create your CollabSpace account',
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl">
              CS
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Join CollabSpace
          </h1>
          <p className="text-gray-300 text-lg">
            Create your account and start collaborating
          </p>
        </div>

        {/* Register Form */}
        <div className="glass rounded-3xl p-8 border border-white/20 shadow-2xl">
          <RegisterForm />
          
          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-transparent text-gray-400">Already have an account?</span>
            </div>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <a
              href="/login"
              className="text-purple-300 hover:text-purple-200 font-medium transition-colors duration-300"
            >
              Login to your account 
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-gray-400 text-sm">
            By creating an account, you agree to our{' '}
            <a href="#" className="text-purple-300 hover:text-purple-200 transition-colors">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-purple-300 hover:text-purple-200 transition-colors">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}