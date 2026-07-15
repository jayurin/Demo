import React, { useState, useEffect } from 'react';
import { Announcement } from '../types';
import { Megaphone, Plus, Trash2, AlignLeft, AlignCenter, AlignRight, Save, UploadCloud, ChevronLeft, ChevronRight, Eye, Type, FileText, Palette, Image as ImageIcon } from 'lucide-react';
import './AnimatedButtons.css';

interface AnnouncementsViewProps {
  announcements?: Announcement[];
  onSaveAnnouncements?: (ann: Announcement[]) => Promise<void>;
}

export default function AnnouncementsView({ announcements, onSaveAnnouncements }: AnnouncementsViewProps) {
  const [localAnnouncements, setLocalAnnouncements] = useState<Announcement[]>(announcements || []);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setLocalAnnouncements(announcements || []);
  }, [announcements]);

  const showTemporarySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const showTemporaryError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const handleAddAnnouncement = () => {
    setLocalAnnouncements([...localAnnouncements, {
      id: Math.random().toString(36).substring(2, 9),
      title: 'ประกาศใหม่',
      subtitle: 'คำอธิบายเพิ่มเติม',
      imageUrl: '',
      align: 'left',
      isActive: true,
      colorMode: 'normal',
      bgColor: '#0284c7', // Default Sky Blue to match theme
      textColor: '#ffffff'
    }]);
    setActiveIndex(localAnnouncements.length);
  };

  const handleUpdateAnnouncement = (id: string, field: keyof Announcement, value: any) => {
    setLocalAnnouncements(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  const handleDeleteAnnouncement = (id: string) => {
    setLocalAnnouncements(prev => prev.filter(a => a.id !== id));
    if (activeIndex >= localAnnouncements.length - 1) {
      setActiveIndex(Math.max(0, localAnnouncements.length - 2));
    }
  };

  const handleImageUpload = (id: string, file: File) => {
    if (!file) return;

    const compressImage = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const img = new Image();
          img.onload = () => {
            const MAX_WIDTH = 1200;
            const MAX_HEIGHT = 1200;
            let { width, height } = img;

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) { reject(new Error('Canvas not supported')); return; }
            ctx.drawImage(img, 0, 0, width, height);

            // Compress to JPEG at 80% quality (~5-15x smaller than raw)
            const compressed = canvas.toDataURL('image/jpeg', 0.80);
            resolve(compressed);
          };
          img.onerror = reject;
          img.src = reader.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };

    compressImage(file)
      .then((compressed) => {
        handleUpdateAnnouncement(id, 'imageUrl', compressed);
        showTemporarySuccess('อัพโหลดรูปภาพสำเร็จ');
      })
      .catch(() => {
        showTemporaryError('เกิดข้อผิดพลาดในการประมวลผลรูปภาพ');
      });
  };

  const handleSaveAnnouncementsData = async () => {
    if (onSaveAnnouncements) {
      setLoading(true);
      try {
        await onSaveAnnouncements(localAnnouncements);
        showTemporarySuccess('บันทึกข้อมูลประกาศสำเร็จ');
      } catch (err) {
        showTemporaryError('ไม่สามารถบันทึกประกาศได้');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Visual Identity & Title Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-cs flex flex-col gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Megaphone className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-black text-slate-900">
              จัดการประกาศหน้าแดชบอร์ด (Dashboard Banners)
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            จัดการและปรับแต่งป้ายประกาศที่แสดงให้ประชาชนหรือผู้ใช้บริการเห็นในหน้าแรก
          </p>
        </div>

        {successMsg && (
          <div className="p-3 bg-green-50 text-green-700 rounded-xl text-sm border border-green-200">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm border border-red-200">
            {errorMsg}
          </div>
        )}
        
        {localAnnouncements.length === 0 ? (
          <div className="text-center py-12 text-slate-400 flex flex-col items-center">
            <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="mb-4">ยังไม่มีป้ายประกาศ</p>
            <button 
              onClick={handleAddAnnouncement}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-sm transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" /> เพิ่มประกาศแรกของคุณ
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            <div className="flex flex-col gap-8 border-b border-slate-100 pb-12">
              
              {/* Carousel Slider */}
              <div className="bg-slate-100 rounded-2xl p-6 flex flex-col items-center justify-center border-2 border-dashed border-slate-200">
                <div className="flex items-center justify-between w-full max-w-5xl mb-4">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-white px-3 py-1 rounded-full shadow-sm">Live Preview (ขนาดจริง)</span>
                  <span className="text-xs font-bold text-[#5b51e4] uppercase tracking-widest bg-[#5b51e4]/10 px-3 py-1 rounded-full shadow-sm">ป้ายที่ {activeIndex + 1} / {localAnnouncements.length}</span>
                </div>
                
                <div className="w-full relative flex items-center justify-center group">
                  <button 
                    onClick={() => setActiveIndex(prev => prev > 0 ? prev - 1 : localAnnouncements.length - 1)}
                    className="absolute -left-5 z-20 bg-white shadow-lg border border-slate-100 rounded-full p-2.5 text-slate-600 hover:text-[#5b51e4] hover:scale-110 transition-transform hidden md:block"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>

                  {(() => {
                    const ann = localAnnouncements[activeIndex];
                    if (!ann) return null;
                    return (
                      <div className="w-full relative rounded-3xl overflow-hidden shadow-2xl h-[500px] lg:h-[650px] flex shrink-0 animate-in fade-in zoom-in-95 duration-500 bg-[#0F2444] border-4 border-slate-800">
                        
                        {/* Right Side / Background: Image */}
                        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden flex items-center">
                          <div
                            className="absolute inset-0 w-[150%] h-[150%] md:w-[120%] md:h-[120%] left-0 top-1/2 -translate-y-1/2 origin-left"
                            style={{ backgroundColor: ann.bgColor || 'transparent' }}
                          >
                            {(ann.imageUrl || !ann.bgColor) && (
                              <img 
                                src={ann.imageUrl || 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=1600&h=900'} 
                                alt={ann.title || "Announcement"}
                                className="w-full h-full object-cover object-[70%_50%]"
                              />
                            )}
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-r from-[#0F2444] via-[#0F2444]/40 to-transparent z-10 pointer-events-none"></div>
                        </div>

                        {/* Left Circle Shape */}
                        <div className="absolute left-[-40%] md:left-[-30%] top-1/2 -translate-y-1/2 w-[110%] md:w-[80%] h-[150%] md:h-[120%] bg-gradient-to-br from-[#0F2444] to-[#1A365D] rounded-full z-10 shadow-[20px_0_40px_rgba(10,25,47,0.8)] border-r border-white/5 pointer-events-none"></div>

                        {/* Content Container (Left Side) */}
                        <div className="relative z-20 h-full flex flex-col justify-center px-6 md:px-10 w-[70%] md:w-[60%]">
                          <h1 
                            className={`${ann.titleSize === 'xlarge' ? '!text-4xl md:!text-5xl lg:!text-6xl' : ann.titleSize === 'large' ? '!text-3xl md:!text-4xl lg:!text-5xl' : '!text-2xl md:!text-3xl lg:!text-4xl'} font-black tracking-tight mb-2 md:mb-4 !leading-[1.15] drop-shadow-lg`}
                            style={{ color: ann.titleColor || '#D4AF37' }}
                            dangerouslySetInnerHTML={{ __html: ann.title?.replace(/\n/g, '<br/>') || 'ส่งต่อความช่วยเหลือ <br/> <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#FFF3CD]">สร้างโอกาสที่ไม่สิ้นสุด</span>' }}
                          />
                          {ann.subtitle ? (
                             <p 
                               className={`${ann.subtitleSize === 'xlarge' ? '!text-lg md:!text-xl lg:!text-2xl' : ann.subtitleSize === 'large' ? '!text-base md:!text-lg lg:!text-xl' : '!text-sm md:!text-base lg:!text-lg'} font-medium max-w-sm mb-4 !leading-relaxed opacity-90 line-clamp-3`}
                               style={{ color: ann.subtitleColor || '#E8DCC8' }}
                             >
                               {ann.subtitle}
                             </p>
                          ) : (
                             <p 
                               className={`${ann.subtitleSize === 'xlarge' ? '!text-lg md:!text-xl lg:!text-2xl' : ann.subtitleSize === 'large' ? '!text-base md:!text-lg lg:!text-xl' : '!text-sm md:!text-base lg:!text-lg'} font-medium max-w-sm mb-4 !leading-relaxed opacity-90 line-clamp-3`}
                               style={{ color: ann.subtitleColor || '#E8DCC8' }}
                             >
                               มูลนิธิโรงพยาบาลสมเด็จพระยุพราช สนับสนุนการเข้าถึงอุปกรณ์ทางการแพทย์เพื่อคุณภาพชีวิตที่ดีขึ้น ด้วยระบบจัดการที่ทันสมัยและบริการที่ใส่ใจ
                             </p>
                          )}
                          {ann.showButton !== false && (
                            <div className="px-4 py-2 bg-[#D4AF37] text-[#0A192F] font-bold rounded-full w-fit text-xs opacity-80 cursor-default">
                              เริ่มต้นการยืมอุปกรณ์ &rarr;
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  <button 
                    onClick={() => setActiveIndex(prev => prev < localAnnouncements.length - 1 ? prev + 1 : 0)}
                    className="absolute -right-5 z-20 bg-white shadow-lg border border-slate-100 rounded-full p-2.5 text-slate-600 hover:text-[#5b51e4] hover:scale-110 transition-transform hidden md:block"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>

                {/* Dots */}
                <div className="flex gap-2 mt-6">
                  {localAnnouncements.map((_, i) => (
                    <button 
                      key={i} 
                      onClick={() => setActiveIndex(i)}
                      className={`h-2.5 rounded-full transition-all ${i === activeIndex ? 'bg-[#5b51e4] w-8' : 'bg-slate-300 hover:bg-slate-400 w-2.5'}`}
                    />
                  ))}
                </div>
              </div>

              {/* Action Bar Below Preview */}
              <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 py-8 border-b border-slate-100 bg-slate-50/50 rounded-2xl border border-slate-100 px-4">
                {/* 1. Add Announcement */}
                <div className="anim-btn-container theme-add" onClick={handleAddAnnouncement}>
                  <div className="anim-icon-wrapper">
                    <div className="doc-paper">
                      <span className="doc-plus">+</span>
                    </div>
                  </div>
                  <div className="anim-btn-label">เพิ่มประกาศใหม่</div>
                </div>

                {(() => {
                  const ann = localAnnouncements[activeIndex];
                  if (!ann) return null;
                  return (
                    <>
                      {/* 2. Delete Announcement */}
                      <div className="anim-btn-container theme-delete" onClick={() => handleDeleteAnnouncement(ann.id)}>
                        <div className="anim-icon-wrapper">
                          <div className="trash-bin">
                            <div className="trash-line"></div>
                            <div className="trash-line"></div>
                            <div className="trash-line"></div>
                            <div className="trash-lid"></div>
                            <div className="trash-handle"></div>
                          </div>
                        </div>
                        <div className="anim-btn-label">ลบประกาศนี้</div>
                      </div>

                      <div className="hidden md:block h-16 w-px bg-slate-200 mx-2"></div> {/* Divider */}

                      {/* 3. Save Announcements */}
                      <div className="anim-btn-container theme-save" onClick={handleSaveAnnouncementsData}>
                        <div className="anim-icon-wrapper">
                          <div className="save-disk"></div>
                        </div>
                        <div className="anim-btn-label">
                          {loading ? 'กำลังบันทึก...' : 'บันทึกทั้งหมด'}
                        </div>
                      </div>

                      <div className="hidden md:block h-16 w-px bg-slate-200 mx-2"></div> {/* Divider */}

                      {/* 4. Upload Image */}
                      <label className="anim-btn-container theme-upload m-0">
                        <div className="anim-icon-wrapper">
                          <div className="folder-back"></div>
                          <div className="folder-front">
                            <div className="folder-tip"></div>
                            <div className="folder-cover"></div>
                          </div>
                        </div>
                        <div className="anim-btn-label">อัปโหลดรูปภาพ</div>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                          if (e.target.files?.[0]) handleImageUpload(ann.id, e.target.files[0]);
                        }} />
                      </label>

                      {/* 5. Delete Image */}
                      <div className="anim-btn-container theme-del-img" onClick={() => handleUpdateAnnouncement(ann.id, 'imageUrl', '')}>
                        <div className="anim-icon-wrapper">
                          <div className="photo-frame">
                            <div className="photo-inner"></div>
                            <span className="photo-cross">×</span>
                          </div>
                        </div>
                        <div className="anim-btn-label">ลบรูปภาพ</div>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Form Editor for Active Item */}
              {(() => {
                const ann = localAnnouncements[activeIndex];
                if (!ann) return null;
                return (
                  <div className="flex flex-col gap-6 animate-in fade-in duration-300">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-black text-slate-700">แก้ไขข้อมูลป้ายที่ {activeIndex + 1}</span>
                    </div>

                    {/* Card 1: การแสดงผล และ ปุ่ม */}
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="bg-slate-50/80 px-5 py-3 border-b border-slate-100 flex items-center gap-2">
                        <Eye className="w-4 h-4 text-[#0059BB]" />
                        <span className="text-slate-700 font-bold text-sm">การแสดงผล และ ปุ่ม</span>
                      </div>
                      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">สถานะการแสดงผล</label>
                          <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                            <select 
                              value={ann.isActive ? 'true' : 'false'}
                              onChange={(e) => handleUpdateAnnouncement(ann.id, 'isActive', e.target.value === 'true')}
                              className="w-full bg-transparent border-none text-sm font-medium text-slate-700 focus:ring-0 cursor-pointer"
                            >
                              <option value="true">แสดงเนื้อหานี้ต่อสาธารณะ</option>
                              <option value="false">ซ่อนเนื้อหา</option>
                            </select>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">ตัวเลือกปุ่ม (Button)</label>
                          <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                            <select 
                              value={ann.showButton === false ? 'false' : 'true'}
                              onChange={(e) => handleUpdateAnnouncement(ann.id, 'showButton', e.target.value === 'true')}
                              className="w-full bg-transparent border-none text-sm font-medium text-slate-700 focus:ring-0 cursor-pointer"
                            >
                              <option value="true">แสดงปุ่มดำเนินการ (Primary CTA)</option>
                              <option value="false">ซ่อนปุ่ม</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: หัวข้อ (Title) */}
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="bg-slate-50/80 px-5 py-3 border-b border-slate-100 flex items-center gap-2">
                        <Type className="w-4 h-4 text-[#0059BB]" />
                        <span className="text-slate-700 font-bold text-sm">หัวข้อ (Title)</span>
                      </div>
                      <div className="p-5 space-y-5">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">ข้อความหัวข้อ</label>
                          <textarea 
                            value={ann.title} 
                            onChange={e => handleUpdateAnnouncement(ann.id, 'title', e.target.value)} 
                            rows={2} 
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0059BB] text-sm text-slate-700" 
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">ขนาดตัวอักษร (Title Size)</label>
                            <select 
                              value={ann.titleSize || 'normal'}
                              onChange={(e) => handleUpdateAnnouncement(ann.id, 'titleSize', e.target.value)}
                              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0059BB] text-sm text-slate-700 cursor-pointer"
                            >
                              <option value="normal">ปกติ (Normal)</option>
                              <option value="large">ใหญ่ (Large)</option>
                              <option value="xlarge">ใหญ่มาก (Extra Large)</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">สีหัวข้อ</label>
                            <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200">
                              <input type="color" value={ann.titleColor || '#D4AF37'} onChange={e => handleUpdateAnnouncement(ann.id, 'titleColor', e.target.value)} className="w-8 h-8 rounded cursor-pointer border-none p-0" />
                              <span className="text-sm text-slate-600 font-mono flex-1">{ann.titleColor || '#D4AF37'}</span>
                              {ann.titleColor && <button onClick={() => handleUpdateAnnouncement(ann.id, 'titleColor', undefined)} className="text-[10px] text-red-500 hover:underline pr-1">รีเซ็ต</button>}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: คำอธิบาย (Description) */}
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="bg-slate-50/80 px-5 py-3 border-b border-slate-100 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#0059BB]" />
                        <span className="text-slate-700 font-bold text-sm">คำอธิบาย (Description)</span>
                      </div>
                      <div className="p-5 space-y-5">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">ข้อความคำอธิบายย่อย</label>
                          <textarea 
                            value={ann.subtitle} 
                            onChange={e => handleUpdateAnnouncement(ann.id, 'subtitle', e.target.value)} 
                            rows={3} 
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0059BB] text-sm text-slate-700" 
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">ขนาดคำอธิบาย (Desc Size)</label>
                            <select 
                              value={ann.subtitleSize || 'normal'}
                              onChange={(e) => handleUpdateAnnouncement(ann.id, 'subtitleSize', e.target.value)}
                              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0059BB] text-sm text-slate-700 cursor-pointer"
                            >
                              <option value="normal">ปกติ (Normal)</option>
                              <option value="large">ใหญ่ (Large)</option>
                              <option value="xlarge">ใหญ่มาก (Extra Large)</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">สีคำอธิบาย</label>
                            <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200">
                              <input type="color" value={ann.subtitleColor || '#E8DCC8'} onChange={e => handleUpdateAnnouncement(ann.id, 'subtitleColor', e.target.value)} className="w-8 h-8 rounded cursor-pointer border-none p-0" />
                              <span className="text-sm text-slate-600 font-mono flex-1">{ann.subtitleColor || '#E8DCC8'}</span>
                              {ann.subtitleColor && <button onClick={() => handleUpdateAnnouncement(ann.id, 'subtitleColor', undefined)} className="text-[10px] text-red-500 hover:underline pr-1">รีเซ็ต</button>}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 4: รูปแบบและสีพื้นหลัง */}
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="bg-slate-50/80 px-5 py-3 border-b border-slate-100 flex items-center gap-2">
                        <Palette className="w-4 h-4 text-[#0059BB]" />
                        <span className="text-slate-700 font-bold text-sm">รูปแบบและสีพื้นหลัง (Design & Background)</span>
                      </div>
                      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">โทนสี (Color Tone)</label>
                          <select 
                            value={ann.colorMode || 'brown'}
                            onChange={(e) => handleUpdateAnnouncement(ann.id, 'colorMode', e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0059BB] text-sm text-slate-700 cursor-pointer"
                          >
                            <option value="normal">สีปกติ (Normal)</option>
                            <option value="shadow">ใส่เงาดำ (Dark Shadow)</option>
                            <option value="brown">โทนสีน้ำตาล (Brown Overlay)</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">สีพื้นหลัง</label>
                          <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200">
                            <input type="color" value={ann.bgColor || '#000000'} onChange={e => handleUpdateAnnouncement(ann.id, 'bgColor', e.target.value)} className="w-8 h-8 rounded cursor-pointer border-none p-0" />
                            <span className="text-sm text-slate-600 font-mono flex-1">{ann.bgColor || '#000000'}</span>
                            {ann.bgColor && <button onClick={() => handleUpdateAnnouncement(ann.id, 'bgColor', undefined)} className="text-[10px] text-red-500 hover:underline pr-1">รีเซ็ต</button>}
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
