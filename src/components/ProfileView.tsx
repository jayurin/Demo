import React, { useState, useRef, useMemo } from 'react';
import { User, BorrowTransaction, TransactionStatus } from '../types';
import { 
  Camera, User as UserIcon, Phone, MapPin, Save, Fingerprint, 
  Briefcase, Users, Edit3, ClipboardList, Clock, CheckCircle2, XCircle
} from 'lucide-react';

interface ProfileViewProps {
  user: User;
  users: User[];
  transactions: BorrowTransaction[];
  onlineUserIds: string[];
  onUpdateUser: (updatedUser: User) => void;
}

export default function ProfileView({ user, users, transactions, onlineUserIds, onUpdateUser }: ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'edit' | 'members'>('profile');
  const [formData, setFormData] = useState<User>({ ...user });
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'admin': return 'ผู้ดูแลระบบสูงสุด';
      case 'staff': return 'เจ้าหน้าที่ศูนย์ยืม-คืน';
      case 'finance': return 'เจ้าหน้าที่การเงิน';
      case 'pr': return 'ประชาสัมพันธ์';
      case 'borrower': return 'ผู้ยืมทั่วไป';
      case 'citizen': return 'ประชาชน';
      default: return role;
    }
  };

  const getStatusBadge = (status: TransactionStatus) => {
    switch (status) {
      case 'pending_payment':
        return <span className="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-md flex items-center gap-1"><Clock className="w-3 h-3"/> รอชำระเงิน</span>;
      case 'borrowed':
        return <span className="px-2 py-1 bg-sky-100 text-sky-700 text-[10px] font-bold rounded-md flex items-center gap-1"><ClipboardList className="w-3 h-3"/> กำลังยืม</span>;
      case 'returned':
        return <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-md flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> คืนแล้ว</span>;
      case 'canceled':
        return <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-md flex items-center gap-1"><XCircle className="w-3 h-3"/> ยกเลิก</span>;
      default:
        return <span className="px-2 py-1 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md">{status}</span>;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profilePicture: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 600));
    onUpdateUser(formData);
    setIsSaving(false);
  };

  // Calculate Statistics & Recent Cases
  const { stats, recentCases } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const currentDay = now.getDay();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - currentDay);
    startOfWeek.setHours(0, 0, 0, 0);

    let total = 0, thisMonth = 0, thisWeek = 0;
    const myCases: BorrowTransaction[] = [];

    transactions.forEach(tx => {
      const isStaff = tx.staffId === user.id || tx.returnStaffId === user.id || tx.financeStaffId === user.id;
      if (!isStaff) return;

      total++;
      myCases.push(tx);

      if (tx.borrowDate) {
        const txDate = new Date(tx.borrowDate);
        if (txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear) thisMonth++;
        if (txDate >= startOfWeek) thisWeek++;
      }
    });

    // Sort cases by most recent
    myCases.sort((a, b) => {
      const dateA = new Date(a.borrowDate || 0).getTime();
      const dateB = new Date(b.borrowDate || 0).getTime();
      return dateB - dateA;
    });

    return { 
      stats: { total, thisMonth, thisWeek },
      recentCases: myCases.slice(0, 10) // Top 10 recent cases
    };
  }, [transactions, user.id]);

  return (
    <div className="w-full min-h-full bg-[#f8f9fc] rounded-tl-3xl p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Card (Banner + Avatar + Stats + Tabs) */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          
          {/* Cover Banner */}
          <div className="h-56 relative bg-gradient-to-r from-[#9eb3f2] via-[#b6a7f9] to-[#d6bcff]">
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
          </div>

          {/* User Info & Stats Section */}
          <div className="relative px-8 pb-4">
            
            {/* Avatar (Overlapping) */}
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 flex flex-col items-center group">
              <div className="w-32 h-32 rounded-full border-4 border-white shadow-md bg-white flex items-center justify-center overflow-hidden relative cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                {formData.profilePicture ? (
                  <img src={formData.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-black text-slate-400">{formData.name.charAt(0)}</span>
                )}
                
                {/* Upload Overlay */}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              
              {/* Name & Role */}
              <div className="text-center mt-3">
                <h2 className="text-2xl font-black text-slate-800">{formData.name}</h2>
                <p className="text-sm font-medium text-slate-500 mt-1">{getRoleDisplayName(formData.role)}</p>
              </div>
            </div>

            {/* Side Elements (Stats and Actions) */}
            <div className="flex justify-between items-start pt-4 h-24">
              
              {/* Left Stats */}
              <div className="flex gap-8 text-center ml-4">
                <div>
                  <div className="text-2xl font-black text-slate-800">{stats.total}</div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">เคสทั้งหมด</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-800">{stats.thisMonth}</div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">เดือนนี้</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-800">{stats.thisWeek}</div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">สัปดาห์นี้</div>
                </div>
              </div>

              {/* Right Actions */}
              <div className="flex gap-3 mr-4">
                {activeTab === 'edit' ? (
                  <button 
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#5b51e4] hover:bg-[#4b41cc] text-white font-bold text-sm rounded-xl shadow-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSaving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>บันทึกข้อมูล</span>
                  </button>
                ) : (
                  <button 
                    onClick={() => setActiveTab('edit')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl shadow-sm transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>แก้ไขข้อมูล</span>
                  </button>
                )}
              </div>

            </div>
          </div>

          {/* Horizontal Tabs */}
          <div className="border-t border-slate-100 px-8 flex justify-center gap-8 mt-2">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 py-4 font-bold text-sm border-b-2 transition-colors ${
                activeTab === 'profile' ? 'border-[#5b51e4] text-[#5b51e4]' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              ข้อมูลส่วนตัว (Profile)
            </button>
            <button
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-2 py-4 font-bold text-sm border-b-2 transition-colors ${
                activeTab === 'edit' ? 'border-[#5b51e4] text-[#5b51e4]' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              แก้ไขข้อมูล (Edit)
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`flex items-center gap-2 py-4 font-bold text-sm border-b-2 transition-colors ${
                activeTab === 'members' ? 'border-[#5b51e4] text-[#5b51e4]' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              สมาชิกในระบบ (Members)
            </button>
          </div>
        </div>

        {/* Dynamic Content Area */}
        
        {/* TAB 1: Profile & Recent Cases */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Introduction Card (Left) */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <h3 className="text-lg font-black text-slate-800">แนะนำตัว (Introduction)</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  สวัสดี, ฉันคือ {formData.name.split(' ')[0]} ปัจจุบันปฏิบัติหน้าที่ในตำแหน่ง {getRoleDisplayName(formData.role)} ของศูนย์ยืม-คืนอุปกรณ์การแพทย์
                </p>
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
                    <Briefcase className="w-5 h-5 text-slate-400" />
                    <span>{getRoleDisplayName(formData.role)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
                    <Fingerprint className="w-5 h-5 text-slate-400" />
                    <span>{formData.citizenId || 'ไม่ได้ระบุ'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
                    <Phone className="w-5 h-5 text-slate-400" />
                    <span>{formData.phone || 'ไม่ได้ระบุ'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
                    <MapPin className="w-5 h-5 text-slate-400" />
                    <span className="line-clamp-2">{formData.address || 'ไม่ได้ระบุ'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Cases Summary (Right) */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-black text-slate-800 mb-6 border-b border-slate-100 pb-4 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-[#5b51e4]" />
                  เคสล่าสุดที่คุณรับผิดชอบ (Recent Cases)
                </h3>
                
                {recentCases.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="font-medium text-sm">ยังไม่มีประวัติการทำรายการยืม-คืน</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentCases.map(tx => (
                      <div key={tx.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-slate-400">{tx.borrowDate}</span>
                            {getStatusBadge(tx.status)}
                          </div>
                          <p className="font-bold text-sm text-slate-800">
                            {tx.borrowerTitle}{tx.borrowerName} {tx.borrowerLastName}
                          </p>
                          <p className="text-xs text-slate-500 font-medium mt-1 truncate max-w-sm">
                            อุปกรณ์: {tx.items?.map(i => i.name).join(', ')}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-xs text-slate-400 font-medium mb-1">สถานะหน้าที่</p>
                          <div className="flex items-center justify-end gap-1">
                            {tx.staffId === user.id && <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded">ผู้ให้ยืม</span>}
                            {tx.returnStaffId === user.id && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded">ผู้รับคืน</span>}
                            {tx.financeStaffId === user.id && <span className="px-2 py-0.5 bg-sky-50 text-sky-600 text-[10px] font-bold rounded">การเงิน</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Edit Form */}
        {activeTab === 'edit' && (
          <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h3 className="text-xl font-black text-slate-800 mb-6 border-b border-slate-100 pb-4 flex items-center gap-2">
                <Edit3 className="w-6 h-6 text-[#5b51e4]" />
                แก้ไขข้อมูลส่วนตัว (Edit Information)
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">ชื่อ-นามสกุล</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#5b51e4] focus:ring-2 focus:ring-[#5b51e4]/20 transition-all font-medium text-slate-800"
                  />
                </div>

                {/* Username */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">ชื่อผู้ใช้งาน</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    disabled
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 font-medium cursor-not-allowed"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">เบอร์โทรศัพท์</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#5b51e4] focus:ring-2 focus:ring-[#5b51e4]/20 transition-all font-medium text-slate-800"
                  />
                </div>

                {/* Citizen ID */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">เลขบัตรประชาชน</label>
                  <input
                    type="text"
                    name="citizenId"
                    value={formData.citizenId || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#5b51e4] focus:ring-2 focus:ring-[#5b51e4]/20 transition-all font-medium text-slate-800 font-mono"
                  />
                </div>

                {/* Address */}
                <div className="col-span-1 md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">ที่อยู่ติดต่อ</label>
                  <textarea
                    name="address"
                    value={formData.address || ''}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#5b51e4] focus:ring-2 focus:ring-[#5b51e4]/20 transition-all font-medium text-slate-800 resize-none"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-8 py-3 bg-[#5b51e4] hover:bg-[#4b41cc] text-white font-bold rounded-xl shadow-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed text-sm"
                >
                  {isSaving ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  <span>อัปเดตข้อมูล</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: Members */}
        {activeTab === 'members' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-lg font-black text-slate-800 mb-6 border-b border-slate-100 pb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#5b51e4]" />
              สมาชิกทั้งหมดในระบบ ({users.length})
            </h3>
            
            <div className="space-y-8">
              {(() => {
                const sortedUsers = [...users].sort((a, b) => a.id === user.id ? -1 : b.id === user.id ? 1 : 0);
                const online = sortedUsers.filter(u => onlineUserIds.includes(u.id));
                const offline = sortedUsers.filter(u => !onlineUserIds.includes(u.id));

                const renderUserCard = (u: User, isOnline: boolean) => {
                  const isCurrentUser = u.id === user.id;
                  
                  // Styling for online vs offline
                  const containerStyle = isOnline 
                    ? "flex items-center gap-4 p-3.5 rounded-xl border border-slate-200 bg-white hover:border-sky-300 hover:shadow-md transition-all group"
                    : "flex items-center gap-4 p-3.5 rounded-xl border border-transparent hover:bg-slate-50 opacity-60 hover:opacity-100 grayscale hover:grayscale-0 transition-all group";

                  return (
                    <div key={u.id} className={containerStyle}>
                      <div className="relative shrink-0">
                        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 overflow-hidden border-2 border-slate-200 group-hover:border-sky-200 transition-colors">
                          {u.profilePicture ? (
                            <img src={u.profilePicture} alt={u.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-lg">{u.name.charAt(0)}</span>
                          )}
                        </div>
                        <div 
                          className="absolute bottom-0 right-0 w-4 h-4 rounded-full border-[3px] border-white"
                          style={{ backgroundColor: isOnline ? '#23a559' : '#80848e' }}
                          title={isOnline ? 'ออนไลน์' : 'ออฟไลน์'}
                        ></div>
                      </div>
                      <div className="overflow-hidden flex-1">
                        <div className="flex items-center gap-2">
                          <p className={`font-bold text-sm truncate ${isOnline ? 'text-slate-800' : 'text-slate-600'}`}>{u.name}</p>
                          {isCurrentUser && (
                            <span className="px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase shrink-0">ฉัน</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 font-medium truncate mt-0.5">{getRoleDisplayName(u.role)}</p>
                      </div>
                    </div>
                  );
                };

                return (
                  <>
                    {/* Online Section */}
                    {online.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-slate-500 mb-4 border-b border-slate-100 pb-2">
                          ออนไลน์ — {online.length}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                          {online.map(u => renderUserCard(u, true))}
                        </div>
                      </div>
                    )}

                    {/* Offline Section */}
                    {offline.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-slate-400 mb-4 border-b border-slate-100 pb-2">
                          ออฟไลน์ — {offline.length}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                          {offline.map(u => renderUserCard(u, false))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
