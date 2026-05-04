import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome to PM-AJAY Portal!');
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      toast.error(err.message || err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const demoLogins = [
    { label: 'Centre Admin', email: 'admin@pmajay.gov.in', password: 'admin123', color: '#FF9933' },
    { label: 'State Officer', email: 'ap@pmajay.gov.in', password: 'state123', color: '#3b82f6' },
    { label: 'Agency Officer', email: 'agency-ap@pmajay.gov.in', password: 'agency123', color: '#10b981' },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center">
        {/* Animated gradient orbs */}
        <div className="absolute w-96 h-96 rounded-full opacity-20 blur-3xl" style={{ background: 'var(--gradient-saffron)', top: '10%', left: '10%', animation: 'pulse-glow 4s ease-in-out infinite' }} />
        <div className="absolute w-80 h-80 rounded-full opacity-15 blur-3xl" style={{ background: 'var(--gradient-3)', bottom: '15%', right: '10%', animation: 'pulse-glow 5s ease-in-out infinite 1s' }} />
        <div className="absolute w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ background: 'var(--gradient-4)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', animation: 'pulse-glow 6s ease-in-out infinite 2s' }} />

        <div className="relative z-10 text-center px-12 animate-fadeInUp">
          {/* Ashoka Chakra inspired logo */}
          <div className="mx-auto w-32 h-32 rounded-full flex items-center justify-center mb-8 relative" style={{ background: 'linear-gradient(135deg, #FF9933, #FF7E0A)' }}>
            <div className="w-24 h-24 rounded-full border-4 border-white/30 flex items-center justify-center">
              <span className="text-white text-4xl font-black">PM</span>
            </div>
            <div className="absolute inset-0 rounded-full animate-spin" style={{ borderTop: '2px solid rgba(255,255,255,0.3)', animationDuration: '8s' }} />
          </div>

          <h1 className="text-4xl font-extrabold text-white mb-3">
            PM-AJAY
          </h1>
          <p className="text-lg text-blue-200 mb-2 font-medium">
            Pradhan Mantri Adi Janjati
          </p>
          <p className="text-lg text-blue-200 mb-6 font-medium">
            Adivasi Yojana
          </p>
          <div className="w-24 h-1 mx-auto rounded-full mb-6" style={{ background: 'var(--gradient-saffron)' }} />
          <p className="text-slate-400 text-sm leading-relaxed max-w-md mx-auto">
            Digital Coordination Platform for monitoring and managing Tribal Welfare projects across India.
            Track agencies, projects, fund flows, and ensure timely implementation.
          </p>

          {/* Tricolor bar */}
          <div className="flex mt-10 mx-auto w-48 h-1.5 rounded-full overflow-hidden">
            <div className="flex-1" style={{ background: '#FF9933' }} />
            <div className="flex-1 bg-white" />
            <div className="flex-1" style={{ background: '#138808' }} />
          </div>
        </div>
      </div>

      {/* Right login panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-3" style={{ background: 'var(--gradient-saffron)' }}>
              <span className="text-white text-2xl font-black">PM</span>
            </div>
            <h1 className="text-2xl font-bold text-white">PM-AJAY Portal</h1>
          </div>

          <div className="glass rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
            <p className="text-slate-400 text-sm mb-8">Sign in to your account to continue</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                <div className="relative">
                  <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input pl-10"
                    placeholder="officer@pmajay.gov.in"
                    required
                    id="login-email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input pl-10 pr-10"
                    placeholder="••••••••"
                    required
                    id="login-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <HiOutlineEyeOff size={18} /> : <HiOutlineEye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center py-3"
                id="login-submit"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {/* Demo logins */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <p className="text-xs text-slate-500 mb-3 text-center uppercase tracking-wider">Demo Accounts</p>
              <div className="space-y-2">
                {demoLogins.map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => {
                      setEmail(demo.email);
                      setPassword(demo.password);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all text-left"
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ background: demo.color }}
                    >
                      {demo.label.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200">{demo.label}</p>
                      <p className="text-xs text-slate-500 truncate">{demo.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
