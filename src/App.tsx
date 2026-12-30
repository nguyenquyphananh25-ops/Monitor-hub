import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  User,
  Lock,
  Mail,
  Key,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Bug,
  Copy,
  Check,
  School,
  FileSpreadsheet,
  CalendarCheck,
  Award,
  FileSignature,
  PenTool,
  Phone,
  Building,
  GraduationCap,
  ChevronRight,
  ExternalLink,
  Users
} from 'lucide-react';
import { Storage } from './storage.js';

interface UserAccount {
  username: string;
  password?: string;
  fullName: string;
  studentId: string;
  dob?: string;
  classId: string;
  faculty?: string;
  phone?: string;
  email: string;
  status?: 'verified' | 'pending';
  role?: 'monitor' | 'admin' | 'student';
  adminUnitId?: string;
  activationCode?: string;
  signature?: string | null;
}

export default function App() {
  // Main view router: 'homepage' | 'login' | 'mfa'
  const [currentView, setCurrentView] = useState<'homepage' | 'login' | 'mfa'>('homepage');
  
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      return Storage.getCurrentUser();
    } catch {
      return null;
    }
  });

  // Login / Register tab state
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');

  // Login form states
  const [username, setUsername] = useState('loptruong_23e12');
  const [password, setPassword] = useState('ulis');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginErrors, setLoginErrors] = useState<{ username?: string; password?: string; general?: string }>({});

  // Registration form states
  const [regData, setRegData] = useState({
    fullName: '',
    studentId: '',
    dob: '',
    classId: '',
    faculty: 'Khoa Ngôn ngữ và Văn hóa Anh',
    phone: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  // Secondary verification states (running silently under the hood)
  const [pendingUser, setPendingUser] = useState<UserAccount | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCode, setBackupCode] = useState('ULIS-8821-SAFE');
  const [verifyMethod, setVerifyMethod] = useState<'email' | 'backup'>('email');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [backupInput, setBackupInput] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isVerifyLocked, setIsVerifyLocked] = useState(false);
  const [isVerifySuccess, setIsVerifySuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);

  // References to 6 digit inputs for keyboard navigation
  const digitInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Sync with storage on mount and window auth events
  useEffect(() => {
    Storage.init();
    const existing = Storage.getCurrentUser();
    const appEl = document.getElementById('app');

    if (existing) {
      setCurrentUser(existing);
      if (appEl) appEl.classList.remove('hidden');
    } else {
      setCurrentUser(null);
      if (appEl) appEl.classList.add('hidden');
      setCurrentView('homepage');
    }

    const handleAuthChange = () => {
      const u = Storage.getCurrentUser();
      setCurrentUser(u);
      const targetAppEl = document.getElementById('app');
      if (u) {
        if (targetAppEl) targetAppEl.classList.remove('hidden');
      } else {
        if (targetAppEl) targetAppEl.classList.add('hidden');
        setCurrentView('homepage');
      }
    };

    window.addEventListener('storage', handleAuthChange);
    window.addEventListener('ulis:auth-change', handleAuthChange);
    return () => {
      window.removeEventListener('storage', handleAuthChange);
      window.removeEventListener('ulis:auth-change', handleAuthChange);
    };
  }, []);

  // 60-second cooldown timer for verification code resend
  useEffect(() => {
    let timer: any = null;
    if (currentView === 'mfa' && resendCooldown > 0 && !isVerifyLocked && !isVerifySuccess) {
      timer = setInterval(() => {
        setResendCooldown(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [currentView, resendCooldown, isVerifyLocked, isVerifySuccess]);

  // Mask email helper for privacy
  const maskEmail = (emailStr?: string) => {
    if (!emailStr || !emailStr.includes('@')) return emailStr || '';
    const [local, domain] = emailStr.split('@');
    if (local.length <= 4) return `${local}***@${domain}`;
    return `${local.slice(0, 4)}***@${domain}`;
  };

  // Helper to sync user session with dashboard
  const syncWithApp = (user: UserAccount | null) => {
    setCurrentUser(user);
    if (user) {
      Storage.setCurrentUser(user);
      const appEl = document.getElementById('app');
      if (appEl) {
        appEl.classList.remove('hidden');
        // @ts-ignore
        if (typeof window.renderApp === 'function') {
          // @ts-ignore
          window.state = window.state || {};
          // @ts-ignore
          window.state.currentUser = user;
          // @ts-ignore
          window.state.activeTaskId = null;
          const isStudent = user.role === 'student';
          const isAdmin = user.role === 'admin';
          const nextRoleMode = isStudent ? 'student' : 'monitor';
          Storage.setRoleMode(nextRoleMode, user);
          // @ts-ignore
          window.state.roleMode = nextRoleMode;
          // @ts-ignore
          window.state.currentView = isStudent ? 'student_portal' : (isAdmin ? 'admin_dashboard' : 'dashboard');
          if (isStudent) {
            // @ts-ignore
            window.state.studentPortalTab = 'tasks';
            // @ts-ignore
            window.state.demoStudentId = user.studentId;
            Storage.setDemoStudentId(user.studentId);
          } else {
            const classId = user.role === 'admin' ? '23E12' : user.classId;
            // @ts-ignore
            window.state.demoStudentId = Storage.getDemoStudentId(classId);
          }
          // @ts-ignore
          window.renderApp();
        }
      }
    } else {
      Storage.setCurrentUser(null);
      const appEl = document.getElementById('app');
      if (appEl) appEl.classList.add('hidden');
    }
    window.dispatchEvent(new CustomEvent('ulis:auth-change'));
  };

  // Trigger secondary verification under the hood
  const initiateSecondaryVerification = (user: UserAccount) => {
    const generatedCode = String(Math.floor(100000 + Math.random() * 900000));
    const safeBackupCode = user.activationCode || 'ULIS-8821-SAFE';

    setPendingUser(user);
    setVerificationCode(generatedCode);
    setBackupCode(safeBackupCode);
    setVerifyMethod('email');
    setOtpDigits(['', '', '', '', '', '']);
    setBackupInput('');
    setAttemptsLeft(3);
    setResendCooldown(60);
    setVerifyError(null);
    setIsVerifyLocked(false);
    setIsVerifySuccess(false);
    setCurrentView('mfa');

    // Ensure dashboard is hidden while verifying
    const appEl = document.getElementById('app');
    if (appEl) appEl.classList.add('hidden');

    setTimeout(() => {
      digitInputRefs.current[0]?.focus();
    }, 150);
  };

  // 1-Click Quick Demo user login
  const handleQuickDemo = (usernameToFind: string) => {
    const users: UserAccount[] = Storage.getUsers();
    const found = users.find(u => u.username === usernameToFind);
    if (found) {
      setUsername(found.username);
      setPassword(found.password || 'ulis');
      setLoginErrors({});
      initiateSecondaryVerification(found);
    }
  };

  // Submit credentials
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { username?: string; password?: string; general?: string } = {};

    const cleanUsername = username.trim();
    if (!cleanUsername) {
      errors.username = 'Vui lòng nhập tên tài khoản hoặc mã sinh viên';
    }

    if (!password) {
      errors.password = 'Vui lòng nhập mật khẩu';
    } else if (password.length < 3) {
      errors.password = 'Mật khẩu phải có ít nhất 3 ký tự';
    }

    if (Object.keys(errors).length > 0) {
      setLoginErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setLoginErrors({});

    setTimeout(() => {
      setIsSubmitting(false);
      const users: UserAccount[] = Storage.getUsers();
      const found = users.find(u => u.username === cleanUsername && u.password === password);

      if (found) {
        initiateSecondaryVerification(found);
      } else {
        setLoginErrors({
          general: 'Tên đăng nhập hoặc mật khẩu không chính xác. Mật khẩu mẫu là "ulis".'
        });
        setShakeKey(prev => prev + 1);
      }
    }, 300);
  };

  // Registration submit
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!regData.fullName.trim()) errors.fullName = 'Vui lòng nhập họ và tên';
    if (!regData.studentId.trim()) errors.studentId = 'Vui lòng nhập MSSV';
    if (!regData.dob) errors.dob = 'Vui lòng chọn ngày sinh';
    if (!regData.classId.trim()) errors.classId = 'Vui lòng nhập mã chi đoàn / lớp (Ví dụ: 23E12)';
    if (!regData.phone.trim()) errors.phone = 'Vui lòng nhập số điện thoại';
    if (!regData.email.trim()) {
      errors.email = 'Vui lòng nhập email giáo dục @vnu.edu.vn';
    } else if (!regData.email.includes('@vnu.edu.vn') && !regData.email.includes('@ulis.vnu.edu.vn')) {
      errors.email = 'Email phải có định dạng @vnu.edu.vn hoặc @ulis.vnu.edu.vn';
    }
    if (!regData.username.trim()) errors.username = 'Vui lòng chọn tên đăng nhập';
    if (!regData.password) errors.password = 'Vui lòng nhập mật khẩu';
    if (regData.password !== regData.confirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng khớp';
    }

    if (Object.keys(errors).length > 0) {
      setRegErrors(errors);
      return;
    }

    try {
      const newUser = Storage.registerUser({
        fullName: regData.fullName.trim(),
        studentId: regData.studentId.trim(),
        dob: regData.dob,
        classId: regData.classId.trim().toUpperCase(),
        faculty: regData.faculty,
        phone: regData.phone.trim(),
        email: regData.email.trim(),
        username: regData.username.trim(),
        password: regData.password
      });
      setRegErrors({});
      initiateSecondaryVerification(newUser);
    } catch (err: any) {
      setRegErrors({ general: err.message || 'Lỗi khi đăng ký tài khoản' });
    }
  };

  // Digit input handling
  const handleDigitChange = (index: number, value: string) => {
    const cleaned = value.replace(/[^0-9]/g, '');
    const newDigits = [...otpDigits];

    if (cleaned.length > 0) {
      newDigits[index] = cleaned[0];
      setOtpDigits(newDigits);
      setVerifyError(null);

      if (index < 5) {
        digitInputRefs.current[index + 1]?.focus();
      }
    } else {
      newDigits[index] = '';
      setOtpDigits(newDigits);
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        const newDigits = [...otpDigits];
        newDigits[index - 1] = '';
        setOtpDigits(newDigits);
        digitInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      digitInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      digitInputRefs.current[index + 1]?.focus();
    } else if (e.key === 'Enter') {
      handleVerifySubmit();
    }
  };

  const handleDigitPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    const digits = pastedData.replace(/[^0-9]/g, '').slice(0, 6);
    if (digits.length > 0) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = digits[i] || '';
      }
      setOtpDigits(newDigits);
      setVerifyError(null);
      if (digits.length >= 6) {
        digitInputRefs.current[5]?.focus();
      } else {
        digitInputRefs.current[digits.length]?.focus();
      }
    }
  };

  // Verify code submit
  const handleVerifySubmit = () => {
    if (isVerifyLocked || isVerifySuccess) return;

    let enteredCode = '';
    if (verifyMethod === 'email') {
      enteredCode = otpDigits.join('');
      if (enteredCode.length < 6) {
        setVerifyError('Vui lòng nhập đủ 6 chữ số mã xác thực');
        const emptyIdx = otpDigits.findIndex(d => !d);
        if (emptyIdx >= 0) digitInputRefs.current[emptyIdx]?.focus();
        return;
      }
    } else {
      enteredCode = backupInput.trim();
      if (!enteredCode) {
        setVerifyError('Vui lòng nhập mã an toàn dự phòng');
        return;
      }
    }

    const isCorrect =
      verifyMethod === 'email'
        ? enteredCode === verificationCode
        : enteredCode.toUpperCase() === backupCode.toUpperCase();

    if (isCorrect) {
      setIsVerifySuccess(true);
      setVerifyError(null);

      setTimeout(() => {
        if (pendingUser) {
          syncWithApp(pendingUser);
        }
      }, 600);
    } else {
      const remaining = attemptsLeft - 1;
      setAttemptsLeft(remaining);
      setShakeKey(prev => prev + 1);

      if (remaining <= 0) {
        setIsVerifyLocked(true);
        setVerifyError('Bạn đã nhập sai mã xác thực quá 3 lần liên tiếp. Phiên đăng nhập đã bị hủy.');
      } else {
        setVerifyError(`Mã xác thực không chính xác! Bạn còn lại ${remaining} lần thử trước khi phiên bị khóa.`);
        if (verifyMethod === 'email') {
          setOtpDigits(['', '', '', '', '', '']);
          digitInputRefs.current[0]?.focus();
        }
      }
    }
  };

  // Resend fresh code
  const handleResendCode = () => {
    if (resendCooldown > 0 || isVerifyLocked) return;
    const freshCode = String(Math.floor(100000 + Math.random() * 900000));
    setVerificationCode(freshCode);
    setResendCooldown(60);
    setAttemptsLeft(3);
    setVerifyError(null);
    setOtpDigits(['', '', '', '', '', '']);
    setTimeout(() => {
      digitInputRefs.current[0]?.focus();
    }, 100);
  };

  // Quick fill correct code for testing
  const handleQuickFillCorrect = () => {
    if (verifyMethod !== 'email') setVerifyMethod('email');
    const digits = verificationCode.split('');
    setOtpDigits(digits);
    setVerifyError(null);
    setTimeout(() => {
      digitInputRefs.current[5]?.focus();
    }, 50);
  };

  // Quick test wrong code
  const handleQuickTestWrong = () => {
    if (verifyMethod !== 'email') setVerifyMethod('email');
    const wrong = ['0', '0', '0', '0', '0', '0'];
    setOtpDigits(wrong);
    setTimeout(() => {
      handleVerifySubmit();
    }, 50);
  };

  // Copy code helper
  const handleCopyCode = () => {
    navigator.clipboard?.writeText(verificationCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Smooth scroll to an element on homepage
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // If user is already authenticated, the dashboard (#app) is visible.
  // We return null so the dashboard takes the full viewport.
  if (currentUser) {
    return null;
  }

  // =========================================================================
  // VIEW: DEDICATED LOGIN / REGISTER PAGE
  // (Appears separately before entering the main administrative features page)
  // =========================================================================
  if (currentView === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
        {/* Simple Top Navigation Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#003B71] text-white font-black text-sm flex items-center justify-center shadow-xs">
              ULIS
            </div>
            <div>
              <div className="text-sm font-bold text-[#003B71] leading-tight">ULIS Class Monitor Hub</div>
              <div className="text-[11px] text-slate-500">Trường Đại học Ngoại ngữ – ĐHQGHN</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('homepage')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#003B71] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Trang chủ</span>
          </button>
        </header>

        {/* Dedicated Auth Form Container */}
        <main className="flex-1 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8">
          <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            
            {/* Header Branding Banner */}
            <div className="bg-[#003B71] text-white p-6 sm:p-7 text-center relative">
              <div className="inline-flex w-14 h-14 rounded-xl bg-white text-[#003B71] font-black text-2xl items-center justify-center shadow-md mb-2.5 select-none">
                U
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Đăng Nhập Hệ Thống</h1>
              <p className="text-xs text-blue-100 mt-1 max-w-sm mx-auto leading-relaxed">
                Phân quyền tách biệt theo vai trò: Lớp trưởng, Sinh viên và Quản trị viên
              </p>
            </div>

            {/* Quick Demo Accounts Bar */}
            <div className="bg-blue-50/70 border-b border-blue-100 p-3.5">
              <div className="text-[11px] font-bold text-blue-900 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Tài khoản kiểm thử nhanh (1-Click Test):</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('loptruong_23e12')}
                  className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#003B71] hover:bg-blue-900 text-white transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-blue-200 shrink-0" />
                  <span className="truncate">Lớp trưởng (Thu Hà)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('sinhvien_23e12')}
                  className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#0284C7] hover:bg-sky-700 text-white transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-sky-100 shrink-0" />
                  <span className="truncate">Sinh viên (Bảo Ngọc)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('superadmin_ulis')}
                  className="px-3 py-2 text-xs font-semibold rounded-lg bg-white hover:bg-blue-100 text-[#003B71] border border-blue-300 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#003B71] shrink-0" />
                  <span className="truncate">Super Admin ULIS</span>
                </button>
              </div>
              <div className="mt-2 pt-2 border-t border-blue-200/70">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800 mb-1.5">7 đơn vị Quản trị V3.0 (mật khẩu: ulis):</div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { u: 'superadmin_ulis', label: '1. Super Admin' },
                    { u: 'admin_cthssv', label: '2. CTCTHSSV' },
                    { u: 'admin_daotao', label: '3. Đào tạo' },
                    { u: 'admin_taichinh', label: '4. Tài chính' },
                    { u: 'admin_doanhoi', label: '5. Đoàn – Hội' },
                    { u: 'admin_khoa_anh', label: '6. BCN Khoa' },
                    { u: 'admin_cvht_23e12', label: '7. Cố vấn HT' }
                  ].map(item => (
                    <button
                      key={item.u}
                      type="button"
                      onClick={() => handleQuickDemo(item.u)}
                      className="px-2 py-1 text-[10px] font-bold rounded-md bg-white hover:bg-[#003B71] hover:text-white text-slate-700 border border-slate-300 transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Form Body */}
            <div className="p-6 sm:p-7">
              {/* Tab Navigation */}
              <div className="flex border-b border-slate-200 mb-5">
                <button
                  type="button"
                  onClick={() => { setAuthTab('login'); setLoginErrors({}); }}
                  className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                    authTab === 'login'
                      ? 'border-[#003B71] text-[#003B71]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Đăng nhập tài khoản
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthTab('register'); setRegErrors({}); }}
                  className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                    authTab === 'register'
                      ? 'border-[#003B71] text-[#003B71]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Đăng ký Cán bộ Lớp mới
                </button>
              </div>

              {/* Login Form */}
              {authTab === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {loginErrors.general && (
                    <div
                      key={shakeKey}
                      className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2.5 shake-anim"
                    >
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div>{loginErrors.general}</div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="login-username" className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Tên tài khoản hoặc MSSV <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      <input
                        id="login-username"
                        type="text"
                        value={username}
                        onChange={e => {
                          setUsername(e.target.value);
                          if (loginErrors.username) setLoginErrors(prev => ({ ...prev, username: undefined }));
                        }}
                        placeholder="Ví dụ: loptruong_23e12, sinhvien_23e12 hoặc admin_cthssv"
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border rounded-lg focus:outline-none focus:bg-white transition-colors ${
                          loginErrors.username
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-blue-600'
                        }`}
                      />
                    </div>
                    {loginErrors.username && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {loginErrors.username}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="login-password" className="text-xs font-bold text-slate-700 uppercase">
                        Mật khẩu <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setPassword('ulis');
                          setLoginErrors(prev => ({ ...prev, password: undefined }));
                        }}
                        className="text-[11px] text-blue-600 hover:underline cursor-pointer"
                      >
                        Điền mật khẩu mẫu (ulis)
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={e => {
                          setPassword(e.target.value);
                          if (loginErrors.password) setLoginErrors(prev => ({ ...prev, password: undefined }));
                        }}
                        placeholder="••••••••"
                        className={`w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 border rounded-lg focus:outline-none focus:bg-white transition-colors ${
                          loginErrors.password
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-blue-600'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                        title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {loginErrors.password && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {loginErrors.password}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={e => setRememberMe(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                      />
                      <span>Ghi nhớ thiết bị này</span>
                    </label>
                    <span className="text-slate-400 text-[11px]">Hỗ trợ: P.CT&CTHSSV</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-4 bg-[#003B71] hover:bg-blue-800 text-white font-bold text-sm rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Đang xác thực thông tin...</span>
                      </>
                    ) : (
                      <>
                        <span>Đăng nhập vào Hệ thống</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Register Form */}
              {authTab === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  {regErrors.general && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{regErrors.general}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Họ và tên *</label>
                      <input
                        type="text"
                        value={regData.fullName}
                        onChange={e => setRegData({ ...regData, fullName: e.target.value })}
                        placeholder="Nguyễn Văn A"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.fullName && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.fullName}</p>}
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Mã sinh viên (MSSV) *</label>
                      <input
                        type="text"
                        value={regData.studentId}
                        onChange={e => setRegData({ ...regData, studentId: e.target.value })}
                        placeholder="23040xxx"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.studentId && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.studentId}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Ngày sinh *</label>
                      <input
                        type="date"
                        value={regData.dob}
                        onChange={e => setRegData({ ...regData, dob: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.dob && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.dob}</p>}
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Chi đoàn / Lớp *</label>
                      <input
                        type="text"
                        value={regData.classId}
                        onChange={e => setRegData({ ...regData, classId: e.target.value })}
                        placeholder="Ví dụ: 23E12, 23G4"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.classId && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.classId}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Khoa / Bộ môn trực thuộc *</label>
                    <select
                      value={regData.faculty}
                      onChange={e => setRegData({ ...regData, faculty: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                    >
                      <option value="Khoa Ngôn ngữ và Văn hóa Anh">Khoa Ngôn ngữ và Văn hóa Anh</option>
                      <option value="Khoa NN&VH Đức">Khoa Ngôn ngữ & Văn hóa Đức</option>
                      <option value="Khoa NN&VH Nhật Bản">Khoa Ngôn ngữ & Văn hóa Nhật Bản</option>
                      <option value="Khoa NN&VH Hàn Quốc">Khoa Ngôn ngữ & Văn hóa Hàn Quốc</option>
                      <option value="Khoa NN&VH Trung Quốc">Khoa Ngôn ngữ & Văn hóa Trung Quốc</option>
                      <option value="Khoa NN&VH Pháp">Khoa Ngôn ngữ & Văn hóa Pháp</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Số điện thoại *</label>
                      <input
                        type="tel"
                        value={regData.phone}
                        onChange={e => setRegData({ ...regData, phone: e.target.value })}
                        placeholder="0912xxxxxx"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.phone && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.phone}</p>}
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Email (@vnu.edu.vn) *</label>
                      <input
                        type="email"
                        value={regData.email}
                        onChange={e => setRegData({ ...regData, email: e.target.value })}
                        placeholder="mssv@vnu.edu.vn"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.email && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Tên đăng nhập *</label>
                      <input
                        type="text"
                        value={regData.username}
                        onChange={e => setRegData({ ...regData, username: e.target.value })}
                        placeholder="loptruong_..."
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.username && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.username}</p>}
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Mật khẩu *</label>
                      <input
                        type="password"
                        value={regData.password}
                        onChange={e => setRegData({ ...regData, password: e.target.value })}
                        placeholder="••••••"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.password && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.password}</p>}
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Xác nhận MK *</label>
                      <input
                        type="password"
                        value={regData.confirmPassword}
                        onChange={e => setRegData({ ...regData, confirmPassword: e.target.value })}
                        placeholder="••••••"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      {regErrors.confirmPassword && <p className="text-[10px] text-red-600 mt-0.5">{regErrors.confirmPassword}</p>}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-md transition-colors cursor-pointer mt-2"
                  >
                    Hoàn tất Đăng ký & Tiếp tục
                  </button>
                </form>
              )}
            </div>

            {/* Footer Brand info */}
            <div className="p-3.5 bg-slate-50 border-t border-slate-100 text-center text-[11px] text-slate-500 flex items-center justify-center gap-2">
              <School className="w-3.5 h-3.5 text-blue-700" />
              <span>Trường Đại học Ngoại ngữ – Đại học Quốc gia Hà Nội</span>
            </div>
          </div>
        </main>

        <footer className="text-center py-4 text-xs text-slate-400">
          © {new Date().getFullYear()} ULIS Class Monitor Hub · Phòng Chính trị & Công tác HSSV
        </footer>
      </div>
    );
  }

  // =========================================================================
  // VIEW: SECONDARY VERIFICATION STEP
  // (Operates under the hood without 2FA or MFA badges or notifications)
  // =========================================================================
  if (currentView === 'mfa' && pendingUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#003B71] text-white font-black text-sm flex items-center justify-center shadow-xs">
              ULIS
            </div>
            <div>
              <div className="text-sm font-bold text-[#003B71] leading-tight">ULIS Class Monitor Hub</div>
              <div className="text-[11px] text-slate-500">Xác thực tài khoản người dùng</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('login')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#003B71] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại trang Đăng nhập</span>
          </button>
        </header>

        <main className="flex-1 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8">
          <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            
            <div className="bg-[#003B71] text-white p-6 sm:p-7 text-center">
              <div className="inline-flex w-12 h-12 rounded-xl bg-white text-[#003B71] font-black text-xl items-center justify-center shadow-md mb-2">
                <Lock className="w-6 h-6 text-[#003B71]" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">Xác Thực Tài Khoản</h2>
              <p className="text-xs text-blue-100 mt-1 max-w-sm mx-auto">
                Nhập mã bảo mật để hoàn tất quá trình đăng nhập vào hệ thống
              </p>
            </div>

            <div className="p-6 sm:p-7 space-y-4">
              
              {/* User Identity Card */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-[#003B71] text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {pendingUser.fullName?.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5">
                    <span>{pendingUser.fullName}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      {pendingUser.role === 'admin' ? 'Quản trị viên' : `Lớp ${pendingUser.classId}`}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Hòm thư nhận mã: <strong className="text-slate-700 font-mono">{maskEmail(pendingUser.email)}</strong></span>
                  </div>
                </div>
              </div>

              {/* Simulated Inbox Card */}
              <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#003B71] flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span>Hộp thư sinh viên ULIS VNU (@vnu.edu.vn)</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-blue-800 border border-blue-200">
                    Mô phỏng nhận mã
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Mã xác thực vừa được gửi tới hòm thư của bạn:
                </p>
                <div className="bg-white border border-blue-200 rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Mã xác thực:</div>
                    <div className="font-mono text-xl font-black tracking-widest text-[#003B71]">
                      {verificationCode}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleQuickFillCorrect}
                      className="px-2.5 py-1 text-xs font-bold bg-[#003B71] hover:bg-blue-800 text-white rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      title="Tự động điền mã chính xác vào 6 ô"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Điền nhanh mã đúng</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickTestWrong}
                      className="px-2 py-1 text-xs font-semibold bg-white hover:bg-red-50 text-red-700 border border-red-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      title="Thử nhập mã sai để kiểm tra xử lý lỗi"
                    >
                      <Bug className="w-3 h-3" />
                      <span>Thử mã sai</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded border border-slate-200 hover:bg-slate-50 cursor-pointer"
                      title="Sao chép mã"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Method Tabs */}
              <div className="flex border-b border-slate-200 text-xs font-bold pt-1">
                <button
                  type="button"
                  onClick={() => { setVerifyMethod('email'); setVerifyError(null); }}
                  className={`flex-1 pb-2.5 border-b-2 transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    verifyMethod === 'email'
                      ? 'border-[#003B71] text-[#003B71]'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Mã qua Email (@vnu.edu.vn)</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setVerifyMethod('backup'); setVerifyError(null); }}
                  className={`flex-1 pb-2.5 border-b-2 transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    verifyMethod === 'backup'
                      ? 'border-[#003B71] text-[#003B71]'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Mã dự phòng (Backup Code)</span>
                </button>
              </div>

              {/* Method 1: Email 6 Digits */}
              {verifyMethod === 'email' && (
                <div className="space-y-3 pt-1">
                  <label className="block text-xs font-bold text-slate-700 text-center">
                    Nhập 6 chữ số mã xác thực:
                  </label>

                  <div
                    key={shakeKey}
                    className={`flex items-center justify-center gap-2 sm:gap-2.5 ${verifyError && !isVerifyLocked ? 'shake-anim' : ''}`}
                  >
                    {otpDigits.map((digit, idx) => (
                      <React.Fragment key={idx}>
                        <input
                          ref={el => { digitInputRefs.current[idx] = el; }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          disabled={isVerifyLocked || isVerifySuccess}
                          value={digit}
                          onChange={e => handleDigitChange(idx, e.target.value)}
                          onKeyDown={e => handleDigitKeyDown(idx, e)}
                          onPaste={handleDigitPaste}
                          className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border-2 outline-none transition-all ${
                            isVerifySuccess
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                              : verifyError
                              ? 'border-red-400 bg-red-50 text-red-900 focus:border-red-500'
                              : 'border-slate-300 focus:border-[#003B71] focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white text-slate-900'
                          }`}
                        />
                        {idx === 2 && <span className="text-slate-300 font-bold text-lg select-none">-</span>}
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="text-center text-xs text-slate-500 pt-1">
                    Chưa nhận được mã?{' '}
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={resendCooldown > 0 || isVerifyLocked || isVerifySuccess}
                      className={`font-bold transition-colors ${
                        resendCooldown > 0 || isVerifyLocked || isVerifySuccess
                          ? 'text-slate-400 opacity-60 cursor-not-allowed'
                          : 'text-blue-600 hover:underline cursor-pointer'
                      }`}
                    >
                      <RefreshCw className="w-3 h-3 inline mr-1" />
                      Gửi lại mã {resendCooldown > 0 ? `(${resendCooldown}s)` : ''}
                    </button>
                  </div>
                </div>
              )}

              {/* Method 2: Backup Code */}
              {verifyMethod === 'backup' && (
                <div className="space-y-3 pt-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Nhập mã an toàn dự phòng:
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      value={backupInput}
                      onChange={e => {
                        setBackupInput(e.target.value);
                        setVerifyError(null);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleVerifySubmit();
                      }}
                      placeholder={`Ví dụ: ${backupCode}`}
                      className="w-full pl-9 pr-3 py-2.5 text-sm font-mono uppercase bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center justify-between">
                    <span>Mã mẫu: <strong className="font-mono text-slate-700">{backupCode}</strong></span>
                    <button
                      type="button"
                      onClick={() => {
                        setBackupInput(backupCode);
                        setVerifyError(null);
                      }}
                      className="text-blue-600 hover:underline font-bold text-[11px] cursor-pointer"
                    >
                      Điền mã này
                    </button>
                  </div>
                </div>
              )}

              {/* Error message */}
              {verifyError && !isVerifyLocked && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>{verifyError}</div>
                </div>
              )}

              {/* Lockout */}
              {isVerifyLocked && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-center space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto text-lg">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-red-900 text-sm">Phiên xác thực đã bị khóa</div>
                  <p className="text-xs text-red-700 leading-relaxed">
                    Bạn đã nhập sai mã xác thực quá 3 lần liên tiếp. Nhằm bảo vệ an toàn cho dữ liệu sinh viên ULIS, vui lòng đăng nhập lại.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentView('login');
                      setIsVerifyLocked(false);
                      setVerifyError(null);
                    }}
                    className="mt-2 px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shadow-xs inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Quay lại trang Đăng nhập</span>
                  </button>
                </div>
              )}

              {/* Submit Buttons */}
              {!isVerifyLocked && (
                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={handleVerifySubmit}
                    disabled={isVerifySuccess}
                    className={`w-full py-2.5 px-4 font-bold text-sm rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      isVerifySuccess
                        ? 'bg-emerald-600 text-white cursor-wait'
                        : 'bg-[#003B71] hover:bg-blue-800 text-white'
                    }`}
                  >
                    {isVerifySuccess ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-white" />
                        <span>Xác thực thành công! Đang vào hệ thống...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Xác nhận & Vào hệ thống</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentView('login');
                      setVerifyError(null);
                    }}
                    className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Quay lại trang Đăng nhập</span>
                  </button>
                </div>
              )}

            </div>

            <div className="p-3.5 bg-slate-50 border-t border-slate-100 text-center text-[11px] text-slate-500 flex items-center justify-center gap-2">
              <School className="w-3.5 h-3.5 text-blue-700" />
              <span>Hệ thống Bảo mật Thông tin Sinh viên ULIS – ĐHQGHN</span>
            </div>

          </div>
        </main>

        <footer className="text-center py-4 text-xs text-slate-400">
          © {new Date().getFullYear()} ULIS Class Monitor Hub · Trường Đại học Ngoại ngữ – ĐHQGHN
        </footer>
      </div>
    );
  }

  // =========================================================================
  // VIEW: HOMEPAGE (Trang chủ chính thức của website trước khi đăng nhập)
  // =========================================================================
  return (
    <div className="min-h-screen bg-white text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
      
      {/* Top University Brand Bar */}
      <div className="bg-[#00284D] text-white text-[11px] py-1.5 px-4 border-b border-blue-950">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span>ĐẠI HỌC QUỐC GIA HÀ NỘI</span>
            <span className="text-blue-400">•</span>
            <span>TRƯỜNG ĐẠI HỌC NGOẠI NGỮ (ULIS)</span>
          </div>
          <div className="flex items-center gap-4 text-blue-200 text-[11px]">
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-blue-300" /> Hotline CTSV: 0243.754.7269
            </span>
            <span className="hidden sm:flex items-center gap-1">
              <Building className="w-3 h-3 text-blue-300" /> P106-A1 Phạm Văn Đồng, Cầu Giấy
            </span>
          </div>
        </div>
      </div>

      {/* Main Header / Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#003B71] text-white flex items-center justify-center font-black text-lg shadow-sm border border-blue-900 shrink-0">
              U
            </div>
            <div>
              <div className="font-extrabold text-[#003B71] text-base sm:text-lg leading-tight tracking-tight flex items-center gap-2">
                ULIS Class Monitor Hub
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                  Cán Bộ Lớp
                </span>
              </div>
              <div className="text-xs text-slate-500 font-medium">
                Nền tảng số tự động hóa hành chính Ban cán sự Lớp sinh viên
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#003B71] transition-colors cursor-pointer"
            >
              Tính năng nghiệp vụ
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workflow')}
              className="hover:text-[#003B71] transition-colors cursor-pointer"
            >
              Quy trình công tác
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faculties')}
              className="hover:text-[#003B71] transition-colors cursor-pointer"
            >
              Khoa & Bộ môn
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('support')}
              className="hover:text-[#003B71] transition-colors cursor-pointer"
            >
              Hỗ trợ CTSV
            </button>
          </nav>

          {/* Call-to-Action Button */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-[#003B71] hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer hover:shadow-lg active:scale-98"
            >
              <User className="w-4 h-4" />
              <span>Đăng nhập Cán bộ Lớp</span>
              <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
            </button>
          </div>

        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-slate-50 border-b border-slate-200 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100 text-[#003B71] text-xs font-bold mb-6 border border-blue-200">
              <School className="w-3.5 h-3.5 text-[#003B71]" />
              <span>Cổng Nghiệp Vụ Số Ban Cán Sự Lớp · Trường Đại học Ngoại ngữ – ĐHQGHN</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-[#003B71] tracking-tight leading-tight sm:leading-tight mb-6">
              Nền Tảng Số Hóa & Tự Động Hóa Nghiệp Vụ Cán Bộ Lớp ULIS
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8">
              Giải pháp toàn diện giúp Lớp trưởng và Ban cán sự quản lý danh sách sinh viên chuẩn mẫu, theo dõi chuyên cần cảnh báo vắng thi 20%, số hóa chấm Điểm Rèn Luyện và tự động tạo biểu mẫu hành chính tích hợp ký số.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-12">
              <button
                type="button"
                onClick={() => setCurrentView('login')}
                className="px-6 py-3.5 rounded-xl bg-[#003B71] hover:bg-blue-800 text-white font-bold text-sm sm:text-base shadow-lg transition-all flex items-center gap-2.5 cursor-pointer hover:shadow-xl active:scale-98"
              >
                <span>Bắt đầu Đăng nhập Hệ thống</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-sm sm:text-base border border-slate-300 shadow-xs transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Khám phá Tính năng nghiệp vụ</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-left">
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
                <div className="text-2xl font-black text-[#003B71]">100%</div>
                <div className="text-xs font-semibold text-slate-700 mt-0.5">Biểu mẫu chuẩn CTSV</div>
                <div className="text-[11px] text-slate-400">Đúng quy định P.CT&CTHSSV</div>
              </div>
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
                <div className="text-2xl font-black text-blue-600">6+ Khoa</div>
                <div className="text-xs font-semibold text-slate-700 mt-0.5">Đồng bộ toàn trường</div>
                <div className="text-[11px] text-slate-400">Khóa QH2020 - QH2024</div>
              </div>
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
                <div className="text-2xl font-black text-emerald-600">Xuất Excel</div>
                <div className="text-xs font-semibold text-slate-700 mt-0.5">Hộp kiểm động & Kẻ bảng</div>
                <div className="text-[11px] text-slate-400">Font Times New Roman chuẩn</div>
              </div>
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
                <div className="text-2xl font-black text-indigo-600">Ký số điện tử</div>
                <div className="text-xs font-semibold text-slate-700 mt-0.5">Tích hợp chữ ký tay</div>
                <div className="text-[11px] text-slate-400">Bảo mật tài khoản sinh viên</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature Pillars Section */}
      <section id="features" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-blue-700">Bộ Công Cụ Chuyên Nghiệp</span>
            <h2 className="text-2xl sm:text-4xl font-black text-[#003B71] mt-2 mb-4">
              5 Trụ Cột Nghiệp Vụ Cán Bộ Lớp
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Mọi công việc hành chính của Ban cán sự lớp được tự động hóa từ khâu nạp danh sách, điểm danh, chấm rèn luyện đến xuất văn bản chính thức.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#003B71] flex items-center justify-center mb-4">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Quản lý Danh sách Sinh viên
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Hỗ trợ Import file Excel và liên kết Google Sheet. Tự động chuẩn hóa Họ tên, Ngày sinh, Nơi sinh theo đúng mẫu quy định. Cung cấp file template mẫu chuẩn xác từng cột để lớp trưởng tải về sử dụng ngay.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-[#003B71] flex items-center gap-1">
                <span>Xuất file Excel kèm Hộp kiểm tương tác</span>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                  <CalendarCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Theo dõi Chuyên cần & Vắng thi 20%
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Điểm danh thông minh theo 15 tuần học. Tự động tính số buổi có phép/không phép và cảnh báo tức thời các trường hợp sinh viên chạm ngưỡng cấm thi 20% theo quy chế đào tạo ĐHQGHN.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <span>Cảnh báo sớm sinh viên có nguy cơ</span>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-4">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Chấm Điểm Rèn Luyện (ĐRL)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Bảng điểm rèn luyện số hóa bám sát 5 tiêu chí trong Quy chế Công tác Sinh viên ULIS. Tự động cộng/trừ điểm theo khung quy định, tổng hợp xếp loại Xuất sắc, Tốt, Khá và xuất biên bản họp lớp.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-indigo-700 flex items-center gap-1">
                <span>Tự động xếp loại & sinh bảng tổng hợp</span>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-900 border border-blue-100 flex items-center justify-center mb-4">
                  <FileSignature className="w-6 h-6 text-[#003B71]" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Sinh Biểu Mẫu Hành Chính Tự Động
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Tự động điền dữ liệu vào các văn bản hành chính thường trực: Biên bản Đại hội Chi đoàn, Đơn đề nghị hỗ trợ học tập, Giấy xác nhận tư cách sinh viên.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-[#003B71] flex items-center gap-1">
                <span>In ấn & Xuất định dạng chuẩn văn thư</span>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
                  <PenTool className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Chữ Ký Số & Ký Tay Điện Tử
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Hỗ trợ bảng vẽ chữ ký tay trực tiếp trên điện thoại/máy tính hoặc tải lên ảnh chữ ký trong suốt. Đóng dấu chữ ký của Lớp trưởng và Bí thư chi đoàn vào văn bản trước khi nộp lên Khoa và Phòng CTSV.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-purple-700 flex items-center gap-1">
                <span>Lưu trữ chữ ký an toàn & đóng dấu tự động</span>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </div>

            {/* Feature 6: Danh bạ & Hỗ trợ */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Danh Bạ Cố Vấn & Giảng Viên
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Tra cứu thông tin liên lạc của Ban chủ nhiệm Khoa, Cố vấn học tập, Giảng viên bộ môn và các Phòng chức năng (Đào tạo, CT&CTHSSV, Kế hoạch Tài chính) chỉ trong vài giây.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-rose-700 flex items-center gap-1">
                <span>Kết nối trực tiếp giảng viên & cán sự lớp</span>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-16 sm:py-20 bg-slate-50 border-t border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#003B71]">Quy Trình Chuẩn Hóa</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 mb-3">
              4 Bước Vận Hành Nghiệp Vụ Cán Bộ Lớp
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Quy trình thao tác nhanh gọn giúp tiết kiệm 90% thời gian xử lý thủ tục giấy tờ mỗi kỳ học.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-white p-5 rounded-xl border border-slate-200 relative shadow-2xs">
              <div className="w-8 h-8 rounded-full bg-[#003B71] text-white font-black text-sm flex items-center justify-center mb-3">
                1
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">Đăng nhập Cán bộ Lớp</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Đăng nhập bằng tài khoản được cấp hoặc đăng ký mới với email giáo dục @vnu.edu.vn và xác thực an toàn.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 relative shadow-2xs">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center mb-3">
                2
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">Nạp Danh Sách Sinh Viên</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tải file template chuẩn Excel/Google Sheet, điền danh sách sinh viên hoặc dán link Google Sheet để đồng bộ.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 relative shadow-2xs">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-black text-sm flex items-center justify-center mb-3">
                3
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">Điểm Danh & Chấm ĐRL</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Cập nhật chuyên cần hàng tuần, theo dõi cảnh báo học vụ và thực hiện đánh giá xếp loại rèn luyện định kỳ.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 relative shadow-2xs">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center mb-3">
                4
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">Xuất Hồ Sơ & Ký Số</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tự động kết xuất báo cáo, xuất file Excel có hộp kiểm, đính kèm chữ ký điện tử và gửi nộp Phòng CT&CTHSSV.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Faculties Grid */}
      <section id="faculties" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#003B71]">Đơn Vị Đào Tạo</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 mb-2">
              Các Khoa & Bộ Môn Áp Dụng
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Hệ thống áp dụng cho tất cả các chi đoàn và lớp sinh viên trực thuộc Trường Đại học Ngoại ngữ – ĐHQGHN.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 text-center">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-colors">
              <GraduationCap className="w-6 h-6 text-[#003B71] mx-auto mb-2" />
              <div className="text-xs font-bold text-slate-800">Khoa Sư phạm Tiếng Anh</div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-colors">
              <GraduationCap className="w-6 h-6 text-[#003B71] mx-auto mb-2" />
              <div className="text-xs font-bold text-slate-800">Khoa NN&VH Pháp</div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-colors">
              <GraduationCap className="w-6 h-6 text-[#003B71] mx-auto mb-2" />
              <div className="text-xs font-bold text-slate-800">Khoa NN&VH Trung Quốc</div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-colors">
              <GraduationCap className="w-6 h-6 text-[#003B71] mx-auto mb-2" />
              <div className="text-xs font-bold text-slate-800">Khoa NN&VH Nhật Bản</div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-colors">
              <GraduationCap className="w-6 h-6 text-[#003B71] mx-auto mb-2" />
              <div className="text-xs font-bold text-slate-800">Khoa NN&VH Hàn Quốc</div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-colors">
              <GraduationCap className="w-6 h-6 text-[#003B71] mx-auto mb-2" />
              <div className="text-xs font-bold text-slate-800">Khoa NN&VH Đức</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTSV Support & Helpdesk Section */}
      <section id="support" className="py-14 bg-blue-50/60 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-blue-200 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-[#003B71] text-xs font-bold">
                <Building className="w-3.5 h-3.5" />
                <span>Phòng Chính trị & Công tác Học sinh Sinh viên (P.CT&CTHSSV)</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#003B71]">
                Cần Hỗ Trợ Nghiệp Vụ Cán Bộ Lớp?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Ban cán sự các lớp nếu gặp vướng mắc về danh sách sinh viên, mẫu biểu hành chính hoặc kích hoạt tài khoản có thể liên hệ trực tiếp bộ phận thường trực của Nhà trường:
              </p>
              <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-blue-600" />
                  <span>Phòng 106 nhà A1 – ĐH Ngoại ngữ</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-600" />
                  <span>0243.754.7269</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-600" />
                  <span>cthssv@ulis.vnu.edu.vn</span>
                </span>
              </div>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentView('login')}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#003B71] hover:bg-blue-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span>Đăng nhập Cán bộ Lớp</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Official Footer */}
      <footer className="bg-[#002244] text-white py-10 px-4 sm:px-6 lg:px-8 border-t border-blue-950">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white text-[#003B71] font-black flex items-center justify-center">
              U
            </div>
            <div>
              <div className="font-bold text-white text-sm">TRƯỜNG ĐẠI HỌC NGOẠI NGỮ – ĐẠI HỌC QUỐC GIA HÀ NỘI</div>
              <div className="text-blue-300">Địa chỉ: Số 2 Phạm Văn Đồng, Quận Cầu Giấy, Thành phố Hà Nội</div>
            </div>
          </div>

          <div className="text-center sm:text-right">
            <div>ULIS Class Monitor Hub · Hệ thống Nghiệp vụ Số Cán bộ Lớp</div>
            <div className="text-blue-400 mt-0.5">© {new Date().getFullYear()} Bản quyền thuộc về Trường ĐH Ngoại ngữ – ĐHQGHN</div>
          </div>
        </div>
      </footer>

    </div>
  );
}
