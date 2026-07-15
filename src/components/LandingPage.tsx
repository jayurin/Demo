import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Announcement, Equipment, BorrowTransaction, User } from '../types';
import { ChevronRight, Activity, Clock, CheckCircle, Phone, ArrowRight, HeartPulse, Stethoscope, Microchip, ShieldCheck, User as UserIcon, LogOut, X, ClipboardList, Package, FileText, BadgeCheck, CreditCard, Undo2, Sparkles } from 'lucide-react';
import AnnouncementsView from './AnnouncementsView';

interface LandingPageProps {
  announcements: Announcement[];
  equipment: Equipment[];
  transactions: BorrowTransaction[];
  currentUser: User;
  onShowSteps: () => void;
  onLoginClick?: () => void;
  onDashboardClick?: () => void;
  systemName?: string;
  systemSubName?: string;
  systemLogo?: string;
  children?: React.ReactNode;
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } }
};

export default function LandingPage({
  announcements,
  equipment,
  transactions,
  currentUser,
  onShowSteps,
  onLoginClick,
  onDashboardClick,
  systemName = 'ศูนย์ยืม-คืน',
  systemSubName = 'รพ.ด่านซ้าย จ.เลย',
  systemLogo = '🏥',
  children
}: LandingPageProps) {
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showStepsModal, setShowStepsModal] = useState(false);
  const [hoveredCreator, setHoveredCreator] = useState<number | null>(null);

  const borrowingSteps = [
    {
      icon: ClipboardList,
      step: '01',
      title: 'ลงทะเบียนผู้ยืม',
      desc: 'กรอกข้อมูลผู้ยืมและข้อมูลผู้ป่วยที่ต้องการใช้อุปกรณ์',
      color: 'from-sky-500 to-blue-600',
      bg: 'bg-sky-50',
      border: 'border-sky-200',
    },
    {
      icon: Package,
      step: '02',
      title: 'เลือกอุปกรณ์',
      desc: 'เลือกอุปกรณ์ทางการแพทย์ที่ต้องการยืมจากรายการที่มีในระบบ',
      color: 'from-violet-500 to-purple-600',
      bg: 'bg-violet-50',
      border: 'border-violet-200',
    },
    {
      icon: FileText,
      step: '03',
      title: 'ทำสัญญายืม',
      desc: 'ลงนามในสัญญาการยืมและรับเอกสารสัญญาจากเจ้าหน้าที่',
      color: 'from-amber-500 to-orange-500',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
    },
    {
      icon: CreditCard,
      step: '04',
      title: 'ชำระเงินมัดจำ',
      desc: 'ชำระเงินมัดจำตามที่กำหนด เพื่อยืนยันการรับอุปกรณ์',
      color: 'from-emerald-500 to-teal-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
    },
    {
      icon: BadgeCheck,
      step: '05',
      title: 'รับอุปกรณ์',
      desc: 'รับอุปกรณ์ที่ผ่านการตรวจสอบแล้วจากเจ้าหน้าที่ศูนย์ยืม',
      color: 'from-rose-500 to-pink-600',
      bg: 'bg-rose-50',
      border: 'border-rose-200',
    },
    {
      icon: Undo2,
      step: '06',
      title: 'คืนอุปกรณ์',
      desc: 'นำอุปกรณ์คืนตามวันที่กำหนด และรับเงินมัดจำคืน',
      color: 'from-slate-500 to-gray-600',
      bg: 'bg-slate-50',
      border: 'border-slate-200',
    },
  ];

  const activeAnnouncements = announcements?.filter(a => a.isActive) || [];

  const displayItems = activeAnnouncements.length > 0 ? activeAnnouncements : [
    {
      id: 'default',
      title: 'ส่งต่อความช่วยเหลือ <br/> <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#FFF3CD]">สร้างโอกาสที่ไม่สิ้นสุด</span>',
      subtitle: 'สนับสนุนการเข้าถึงอุปกรณ์ทางการแพทย์เพื่อคุณภาพชีวิตที่ดีขึ้น ด้วยระบบจัดการที่ทันสมัยและบริการที่ใส่ใจ',
      imageUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=1600&h=900',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as unknown as Announcement
  ];

  useEffect(() => {
    if (displayItems.length <= 1) return;
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % displayItems.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [displayItems.length]);

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % displayItems.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + displayItems.length) % displayItems.length);
  };
  
  const currentItem = displayItems[currentIndex];

  return (
    <div className="bg-[#FAF7F2] min-h-screen font-sans w-full overflow-hidden">
      
      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 px-6 py-4 flex justify-between items-center text-white bg-[#0F2444]/60 backdrop-blur-md border-b border-white/10 shadow-sm">
        <div className="flex items-center gap-4 relative z-20">
          <div className="w-12 h-12 lg:w-14 lg:h-14 bg-[#1A365D] border border-[#D4AF37]/50 rounded-full flex items-center justify-center shadow-lg text-2xl lg:text-3xl overflow-hidden">
             {systemLogo && systemLogo.length > 0 && !systemLogo.startsWith('http') && !systemLogo.startsWith('data:') ? (
                <span>{systemLogo}</span>
             ) : (
                (systemLogo && (systemLogo.startsWith('http') || systemLogo.startsWith('data:'))) ? (
                  <img src={systemLogo} alt="Logo" className="w-full h-full object-cover" />
                ) : <ShieldCheck className="w-6 h-6 lg:w-7 lg:h-7 text-[#D4AF37]" />
             )}
          </div>
          <div className="text-left">
            <div className="font-bold text-lg lg:text-xl tracking-wide text-[#E8DCC8]">{systemName}</div>
            <div className="text-xs lg:text-sm text-white/70 mt-0.5">{systemSubName}</div>
          </div>
        </div>
        <div className="hidden lg:flex items-center gap-8 font-medium text-base relative z-20">
          <a href="#" className="text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1">เกี่ยวกับเรา</a>
          <a href="#" className="text-white/80 hover:text-[#D4AF37] transition-colors pb-1 border-b-2 border-transparent hover:border-[#D4AF37]/50">ภารกิจ</a>
          <a href="#" className="text-white/80 hover:text-[#D4AF37] transition-colors pb-1 border-b-2 border-transparent hover:border-[#D4AF37]/50">ทีมงาน</a>
          <a href="#" className="text-white/80 hover:text-[#D4AF37] transition-colors pb-1 border-b-2 border-transparent hover:border-[#D4AF37]/50">ข่าวสาร</a>
          <a href="#" className="text-white/80 hover:text-[#D4AF37] transition-colors pb-1 border-b-2 border-transparent hover:border-[#D4AF37]/50">บริการ</a>
          <a href="#" className="text-white/80 hover:text-[#D4AF37] transition-colors pb-1 border-b-2 border-transparent hover:border-[#D4AF37]/50">ติดต่อ</a>
          
          {currentUser?.id ? (
            <div className="flex items-center gap-2 ml-4">
              <button 
                onClick={() => {
                  if (onDashboardClick) {
                    onDashboardClick();
                  } else {
                    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
                  }
                }}
                className="px-5 py-2 bg-[#1A365D]/80 border border-[#D4AF37]/30 rounded-full hover:bg-[#D4AF37] hover:text-[#0A192F] transition-all flex items-center gap-2 text-sm shadow-lg backdrop-blur-sm"
              >
                <UserIcon className="w-4 h-4" /> ไปที่แดชบอร์ด
              </button>
              <button 
                onClick={() => {
                  localStorage.removeItem('currentUser');
                  window.location.reload();
                }}
                className="p-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-full hover:bg-red-500 hover:text-white transition-all shadow-lg backdrop-blur-sm"
                title="ออกจากระบบ"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => onLoginClick ? onLoginClick() : window.location.reload()}
              className="ml-4 px-6 py-2 bg-[#D4AF37] text-[#0A192F] font-bold rounded-full hover:bg-[#FBBF24] transition-all text-sm shadow-[0_0_15px_rgba(212,175,55,0.3)]"
            >
              เข้าสู่ระบบ
            </button>
          )}
        </div>
      </nav>

      {/* 1. Hero Section (Rotary Announcement Carousel) */}
      <section className="relative w-full h-[600px] lg:h-[750px] overflow-hidden bg-[#0F2444] rounded-b-[2rem] shadow-2xl flex">
        
        {/* Right Side / Background: Rotating Images */}
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden flex items-center">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={currentIndex}
              custom={direction}
              initial={{ rotate: direction > 0 ? 60 : -60, opacity: 0, scale: 1.1 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: direction > 0 ? -60 : 60, opacity: 0, scale: 1.1 }}
              transition={{ duration: 1.2, ease: [0.6, 0.05, -0.01, 0.9] }}
              className="absolute inset-0 w-[150vw] h-[150vw] md:w-[120vw] md:h-[120vw] lg:w-[100vw] lg:h-[100vw] left-0 top-1/2 -translate-y-1/2 origin-left"
              style={{ backgroundColor: currentItem.bgColor || 'transparent' }}
            >
              {(currentItem.imageUrl || !currentItem.bgColor) && (
                <img 
                  src={currentItem.imageUrl || 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=1600&h=900'} 
                  alt={currentItem.title || "Announcement"}
                  className="w-full h-full object-cover object-[70%_50%]"
                />
              )}
            </motion.div>
          </AnimatePresence>
          {/* Subtle gradient overlay to blend with left circle */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F2444] via-[#0F2444]/40 to-transparent z-10 pointer-events-none"></div>
        </div>

        {/* Left Circle Shape */}
        <div className="absolute left-[-60vw] md:left-[-40vw] lg:left-[-30vw] top-1/2 -translate-y-1/2 w-[140vw] md:w-[90vw] lg:w-[80vw] h-[140vw] md:h-[90vw] lg:h-[80vw] bg-gradient-to-br from-[#0F2444] to-[#1A365D] rounded-full z-10 shadow-[30px_0_60px_rgba(10,25,47,0.8)] border-r border-white/5 pointer-events-none"></div>

        {/* Content Container (Left Side) */}
        <div className="relative z-20 h-full flex flex-col justify-center px-6 lg:px-16 xl:px-24 w-full md:w-[60%] lg:w-[50%] pt-20">
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentIndex}
              initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -30, filter: 'blur(10px)' }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <h1 
                className={`${currentItem.titleSize === 'xlarge' ? '!text-4xl md:!text-5xl lg:!text-6xl' : currentItem.titleSize === 'large' ? '!text-3xl md:!text-4xl lg:!text-5xl' : '!text-2xl md:!text-3xl lg:!text-4xl'} font-black tracking-tight mb-4 !leading-[1.15] drop-shadow-lg`}
                style={{ color: currentItem.titleColor || '#D4AF37' }}
                dangerouslySetInnerHTML={{ __html: currentItem.title?.replace(/\n/g, '<br/>') || 'ส่งต่อความช่วยเหลือ <br/> <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#FFF3CD]">สร้างโอกาสที่ไม่สิ้นสุด</span>' }}
              />
              {currentItem.subtitle ? (
                 <p 
                   className={`${currentItem.subtitleSize === 'xlarge' ? '!text-lg md:!text-xl lg:!text-2xl' : currentItem.subtitleSize === 'large' ? '!text-base md:!text-lg lg:!text-xl' : '!text-sm md:!text-base lg:!text-lg'} font-medium max-w-lg mb-10 !leading-relaxed opacity-90`}
                   style={{ color: currentItem.subtitleColor || '#E8DCC8' }}
                 >
                   {currentItem.subtitle}
                 </p>
              ) : (
                 <p 
                   className={`${currentItem.subtitleSize === 'xlarge' ? '!text-lg md:!text-xl lg:!text-2xl' : currentItem.subtitleSize === 'large' ? '!text-base md:!text-lg lg:!text-xl' : '!text-sm md:!text-base lg:!text-lg'} font-medium max-w-lg mb-10 !leading-relaxed opacity-90`}
                   style={{ color: currentItem.subtitleColor || '#E8DCC8' }}
                 >
                   มูลนิธิโรงพยาบาลสมเด็จพระยุพราช สนับสนุนการเข้าถึงอุปกรณ์ทางการแพทย์เพื่อคุณภาพชีวิตที่ดีขึ้น ด้วยระบบจัดการที่ทันสมัยและบริการที่ใส่ใจ
                 </p>
              )}

              {currentItem.showButton !== false && (
                <div className="flex flex-col sm:flex-row gap-4">
                  <button onClick={() => setShowStepsModal(true)} className="px-8 py-3.5 bg-[#D4AF37] hover:bg-[#FBBF24] text-[#0A192F] font-bold rounded-full transition-all shadow-[0_0_20px_rgba(212,175,55,0.4)] flex items-center justify-center gap-2 w-fit">
                    ขั้นตอนการยืมอุปกรณ์ <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Carousel Controls */}
          {displayItems.length > 1 && (
            <div className="flex items-center gap-6 mt-12">
              <div className="flex gap-2">
                <button onClick={handlePrev} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 hover:border-white/40 transition-all">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <button onClick={handleNext} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 hover:border-white/40 transition-all">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <div className="flex gap-2">
                {displayItems.map((_, idx) => (
                  <button 
                    key={idx}
                    onClick={() => {
                       setDirection(idx > currentIndex ? 1 : -1);
                       setCurrentIndex(idx);
                    }}
                    className={`h-2 rounded-full transition-all duration-500 ${idx === currentIndex ? 'w-8 bg-[#D4AF37]' : 'w-2 bg-white/30 hover:bg-white/50'}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Borrowing Steps Modal */}
      <AnimatePresence>
        {showStepsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999] flex items-center justify-center p-4"
            onClick={() => setShowStepsModal(false)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-[#040B16]/75 backdrop-blur-sm" />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-gradient-to-r from-[#0F2444] to-[#1A365D] rounded-t-3xl px-8 py-6 flex items-center justify-between z-10">
                <div>
                  <h2 className="text-xl font-black text-[#D4AF37] tracking-wide">ขั้นตอนการยืมอุปกรณ์</h2>
                  <p className="text-white/60 text-xs mt-1">ศูนย์ยืม-คืนอุปกรณ์ทางการแพทย์ | โรงพยาบาลด่านซ้าย</p>
                </div>
                <button
                  onClick={() => setShowStepsModal(false)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Steps Grid */}
              <div className="p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {borrowingSteps.map((s, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.07 }}
                    className={`rounded-2xl border ${s.border} ${s.bg} p-5 flex flex-col gap-3 relative overflow-hidden`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-md shrink-0`}>
                        <s.icon className="w-5 h-5 text-white" />
                      </div>
                      <span className={`text-3xl font-black bg-gradient-to-br ${s.color} bg-clip-text text-transparent leading-none`}>{s.step}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm mb-1">{s.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Footer CTA removed as requested */}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Mission & Impact Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {/* Mission Card */}
          <motion.div variants={fadeInUp} className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#D4AF37]/10 to-transparent rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
            <div className="w-14 h-14 rounded-2xl bg-[#0A192F] text-[#D4AF37] flex items-center justify-center mb-6 shadow-md">
              <HeartPulse className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-[#0A192F] mb-4">ภารกิจของเรา</h3>
            <p className="text-slate-600 leading-relaxed font-medium">
              ภารกิจหลักของเราคือการส่งเสริมคุณภาพชีวิตของผู้ป่วย โดยการจัดหาและให้บริการยืมอุปกรณ์ทางการแพทย์ที่ได้มาตรฐาน ลดภาระค่าใช้จ่ายและเพิ่มโอกาสในการเข้าถึงการรักษาดูแลอย่างต่อเนื่องที่บ้าน
            </p>
          </motion.div>

          {/* Impact Stats Card */}
          <motion.div variants={fadeInUp} className="bg-[#0A192F] rounded-[2rem] p-8 md:p-10 shadow-xl border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-[#1D4ED8]/30 to-transparent rounded-full -mr-10 -mt-10 blur-xl"></div>
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md text-[#60A5FA] flex items-center justify-center mb-6 border border-white/10">
              <Activity className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-6">สถิติการดำเนินงาน</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-4xl font-extrabold text-[#D4AF37] mb-1">2.5k+</div>
                <div className="text-sm font-semibold text-slate-400 uppercase tracking-wider">ผู้ป่วยที่ได้รับความช่วยเหลือ</div>
              </div>
              <div>
                <div className="text-4xl font-extrabold text-white mb-1">{equipment.reduce((s,e) => s + e.totalQty, 0)}</div>
                <div className="text-sm font-semibold text-slate-400 uppercase tracking-wider">อุปกรณ์ในคลังปัจจุบัน</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* 3. Modern Equipment Showcase */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-5xl font-extrabold text-[#0A192F] mb-4 tracking-tight"
            >
              ยกระดับการดูแลสุขภาพสำหรับทุกคน
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-slate-500 font-medium max-w-2xl mx-auto"
            >
              นำเสนออุปกรณ์ทางการแพทย์แบบทันสมัย ที่พร้อมให้บริการยืมเพื่อดูแลรักษาผู้ป่วยที่บ้าน
            </motion.p>
          </div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="w-full mt-12 mb-8 overflow-hidden"
          >
            {(() => {
              if (!equipment || equipment.length === 0) return null;
              
              // Duplicate items to ensure smooth infinite scrolling for the marquee
              let carouselItems = [...equipment];
              while (carouselItems.length > 0 && carouselItems.length < 8) {
                carouselItems = [...carouselItems, ...equipment];
              }
              
              return (
                <div className="eq-carousel" data-mask="true" style={{ '--items': carouselItems.length } as React.CSSProperties}>
                  {carouselItems.map((eq, idx) => (
                    <article key={`${eq.id}-${idx}`} style={{ '--i': idx } as React.CSSProperties} className="bg-[#111827] text-white border-slate-800">
                      <img
                        src={eq.imageUrl || 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&q=80&w=600&h=400'}
                        alt={eq.name}
                      />
                      <h2 className="text-white">{eq.name}</h2>
                      <div>
                        <p className="text-slate-300">{eq.description || 'ไม่มีรายละเอียดเพิ่มเติมสำหรับอุปกรณ์นี้'}</p>
                        <a onClick={(e) => { e.preventDefault(); onShowSteps(); }}>มัดจำ {eq.depositAmount.toLocaleString()} ฿</a>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })()}
          </motion.div>
        </div>
      </section>

      {/* 4. Transactions (If logged in as citizen) */}
      {(currentUser.role === 'citizen' || currentUser.role === 'borrower') && children && (
        <section className="py-20 bg-[#FAF7F2]">
          <div className="max-w-7xl mx-auto px-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              {children}
            </motion.div>
          </div>
        </section>
      )}

      {/* 5. Behind the Project (Meet the Creators) */}
      <section className="py-32 bg-[#0A192F] relative overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[-20%] right-[-10%] w-[50%] h-[60%] bg-[#D4AF37] blur-[120px] rounded-full"
          />
          <motion.div 
            animate={{ scale: [1, 1.5, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[70%] bg-[#1D4ED8] blur-[150px] rounded-full"
          />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col items-center">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", duration: 1.5 }}
              className="inline-flex items-center justify-center p-4 mb-6 rounded-3xl bg-gradient-to-br from-[#D4AF37]/20 to-transparent border border-[#D4AF37]/30 text-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.2)]"
            >
              <Sparkles className="w-8 h-8" />
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E8DCC8] to-[#D4AF37] mb-4 tracking-tight drop-shadow-2xl"
            >
              ทำความรู้จักผู้สร้าง
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-slate-400 font-medium text-lg md:text-xl tracking-wide max-w-lg mx-auto"
            >
              ผู้อยู่เบื้องหลังการพัฒนาและสร้างสรรค์ระบบบริหารจัดการศูนย์ยืม-คืนอุปกรณ์ทางการแพทย์
            </motion.p>
          </div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="w-full flex flex-col lg:flex-row justify-center items-center lg:h-[550px] relative mt-12 gap-12 lg:gap-0 perspective-1000"
          >
            {[
              { name: 'นายเดชา สายบุญตั้ง', role: 'Project Manager', img: '' },
              { name: 'นายสิทธา สายบุญตั้ง', role: 'นักวิชาการคอมพิวเตอร์', img: '/sitha.jpg' },
              { name: 'Jit Petsuwan', role: 'Support', img: '' },
            ].map((creator, idx) => {
              
              // Use modulo for infinite wrap-around (always 1 left, 1 center, 1 right)
              // activeCreator default is 1 (sitha)
              const offset = (idx - (hoveredCreator !== null ? hoveredCreator : 1) + 3) % 3;
              
              const isActive = offset === 0;
              const isRight = offset === 1;
              const isLeft = offset === 2;

              // Calculate 3D transforms for desktop
              let lgX = 0;
              let lgRotateY = 0;
              let lgScale = 1;
              let lgZ = 10;
              let lgOpacity = 1;

              if (isActive) {
                lgX = 0;
                lgRotateY = 0;
                lgScale = 1.05;
                lgZ = 50;
                lgOpacity = 1;
              } else if (isRight) {
                lgX = 200; // Overlap distance
                lgRotateY = -15; // Turn inward
                lgScale = 0.85;
                lgZ = 20;
                lgOpacity = 0.4;
              } else if (isLeft) {
                lgX = -200;
                lgRotateY = 15;
                lgScale = 0.85;
                lgZ = 20;
                lgOpacity = 0.4;
              }

              return (
                <motion.div 
                  key={idx} 
                  variants={fadeInUp} 
                  onClick={() => setHoveredCreator(idx)}
                  className={`relative lg:absolute w-full max-w-sm group z-${lgZ} transition-all duration-700 ease-out ${!isActive ? 'cursor-pointer' : ''}`}
                  style={{
                    '--lg-x': `${lgX}px`,
                    '--lg-scale': lgScale,
                    '--lg-rotateY': `${lgRotateY}deg`,
                    '--lg-opacity': lgOpacity,
                  } as React.CSSProperties}
                >
                  <div className="w-full transform lg:translate-x-[var(--lg-x)] lg:scale-[var(--lg-scale)] lg:rotate-y-[var(--lg-rotateY)] lg:opacity-[var(--lg-opacity)] transition-all duration-700 ease-out preserve-3d">
                    {/* Animated Glowing Border */}
                    <div className="absolute -inset-1 rounded-[2.5rem] bg-gradient-to-br from-[#D4AF37] via-[#FDE047] to-[#0F2444] opacity-0 lg:opacity-0 blur-lg group-hover:opacity-100 transition-all duration-700"></div>
                    
                    {/* Main Card */}
                    <div className="relative bg-[#040B16]/90 backdrop-blur-3xl rounded-[2.5rem] p-8 md:p-12 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col items-center text-center overflow-hidden">
                      
                      {/* Subtle noise/texture overlay */}
                      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

                      {/* Profile Image with Rotating Rings */}
                      <div className="relative w-36 h-36 mb-8 mt-4">
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                          className={`absolute -inset-5 rounded-full border-2 border-dashed border-[#D4AF37]/40 transition-opacity ${isActive ? 'opacity-100' : 'opacity-20 group-hover:opacity-50'}`}
                        />
                        <motion.div 
                          animate={{ rotate: -360 }}
                          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                          className={`absolute -inset-2 rounded-full border border-[#D4AF37]/20 transition-opacity ${isActive ? 'opacity-100' : 'opacity-20 group-hover:opacity-50'}`}
                        />
                        <div className={`relative w-full h-full rounded-full overflow-hidden border-[6px] border-[#0A192F] shadow-[0_0_20px_rgba(212,175,55,0.2)] transition-all duration-500 bg-[#0F2444] flex items-center justify-center ${isActive ? 'shadow-[0_0_40px_rgba(212,175,55,0.5)]' : ''}`}>
                          {creator.img ? (
                            <img src={creator.img} alt={creator.name} className={`w-full h-full object-cover object-top transition-transform duration-700 ease-out ${isActive ? 'scale-110' : ''}`} />
                          ) : (
                            <UserIcon className={`w-16 h-16 transition-colors duration-500 ${isActive ? 'text-[#D4AF37]' : 'text-[#D4AF37]/30'}`} />
                          )}
                        </div>
                      </div>

                      {/* Name & Role */}
                      <h4 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-[#E8DCC8] mb-3 tracking-wide transition-transform duration-500">
                        {creator.name}
                      </h4>
                      
                      <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-6 transition-all duration-500 shadow-inner">
                        <div className={`w-2 h-2 rounded-full bg-[#D4AF37] shadow-[0_0_10px_#D4AF37] ${isActive ? 'animate-pulse' : ''}`}></div>
                        <p className="text-xs text-[#D4AF37] font-medium tracking-wide">{creator.role}</p>
                      </div>
                      
                      {/* Quote Divider */}
                      <div className="w-full h-px bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent mb-6 relative">
                        <div className="absolute left-1/2 -translate-x-1/2 -top-3 bg-[#040B16] px-2 text-[#D4AF37]/50 transition-colors duration-500">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                            <path d="M14.017 21L16.41 14.904C16.669 14.284 16.8 13.626 16.8 12.928V3H24V12.928C24 16.035 22.951 18.724 20.852 21H14.017ZM3.017 21L5.41 14.904C5.669 14.284 5.8 13.626 5.8 12.928V3H13V12.928C13 16.035 11.951 18.724 9.852 21H3.017Z" />
                          </svg>
                        </div>
                      </div>

                      {/* Bio */}
                      <p className={`text-sm text-slate-300 font-light leading-relaxed italic relative z-10 transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                        "พร้อมความมุ่งมั่นที่จะพัฒนาการเข้าถึงอุปกรณ์ทางการแพทย์ เพื่อยกระดับคุณภาพชีวิตให้ดียิ่งขึ้น"
                      </p>

                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-[#040B16] py-8 text-center border-t border-white/10">
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest">
          © {new Date().getFullYear()} Visionary Medical System. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
