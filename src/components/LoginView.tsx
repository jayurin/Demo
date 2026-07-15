import React, { useState } from 'react';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

interface LoginViewProps {
  onLogin: (user: any) => void;
  onBack?: () => void;
  systemName: string;
  systemLogo: string;
  loginFeatureImage?: string;
  loginFeatureText?: string;
}

export default function LoginView({ 
  onLogin, 
  onBack,
  systemName,
  systemLogo,
  loginFeatureImage,
  loginFeatureText 
}: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const defaultFeatureImage = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop';
  const displayImage = loginFeatureImage || defaultFeatureImage;
  const displayText = loginFeatureText || 'ระบบศูนย์ยืมคืน<br/>อุปกรณ์<b>ทางการแพทย์</b>';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    try {
      const resp = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'การเข้าสู่ระบบล้มเหลว');
      }
      onLogin(data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center font-sans text-gray-800 overflow-hidden">
      
      {/* Blurred background matching the image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center blur-[100px] opacity-60 transform scale-110" 
        style={{ backgroundImage: `url(${displayImage})` }}
      ></div>
      <div className="absolute inset-0 bg-[#F4F4F6]/80 z-0"></div>

      {/* LOGIN CARD */}
      <div className="relative z-10 w-[90%] max-w-[1000px] h-[600px] bg-white rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.1)] flex overflow-hidden">
        
        {/* Left Side: Form */}
        <div className="relative w-full md:w-1/2 h-full px-10 sm:px-16 flex flex-col justify-center">
          
          {onBack && (
            <button 
              onClick={onBack}
              type="button"
              className="absolute top-8 left-8 sm:left-10 p-2 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors flex items-center justify-center group"
              title="ย้อนกลับไปหน้าแรก"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            </button>
          )}

          <div className="text-center mb-10">
            <h2 className="text-[2rem] font-bold mb-2 text-[#1C1C1E]">เข้าสู่ระบบ</h2>
            <p className="text-base font-bold text-[#4C4C50]">กรุณากรอกข้อมูลเพื่อเข้าสู่ระบบ</p>
          </div>

          {import.meta.env.VITE_APP_ENV === 'demo' && (
            <div className="mb-6 p-4 bg-[#F0F9FF] border border-[#BAE6FD] rounded-xl text-center">
              <p className="text-sm font-bold text-[#0369A1] mb-2">🔥 โหมดจำลองสำหรับทดลองเล่น</p>
              <button
                type="button"
                onClick={() => {
                  setUsername('admin');
                  setPassword('admin123'); // คุณสามารถเปลี่ยนรหัสตรงนี้ให้ตรงกับ db ได้
                }}
                className="w-full py-2.5 bg-[#0284C7] text-white font-bold rounded-lg hover:bg-[#0369A1] transition-colors shadow-sm"
              >
                กรอกรหัสผ่านผู้ดูแลระบบอัตโนมัติ
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-extrabold text-[#4C4C50] mb-2 tracking-wide">อีเมล หรือ ชื่อผู้ใช้งาน</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-4 bg-[#F2F2F7] border-none rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C1C1E] transition-all font-bold placeholder:text-gray-500"
                placeholder="กรอกชื่อผู้ใช้งาน หรือ อีเมล"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-extrabold text-[#4C4C50] mb-2 tracking-wide">รหัสผ่าน</label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-5 py-4 bg-[#F2F2F7] border-none ${errorMsg ? 'ring-2 ring-[#FF3B30]' : ''} rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1C1C1E] transition-all font-bold placeholder:text-gray-500 pr-12`}
                  placeholder="••••••••"
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#8E8E93] hover:text-[#1C1C1E] transition-colors"
                >
                  {showPassword ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                </button>
              </div>
              {errorMsg && (
                <p className="text-[#FF3B30] text-xs font-semibold mt-2">{errorMsg}</p>
              )}
            </div>

            <div className="flex items-center pt-1 pb-4">
              <input 
                type="checkbox" 
                id="remember" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-5 h-5 rounded border-gray-400 text-[#1C1C1E] focus:ring-[#1C1C1E]"
              />
              <label htmlFor="remember" className="ml-2.5 block text-base font-bold text-[#1C1C1E]">
                จดจำการเข้าระบบ
              </label>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-4 rounded-xl font-bold text-white transition-all transform hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(28,28,30,0.3)] disabled:opacity-70 disabled:hover:translate-y-0 bg-[#1C1C1E]"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                </div>
              ) : (
                'เข้าสู่ระบบ'
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm font-bold text-[#4C4C50]">
              ยังไม่มีบัญชี? <button className="text-[#1C1C1E] font-extrabold hover:underline">ติดต่อผู้ดูแลระบบ</button>
            </p>
          </div>

        </div>

        {/* Right Side: Feature Image */}
        <div className="hidden md:block w-1/2 h-full p-4">
          <div className="w-full h-full rounded-[1.5rem] overflow-hidden relative">
            <img 
              src={displayImage} 
              alt="Feature" 
              className="w-full h-full object-cover" 
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
            
            <div className="absolute bottom-12 left-10 pr-10">
              <h3 
                className="text-[2.5rem] text-white font-light leading-[1.1] tracking-tight" 
                dangerouslySetInnerHTML={{ __html: displayText }}
              />
            </div>

            {/* Top Right Logo badge */}
            <div className="absolute top-6 right-6 w-12 h-12 bg-black/80 backdrop-blur-md rounded-full flex items-center justify-center text-white shadow-lg overflow-hidden border border-white/20">
               {systemLogo.startsWith('http') || systemLogo.startsWith('data:') ? (
                 <img src={systemLogo} alt="Logo" className="w-full h-full object-cover" />
               ) : (
                 <span className="font-bold text-lg">{systemLogo.substring(0,2)}</span>
               )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
