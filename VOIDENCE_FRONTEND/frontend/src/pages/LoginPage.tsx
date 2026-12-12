import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { BrandMark } from '../components/marketing/BrandMark';
import { VOID_EASE } from '../lib/motion';
import { authApi } from '../services/api';

export const LoginPage: React.FC = () => {
  const { login, verifyOtp, register, requestLoginCode } = useAuth();
  const { navigate, redirectAfterLogin } = useRouter();
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [screen, setScreen] = useState<'login' | 'otp' | 'register' | 'reset-request' | 'reset-confirm'>('login');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [purpose, setPurpose] = useState<'LOGIN' | 'ACCOUNT_VERIFICATION'>('LOGIN');
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const submitLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const result = await login(mode === 'email' ? email.trim() : undefined, mode === 'phone' ? phone.trim() : undefined, password);
    setLoading(false);
    if (!result.success) {
      setError(result.error || 'Sign-in could not be completed.');
      return;
    }
    setPurpose('LOGIN');
    setSuccess(result.verification_destination ? `Code sent to ${result.verification_destination}.` : 'Verification code sent.');
    setScreen('otp');
  };

  const submitRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const result = await register({
      full_name: fullName,
      email: mode === 'email' ? email.trim() : undefined,
      phone: mode === 'phone' ? phone.trim() : undefined,
      password,
      confirm_password: confirmPassword,
    });
    setLoading(false);
    if (!result.success) {
      setError(result.error || 'Registration could not be completed.');
      return;
    }
    setPurpose('ACCOUNT_VERIFICATION');
    setSuccess(result.verification_destination ? `Verification code sent to ${result.verification_destination}.` : 'Verification code sent.');
    setScreen('otp');
  };

  const submitOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const code = otp.join('');
    const result = await verifyOtp(mode === 'email' ? email.trim() : undefined, mode === 'phone' ? phone.trim() : undefined, code, purpose);
    setLoading(false);
    if (!result.success) {
      setError(result.error || 'The verification code is invalid.');
      return;
    }
    navigate(redirectAfterLogin || '/dashboard', { replace: true });
  };

  const resendOtp = async () => {
    setError(null);
    setLoading(true);
    const result = await requestLoginCode(mode === 'email' ? email.trim() : undefined, mode === 'phone' ? phone.trim() : undefined);
    setLoading(false);
    setError(result.success ? null : result.error || 'A verification code could not be sent.');
  };

  const requestPasswordReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authApi.requestPasswordReset(mode === 'email' ? { email: email.trim() } : { phone: phone.trim() });
      setSuccess('If the account exists, reset instructions have been sent.');
      setScreen('reset-confirm');
    } catch (resetError: any) {
      setError(resetError.message || 'Password reset could not be requested.');
    } finally {
      setLoading(false);
    }
  };

  const confirmPasswordReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authApi.confirmPasswordReset({
        email: mode === 'email' ? email.trim() : undefined,
        phone: mode === 'phone' ? phone.trim() : undefined,
        code: otp.join(''),
        password,
        confirm_password: confirmPassword,
      });
      setSuccess('Password updated. Sign in with your new password.');
      setScreen('login');
      setPassword('');
      setConfirmPassword('');
      setOtp(['', '', '', '', '', '']);
    } catch (resetError: any) {
      setError(resetError.message || 'Password reset could not be completed.');
    } finally {
      setLoading(false);
    }
  };

  const updateOtp = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  return (
    <div className="min-h-screen bg-void-bg text-void-text flex flex-col lg:flex-row font-sans">
      <div className="relative w-full lg:w-1/2 bg-void-sidebar border-b lg:border-b-0 lg:border-r border-void-border p-8 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 bg-void-grid opacity-20 pointer-events-none" />
        <div className="relative z-10 flex items-center gap-3">
          <BrandMark />
          <button type="button" onClick={() => navigate('/')} className="text-left">
            <div className="font-display font-bold text-lg tracking-[0.08em] text-void-white">VOIDENCE</div>
            <div className="text-[10px] font-mono text-void-muted mt-1">VERIFY BEYOND DELETION</div>
          </button>
        </div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: VOID_EASE }} className="relative z-10 py-12 lg:py-0 max-w-lg space-y-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-void-white leading-tight">Deletion Is Not Proof. <span className="text-void-silver">Verification Is.</span></h1>
          <p className="text-sm text-void-subtext leading-relaxed">Protect your evidence, control your data, and review verifiable cross-layer findings through a secure account.</p>
          <div className="space-y-3">
            {['Verified email or phone sign-in', 'Server-enforced account isolation', 'Tamper-evident audit evidence'].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-xs text-void-subtext"><CheckCircle2 className="w-4 h-4 text-emerald-400" /><span>{item}</span></div>
            ))}
          </div>
        </motion.div>
        <button type="button" onClick={() => navigate('/')} className="relative z-10 inline-flex items-center gap-1.5 text-xs text-void-subtext hover:text-void-white"><ArrowLeft className="w-3.5 h-3.5" />Back to website</button>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: VOID_EASE }} className="w-full max-w-md space-y-6">
          <AnimatePresence mode="wait">
            {screen === 'reset-request' ? (
              <motion.div key="reset-request" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-5">
                <div><h2 className="font-display text-2xl font-bold text-void-white">Reset your password</h2><p className="text-sm text-void-subtext mt-1">We will send a one-time code to the account contact.</p></div>
                {error && <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/20 text-rose-300 text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
                <form onSubmit={requestPasswordReset} className="space-y-4">
                  {mode === 'email' ? <Input label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required leftIcon={<Mail className="w-3.5 h-3.5" />} /> : <Input label="Phone number" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required leftIcon={<Phone className="w-3.5 h-3.5" />} />}
                  <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>Send reset code</Button>
                </form>
                <button type="button" onClick={() => setScreen('login')} className="text-xs text-void-silver">Back to sign in</button>
              </motion.div>
            ) : screen === 'reset-confirm' ? (
              <motion.div key="reset-confirm" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-5">
                <div><h2 className="font-display text-2xl font-bold text-void-white">Create a new password</h2><p className="text-sm text-void-subtext mt-1">{success}</p></div>
                {error && <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/20 text-rose-300 text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
                <form onSubmit={confirmPasswordReset} className="space-y-4">
                  <Input label="Six-digit reset code" value={otp.join('')} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6).split(''))} placeholder="000000" />
                  <Input label="New password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required />
                  <Input label="Confirm new password" type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
                  <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>Update password</Button>
                </form>
              </motion.div>
            ) : screen === 'otp' ? (
              <motion.div key="otp" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-void-white">Enter verification code</h2>
                  <p className="text-sm text-void-subtext mt-1">{success}</p>
                </div>
                {error && <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/20 text-rose-300 text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
                <form onSubmit={submitOtp} className="space-y-5">
                  <div className="flex justify-between gap-2">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(element) => { otpRefs.current[index] = element; }}
                        value={digit}
                        onChange={(event) => updateOtp(index, event.target.value)}
                        onKeyDown={(event) => { if (event.key === 'Backspace' && !digit && index > 0) otpRefs.current[index - 1]?.focus(); }}
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`Verification digit ${index + 1}`}
                        className="w-full h-12 rounded-md border border-void-border bg-void-card text-center text-lg font-mono text-void-white focus:border-void-silver focus:outline-none"
                      />
                    ))}
                  </div>
                  <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading} disabled={otp.some((digit) => !digit)} rightIcon={<ArrowRight className="w-4 h-4" />}>Verify and continue</Button>
                </form>
                <button type="button" onClick={resendOtp} disabled={loading} className="text-xs text-void-silver hover:text-void-white">Resend code</button>
              </motion.div>
            ) : (
              <motion.div key={screen} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-void-white">{screen === 'register' ? 'Create your account' : 'Welcome back'}</h2>
                  <p className="text-sm text-void-subtext mt-1">{screen === 'register' ? 'Register using a verified email or phone number.' : 'Sign in with a verified email or phone number.'}</p>
                </div>
                <div className="grid grid-cols-2 rounded-lg border border-void-border p-1">
                  <button type="button" onClick={() => setMode('email')} className={`h-9 rounded-md text-xs flex items-center justify-center gap-2 ${mode === 'email' ? 'bg-void-card text-void-white' : 'text-void-subtext'}`}><Mail className="w-3.5 h-3.5" />Email</button>
                  <button type="button" onClick={() => setMode('phone')} className={`h-9 rounded-md text-xs flex items-center justify-center gap-2 ${mode === 'phone' ? 'bg-void-card text-void-white' : 'text-void-subtext'}`}><Phone className="w-3.5 h-3.5" />Phone</button>
                </div>
                {error && <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/20 text-rose-300 text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
                <form onSubmit={screen === 'register' ? submitRegister : submitLogin} className="space-y-4">
                  {screen === 'register' && <Input label="Full name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full name" required />}
                  {mode === 'email' ? (
                    <Input label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" leftIcon={<Mail className="w-3.5 h-3.5" />} required />
                  ) : (
                    <Input label="Phone number" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 555 555 5555" leftIcon={<Phone className="w-3.5 h-3.5" />} required />
                  )}
                  <Input label="Password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={screen === 'register' ? '12+ characters' : 'Enter password'} leftIcon={<Lock className="w-3.5 h-3.5" />} rightElement={<button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</button>} required />
                  {screen === 'register' && <Input label="Confirm password" type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Repeat password" leftIcon={<Lock className="w-3.5 h-3.5" />} required />}
                  {screen === 'login' && (
                    <div className="flex justify-end">
                      <button type="button" onClick={() => { setError(null); setSuccess(null); setScreen('reset-request'); }} className="text-xs text-void-silver hover:text-void-white">Forgot password?</button>
                    </div>
                  )}
                  <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading} rightIcon={<ArrowRight className="w-4 h-4" />}>{screen === 'register' ? 'Create account' : 'Continue securely'}</Button>
                </form>
                <button type="button" onClick={() => { setScreen(screen === 'register' ? 'login' : 'register'); setError(null); setPassword(''); setConfirmPassword(''); }} className="text-xs text-void-silver hover:text-void-white">
                  {screen === 'register' ? 'Already have an account? Sign in' : 'New to VOIDENCE? Create an account'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};
