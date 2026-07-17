/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  Settings2,
  UserPlus,
  Edit3,
  UserCheck,
  UserX,
  Save,
  AlertCircle,
  CheckCircle,
  Sparkles,
  Phone,
  CreditCard,
  MapPin,
  RefreshCw,
  Eye,
  Settings,
  X,
  Database,
  Palette,
  Trash2,
  Paintbrush,
  Upload,
  ChevronDown,
  Monitor
} from 'lucide-react';
import { User, UserRole, BorrowTransaction, MenuId, RoleMenuPermissions, DEFAULT_ROLE_PERMISSIONS, ALWAYS_VISIBLE_MENUS, Announcement } from '../types';
import SchemaView from './SchemaView';
import PrintDocument from './PrintDocument';

interface SettingsProps {
  currentUser: User;
  onSettingsUpdated: () => void;
  systemName: string;
  systemSubName: string;
  systemLogo: string;
  contractTerms: string;
  paperSize: string;
  orgLatitude?: number;
  orgLongitude?: number;
  orgAddress?: string;
  loginFeatureImage?: string;
  loginFeatureText?: string;
  colorTone?: string;
  onColorToneChange?: (tone: string) => void;
  textSize?: string;
  onTextSizeChange?: (size: string) => void;
  printTemplateConfig?: any;
  rolePermissions?: RoleMenuPermissions;
  onPermissionsChange?: (perms: RoleMenuPermissions) => Promise<void>;
  telegramLink?: string;
  telegramToken?: string;
  telegramChatId?: string;
  envTelegramToken?: string;
  envTelegramChatId?: string;
}



export default function SettingsView({
  currentUser,
  onSettingsUpdated,
  systemName,
  systemSubName,
  systemLogo,
  contractTerms,
  paperSize,
  orgLatitude,
  orgLongitude,
  orgAddress,
  loginFeatureImage,
  loginFeatureText,
  colorTone = 'soft-blue',
  onColorToneChange,
  textSize = 'normal',
  onTextSizeChange,
  printTemplateConfig,
  rolePermissions = DEFAULT_ROLE_PERMISSIONS,
  onPermissionsChange,
  telegramLink,
  telegramToken,
  telegramChatId,
  envTelegramToken,
  envTelegramChatId
}: SettingsProps) {
  const isAdmin = currentUser?.role === 'admin';
  const [activeSubTab, setActiveSubTab] = useState<'users' | 'branding' | 'print-template' | 'appearance' | 'schema' | 'citizens' | 'menu-permissions' | 'audit-log' | 'deleted-equipment' | 'auto-backups' | 'telegram'>(
    isAdmin ? 'users' : 'appearance'
  );

  // Local state สำหรับ menu permissions (แก้ได้โดยไม่กระทบ parent ทันที)
  const [localPermissions, setLocalPermissions] = useState<RoleMenuPermissions>(
    () => ({ ...DEFAULT_ROLE_PERMISSIONS, ...rolePermissions })
  );
  const [permSaveLoading, setPermSaveLoading] = useState(false);
  const [permSaveSuccess, setPermSaveSuccess] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [citizens, setCitizens] = useState<any[]>([]);
  const [citizenSearchTerm, setCitizenSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [deletedEquipment, setDeletedEquipment] = useState<any[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [autoBackups, setAutoBackups] = useState<any[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Branding states
  const [currentSystemName, setCurrentSystemName] = useState(systemName);
  const [currentSystemSubName, setCurrentSystemSubName] = useState(systemSubName);
  const [currentSystemLogo, setCurrentSystemLogo] = useState(systemLogo);
  const [currentContractTerms, setCurrentContractTerms] = useState(contractTerms);
  const [currentPaperSize, setCurrentPaperSize] = useState(paperSize);
  const [currentOrgLatitude, setCurrentOrgLatitude] = useState(orgLatitude !== undefined ? orgLatitude : 17.272183);
  const [currentOrgLongitude, setCurrentOrgLongitude] = useState(orgLongitude !== undefined ? orgLongitude : 101.127814);
  const [currentOrgAddress, setCurrentOrgAddress] = useState(orgAddress || 'เลขที่ 99 ม.1 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120 | โทร 042-891-234');
  const [currentLoginFeatureImage, setCurrentLoginFeatureImage] = useState(loginFeatureImage || '');
  const [currentLoginFeatureText, setCurrentLoginFeatureText] = useState(loginFeatureText || 'Be a Part of<br/>Something <b>Beautiful</b>');
  const [currentTelegramLink, setCurrentTelegramLink] = useState(telegramLink || '');
  const [currentTelegramToken, setCurrentTelegramToken] = useState(telegramToken || envTelegramToken || '');
  const [currentTelegramChatId, setCurrentTelegramChatId] = useState(telegramChatId || envTelegramChatId || '');

  // Print Template states
  const [currentLayoutStyle, setCurrentLayoutStyle] = useState<'stacked' | 'grid'>(printTemplateConfig?.layoutStyle || 'grid');
  const [currentShowIcons, setCurrentShowIcons] = useState<boolean>(printTemplateConfig?.showIcons || false);
  const [currentBorrowerTitle, setCurrentBorrowerTitle] = useState(printTemplateConfig?.borrowerTitle || 'ข้อมูลผู้ยืม (Borrower Details)');
  const [currentPatientTitle, setCurrentPatientTitle] = useState(printTemplateConfig?.patientTitle || 'ข้อมูลผู้ป่วยที่ใช้งาน (Patient Status)');

  // User form states
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formUsername, setFormUsername] = useState('');
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('borrower');
  const [formPhone, setFormPhone] = useState('');
  const [formCitizenId, setFormCitizenId] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formDisabled, setFormDisabled] = useState(false);
  const [formPassword, setFormPassword] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchCitizens();
    setCurrentSystemName(systemName);
    setCurrentSystemSubName(systemSubName);
    setCurrentSystemLogo(systemLogo);
    setCurrentContractTerms(contractTerms);
    setCurrentPaperSize(paperSize);
    if (orgLatitude !== undefined) setCurrentOrgLatitude(orgLatitude);
    if (orgLongitude !== undefined) setCurrentOrgLongitude(orgLongitude);
    if (orgAddress !== undefined && orgAddress !== null) setCurrentOrgAddress(orgAddress);
    if (loginFeatureImage !== undefined) setCurrentLoginFeatureImage(loginFeatureImage);
    if (loginFeatureText !== undefined) setCurrentLoginFeatureText(loginFeatureText);

    if (printTemplateConfig) {
      setCurrentLayoutStyle(printTemplateConfig.layoutStyle || 'grid');
      setCurrentShowIcons(printTemplateConfig.showIcons || false);
      setCurrentBorrowerTitle(printTemplateConfig.borrowerTitle || 'ข้อมูลผู้ยืม (Borrower Details)');
      setCurrentPatientTitle(printTemplateConfig.patientTitle || 'ข้อมูลผู้ป่วยที่ใช้งาน (Patient Status)');
    }
    if (telegramLink !== undefined && telegramLink !== null) setCurrentTelegramLink(telegramLink);
    if (telegramToken !== undefined && telegramToken !== null) {
      setCurrentTelegramToken(telegramToken || envTelegramToken || '');
    }
    if (telegramChatId !== undefined && telegramChatId !== null) {
      setCurrentTelegramChatId(telegramChatId || envTelegramChatId || '');
    }
  }, [systemName, systemSubName, systemLogo, contractTerms, paperSize, orgLatitude, orgLongitude, orgAddress, loginFeatureImage, loginFeatureText, printTemplateConfig, telegramLink, telegramToken, telegramChatId, envTelegramToken, envTelegramChatId]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err: any) {
      setErrorMsg('ไม่สามารถดึงข้อมูลผู้ใช้ได้: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCitizens = async () => {
    try {
      const res = await fetch('/api/citizens');
      if (res.ok) {
        const data = await res.json();
        setCitizens(data);
      }
    } catch (err: any) {
      console.error('Failed to fetch citizens', err);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      setAuditLoading(true);
      const res = await fetch('/api/audit-logs?limit=200');
      if (res.ok) setAuditLogs(await res.json());
    } catch (err) { console.error(err); }
    finally { setAuditLoading(false); }
  };

  const fetchDeletedEquipment = async () => {
    try {
      const res = await fetch('/api/equipment/deleted');
      if (res.ok) setDeletedEquipment(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchAutoBackups = async () => {
    try {
      setAuditLoading(true); // Reuse loading state for simplicity
      const res = await fetch('/api/backups/auto');
      if (res.ok) setAutoBackups(await res.json());
    } catch (err) { console.error(err); }
    finally { setAuditLoading(false); }
  };

  const handleRestoreAutoBackup = async (filename: string) => {
    if (!confirm(`🚨 คำเตือนอันตราย!\n\nการนำเข้าข้อมูลจะลบข้อมูลปัจจุบันทั้งหมดและแทนที่ด้วยข้อมูลจากไฟล์: ${filename}\nคุณแน่ใจหรือไม่ว่าต้องการดำเนินการต่อ?`)) return;
    try {
      setImportLoading(true);
      const res = await fetch('/api/backups/restore-auto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename, staffId: currentUser?.id || 'admin', staffName: currentUser?.name || 'Admin' })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Restore failed');
      showTemporarySuccess('✅ กู้คืนข้อมูลอัตโนมัติสำเร็จ! ระบบจะรีเฟรชใน 3 วินาที...');
      setTimeout(() => window.location.reload(), 3000);
    } catch (err: any) { showTemporaryError('เกิดข้อผิดพลาด: ' + err.message); }
    finally { setImportLoading(false); }
  };

  const handleRestoreEquipment = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/equipment/${id}/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId: currentUser?.id, staffName: currentUser?.name })
      });
      if (res.ok) {
        showTemporarySuccess(`\u2705 \u0e01\u0e39\u0e49\u0e04\u0e37\u0e19 "${name}" \u0e2a\u0e33\u0e40\u0e23\u0e47\u0e08\u0e41\u0e25\u0e49\u0e27!`);
        fetchDeletedEquipment();
        if (onSettingsUpdated) onSettingsUpdated();
      }
    } catch (err: any) { showTemporaryError('\u0e01\u0e39\u0e49\u0e04\u0e37\u0e19\u0e44\u0e21\u0e48\u0e2a\u0e33\u0e40\u0e23\u0e47\u0e08: ' + err.message); }
  };

  const handleExportBackup = async () => {
    try {
      setBackupLoading(true);
      const url = `/api/backup?staffId=${currentUser?.id || 'admin'}&staffName=${encodeURIComponent(currentUser?.name || 'Admin')}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const now = new Date().toISOString().slice(0, 10);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `medlend-backup-${now}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
      showTemporarySuccess('\u2705 \u0e14\u0e32\u0e27\u0e19\u0e4c\u0e42\u0e2b\u0e25\u0e14 Backup \u0e2a\u0e33\u0e40\u0e23\u0e47\u0e08\u0e41\u0e25\u0e49\u0e27!');
    } catch (err: any) { showTemporaryError('\u0e40\u0e01\u0e34\u0e14\u0e02\u0e49\u0e2d\u0e1c\u0e34\u0e14\u0e1e\u0e25\u0e32\u0e14: ' + err.message); }
    finally { setBackupLoading(false); }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('🚨 คำเตือนอันตราย!\n\nการนำเข้าข้อมูลจะลบข้อมูลปัจจุบันทั้งหมดและแทนที่ด้วยข้อมูลจากไฟล์นี้\nคุณแน่ใจหรือไม่ว่าต้องการดำเนินการต่อ?')) {
      e.target.value = '';
      return;
    }

    try {
      setImportLoading(true);
      const text = await file.text();
      const jsonData = JSON.parse(text);

      const res = await fetch('/api/backup/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: jsonData.data,
          staffId: currentUser?.id || 'admin',
          staffName: currentUser?.name || 'Admin'
        })
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Restore failed');

      showTemporarySuccess('✅ นำเข้าข้อมูลสำเร็จ! ระบบจะรีเฟรชใน 3 วินาที...');
      setTimeout(() => window.location.reload(), 3000);
    } catch (err: any) {
      showTemporaryError('เกิดข้อผิดพลาด: ' + err.message);
    } finally {
      setImportLoading(false);
      e.target.value = '';
    }
  };

  const showTemporarySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const showTemporaryError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const handleOpenAddForm = () => {
    setEditingUser(null);
    setFormUsername('');
    setFormName('');
    setFormRole('borrower');
    setFormPhone('');
    setFormCitizenId('');
    setFormAddress('');
    setFormDisabled(false);
    setFormPassword('');
    setIsFormOpen(true);
    setErrorMsg('');
  };

  const handleOpenEditForm = (user: User) => {
    setEditingUser(user);
    setFormUsername(user.username);
    setFormName(user.name);
    setFormRole(user.role);
    setFormPhone(user.phone);
    setFormCitizenId(user.citizenId || '');
    setFormAddress(user.address || '');
    setFormDisabled(!!user.disabled);
    setFormPassword(user.password || '');
    setIsFormOpen(true);
    setErrorMsg('');
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim() || !formUsername.trim()) {
      showTemporaryError('กรุณากรอก ชื่อ-นามสกุล, เบอร์โทรศัพท์ และชื่อผู้ใช้ให้ครบถ้วน');
      return;
    }

    try {
      setLoading(true);
      const payload: Partial<User> & { id?: string } = {
        username: formUsername.trim(),
        name: formName.trim(),
        role: formRole,
        phone: formPhone.trim(),
        citizenId: formCitizenId.trim() || undefined,
        address: formAddress.trim() || undefined,
        disabled: formDisabled,
        password: formPassword.trim() || undefined
      };

      if (editingUser) {
        payload.id = editingUser.id;
      }

      const res = await fetch('/api/users/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถบันทึกข้อมูลผู้ใช้งานได้');
      }

      showTemporarySuccess(editingUser ? 'แก้ไขประวัติและสิทธิผู้ใช้สำเร็จ!' : 'เพิ่มสิทธิ์บัญชีผู้ใช้ใหม่สำเร็จ!');
      setIsFormOpen(false);
      fetchUsers();
    } catch (err: any) {
      showTemporaryError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (user: User) => {
    try {
      setLoading(true);
      const newDisabledState = !user.disabled;
      const payload = {
        ...user,
        disabled: newDisabledState
      };

      const res = await fetch('/api/users/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถสลับสถานะการใช้งานคลังได้');
      }

      showTemporarySuccess(newDisabledState ? `ระงับการใช้งานสิทธิ์ของ ${user.name} เรียบร้อย` : `คืนสิทธิ์การใช้งานของ ${user.name} สำเร็จ`);
      fetchUsers();
    } catch (err: any) {
      showTemporaryError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSystemName.trim()) {
      showTemporaryError('กรุณากรอกชื่อระบบงานก่อนทำการบันทึกค่า');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemName: currentSystemName.trim(),
          systemSubName: currentSystemSubName.trim(),
          systemLogo: currentSystemLogo,
          contractTerms: currentContractTerms.trim(),
          paperSize: currentPaperSize,
          orgLatitude: Number(currentOrgLatitude),
          orgLongitude: Number(currentOrgLongitude),
          orgAddress: currentOrgAddress.trim(),
          loginFeatureImage: currentLoginFeatureImage,
          loginFeatureText: currentLoginFeatureText,
          telegramLink: currentTelegramLink ? currentTelegramLink.trim() : '',
          telegramToken: currentTelegramToken ? currentTelegramToken.trim() : '',
          telegramChatId: currentTelegramChatId ? currentTelegramChatId.trim() : '',
          printTemplateConfig: JSON.stringify({
            layoutStyle: currentLayoutStyle,
            showIcons: currentShowIcons,
            borrowerTitle: currentBorrowerTitle.trim(),
            patientTitle: currentPatientTitle.trim()
          })
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'การส่งแก้ไขส่วนหัวล้มเหลว');
      }

      showTemporarySuccess('บันทึกการตั้งค่าระบบและอัปเดตแบบฟอร์มสำเร็จ!');
      onSettingsUpdated();
    } catch (err: any) {
      showTemporaryError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'ผู้บริหารระบบ/แอดมิน';
      case 'pr': return 'เจ้าหน้าที่ประชาสัมพันธ์';
      case 'staff': return 'เจ้าหน้าที่ศูนย์เครื่องมือ';
      case 'finance': return 'เจ้าหน้าที่การเงิน';
      case 'borrower': return 'ประชาชน / ผู้กู้ยืม';
      default: return role;
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'staff': return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'pr': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'finance': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'borrower': return 'bg-sky-100 text-sky-800 border-sky-200';
      default: return 'bg-slate-100 text-slate-850';
    }
  };

  const getBannerGradient = () => {
    switch (colorTone) {
      case 'soft-blue': return 'from-sky-500 via-blue-500 to-indigo-600';
      case 'soft-green': return 'from-emerald-500 via-teal-500 to-cyan-600';
      case 'glass': return 'from-cyan-500 via-blue-500 to-indigo-500';
      case 'sakura': return 'from-pink-400 via-rose-500 to-fuchsia-500';
      case 'default':
      default: return 'from-[#0284c7] via-[#1e40af] to-[#0f172a]';
    }
  };

  return (
    <div className="space-y-6">

      {/* Visual Identity & Title Header (Hero Banner) */}
      <div className="relative">
        <div className={`bg-gradient-to-br ${getBannerGradient()} pt-10 pb-24 px-8 rounded-[2rem] shadow-xl relative overflow-hidden transition-colors duration-700`}>
          {/* Abstract background shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full transform translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-10 w-48 h-48 bg-indigo-400/20 blur-2xl rounded-full transform -translate-y-1/2 pointer-events-none" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay pointer-events-none"></div>

          <div className="space-y-2 relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3.5 bg-white/20 backdrop-blur-md rounded-2xl text-white shadow-[0_8px_16px_rgba(0,0,0,0.1)] border border-white/20">
                <Settings className="w-8 h-8 animate-spin" style={{ animationDuration: '8s' }} />
              </div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tight drop-shadow-md">
                  {isAdmin ? 'แผงตั้งค่าและจัดการระบบงานสำหรับแอดมิน' : 'ตั้งค่าการแสดงผลและผู้เข้าถึง'}
                </h2>
                <p className="text-indigo-100 font-medium text-sm mt-1 drop-shadow-sm">
                  {isAdmin ? 'สิทธิแอดมินสูงสุดในการปรับแต่งและควบคุมระบบ' : 'ปรับเปลี่ยนการแสดงผลและตั้งค่าส่วนตัว'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Premium 3D Switcher Tabs (Overlapping) */}
        <div className="-mt-14 relative z-20 px-4 sm:px-6">
          <div
            className="gap-3 p-3 sm:p-4 bg-white/40 backdrop-blur-2xl rounded-[2rem] border border-white/60 shadow-[0_10px_40px_rgba(0,0,0,0.1)] w-full shrink-0 relative overflow-hidden"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}
          >
            {/* Subtle inner glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-white/20 opacity-70 pointer-events-none" />
            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-400/10 blur-3xl rounded-full pointer-events-none"></div>

            {isAdmin && (
              <>
                <button
                  onClick={() => setActiveSubTab('users')}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'users'
                    ? 'text-indigo-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(79,70,229,0.15)] bg-gradient-to-b from-indigo-50/90 to-indigo-100/90 border border-indigo-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-indigo-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-indigo-200/50 hover:shadow-[0_4px_12px_rgba(79,70,229,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'users' && <div className="absolute inset-0 bg-gradient-to-tr from-indigo-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'users' ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-[0_4px_10px_rgba(79,70,229,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-indigo-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">บัญชีพนักงาน ({users.filter(u => u.role !== 'borrower').length})</span>
                </button>

                <button
                  onClick={() => setActiveSubTab('citizens')}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'citizens'
                    ? 'text-cyan-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(6,182,212,0.15)] bg-gradient-to-b from-cyan-50/90 to-cyan-100/90 border border-cyan-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-cyan-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-cyan-200/50 hover:shadow-[0_4px_12px_rgba(6,182,212,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'citizens' && <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'citizens' ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-[0_4px_10px_rgba(6,182,212,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-cyan-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">ฐานข้อมูลประชาชน</span>
                </button>

                <button
                  onClick={() => setActiveSubTab('branding')}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'branding'
                    ? 'text-pink-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(236,72,153,0.15)] bg-gradient-to-b from-pink-50/90 to-pink-100/90 border border-pink-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-pink-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-pink-200/50 hover:shadow-[0_4px_12px_rgba(236,72,153,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'branding' && <div className="absolute inset-0 bg-gradient-to-tr from-pink-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'branding' ? 'bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-[0_4px_10px_rgba(236,72,153,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-pink-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <Settings2 className="w-5 h-5" />
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">ระบบ & ฟอร์มสัญญา</span>
                </button>

                <button
                  onClick={() => setActiveSubTab('print-template')}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'print-template'
                    ? 'text-emerald-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(16,185,129,0.15)] bg-gradient-to-b from-emerald-50/90 to-emerald-100/90 border border-emerald-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-emerald-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-emerald-200/50 hover:shadow-[0_4px_12px_rgba(16,185,129,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'print-template' && <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'print-template' ? 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-[0_4px_10px_rgba(16,185,129,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-emerald-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">ฟอร์มใบพิมพ์</span>
                </button>

                <button
                  onClick={() => setActiveSubTab('menu-permissions')}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'menu-permissions'
                    ? 'text-violet-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(139,92,246,0.15)] bg-gradient-to-b from-violet-50/90 to-violet-100/90 border border-violet-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-violet-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-violet-200/50 hover:shadow-[0_4px_12px_rgba(139,92,246,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'menu-permissions' && <div className="absolute inset-0 bg-gradient-to-tr from-violet-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'menu-permissions' ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-[0_4px_10px_rgba(139,92,246,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-violet-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <Eye className="w-5 h-5" />
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">สิทธิ์เมนู</span>
                </button>

                <button
                  onClick={() => { setActiveSubTab('audit-log'); fetchAuditLogs(); }}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'audit-log'
                    ? 'text-amber-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(245,158,11,0.15)] bg-gradient-to-b from-amber-50/90 to-amber-100/90 border border-amber-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-amber-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-amber-200/50 hover:shadow-[0_4px_12px_rgba(245,158,11,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'audit-log' && <div className="absolute inset-0 bg-gradient-to-tr from-amber-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'audit-log' ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_4px_10px_rgba(245,158,11,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-amber-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">ประวัติกระทำ</span>
                </button>

                <button
                  onClick={() => { setActiveSubTab('deleted-equipment'); fetchDeletedEquipment(); }}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'deleted-equipment'
                    ? 'text-rose-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(225,29,72,0.15)] bg-gradient-to-b from-rose-50/90 to-rose-100/90 border border-rose-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-rose-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-rose-200/50 hover:shadow-[0_4px_12px_rgba(225,29,72,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'deleted-equipment' && <div className="absolute inset-0 bg-gradient-to-tr from-rose-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'deleted-equipment' ? 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-[0_4px_10px_rgba(225,29,72,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-rose-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">อุปกรณ์ถูกลบ</span>
                </button>

                <button
                  onClick={() => { setActiveSubTab('auto-backups'); fetchAutoBackups(); }}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'auto-backups'
                    ? 'text-emerald-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(16,185,129,0.15)] bg-gradient-to-b from-emerald-50/90 to-emerald-100/90 border border-emerald-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-emerald-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-emerald-200/50 hover:shadow-[0_4px_12px_rgba(16,185,129,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'auto-backups' && <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'auto-backups' ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_4px_10px_rgba(16,185,129,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-emerald-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <Database className="w-5 h-5" />
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">Auto Backups</span>
                </button>

                <button
                  onClick={() => setActiveSubTab('telegram')}
                  className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'telegram'
                    ? 'text-sky-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(14,165,233,0.15)] bg-gradient-to-b from-sky-50/90 to-sky-100/90 border border-sky-200 transform -translate-y-[2px]'
                    : 'text-slate-600 hover:text-sky-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-sky-200/50 hover:shadow-[0_4px_12px_rgba(14,165,233,0.1)] hover:-translate-y-[2px]'
                    }`}
                >
                  {activeSubTab === 'telegram' && <div className="absolute inset-0 bg-gradient-to-tr from-sky-400/10 to-transparent pointer-events-none" />}
                  <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'telegram' ? 'bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-[0_4px_10px_rgba(14,165,233,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-sky-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                  </div>
                  <span className="relative z-10 tracking-wide leading-tight">Telegram</span>
                </button>
              </>
            )}

            <button
              onClick={() => setActiveSubTab('appearance')}
              className={`relative flex flex-row items-center justify-start gap-3.5 px-4 py-3.5 text-[13.5px] font-extrabold rounded-2xl cursor-pointer transition-all duration-500 text-left break-words h-full w-full group overflow-hidden z-10 ${activeSubTab === 'appearance'
                ? 'text-fuchsia-900 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(217,70,239,0.15)] bg-gradient-to-b from-fuchsia-50/90 to-fuchsia-100/90 border border-fuchsia-200 transform -translate-y-[2px]'
                : 'text-slate-600 hover:text-fuchsia-700 bg-white/40 hover:bg-white/80 border border-white/60 hover:border-fuchsia-200/50 hover:shadow-[0_4px_12px_rgba(217,70,239,0.1)] hover:-translate-y-[2px]'
                }`}
            >
              {activeSubTab === 'appearance' && <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-400/10 to-transparent pointer-events-none" />}
              <div className={`p-2.5 rounded-[12px] transition-all duration-500 shrink-0 ${activeSubTab === 'appearance' ? 'bg-gradient-to-br from-fuchsia-500 to-pink-600 text-white shadow-[0_4px_10px_rgba(217,70,239,0.3)] scale-105' : 'bg-white shadow-sm text-slate-500 group-hover:text-fuchsia-500 group-hover:scale-105 group-hover:shadow-md'}`}>
                <Palette className="w-5 h-5" />
              </div>
              <span className="relative z-10 tracking-wide leading-tight">การแสดงผล</span>
            </button>
          </div>
        </div>
      </div>
      {/* Floating Notification Banner */}
      {successMsg && (
        <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex items-center gap-3 text-sky-850 text-xs font-bold shadow-3xs animate-bounce">
          <CheckCircle className="w-5 h-5 text-sky-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center gap-3 text-rose-800 text-xs font-bold shadow-3xs">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* SUB-TAB 1: MANAGING USERS */}
      {activeSubTab === 'users' && (
        <div className="space-y-6">
          <div className="bg-white/40 backdrop-blur-3xl p-6 rounded-[2rem] border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] space-y-5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-white/20 to-purple-50/50 pointer-events-none" />
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white shadow-lg shadow-indigo-500/30">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">รายชื่อผู้ใช้งานระบบเวิร์คโฟล์วรพ.</h3>
                  <p className="text-sm font-bold text-slate-500 mt-0.5">แก้ไขบทบาทหน้าที่ ระงับสิทธิ์ชั่วคราว หรือลงทะเบียนผู้ใช้งานใหม่เข้าระบบ</p>
                </div>
              </div>
              <button
                onClick={handleOpenAddForm}
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-sm rounded-xl shadow-[0_4px_16px_rgba(79,70,229,0.4)] hover:shadow-[0_8px_24px_rgba(79,70,229,0.6)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
              >
                <UserPlus className="w-5 h-5" />
                เพิ่มสิทธิ์ผู้ใช้งานใหม่
              </button>
            </div>

            {/* Users list table layout */}
            <div className="overflow-x-auto rounded-2xl border border-white/50 bg-white/40 shadow-inner relative z-10">
              <table className="w-full text-left text-sm border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-100/80 to-slate-50/80 text-slate-600 font-extrabold border-b border-white">
                    <th className="p-4 rounded-tl-2xl">รหัสผู้ใช้ / บัญชี</th>
                    <th className="p-4">ชื่อ-นามสกุล</th>
                    <th className="p-4">ผู้สวมบทบาท</th>
                    <th className="p-4">เบอร์โทรศัพท์ / บัตรประชาชน</th>
                    <th className="p-4 text-center">สถานะ</th>
                    <th className="p-4 text-right rounded-tr-2xl">การจัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/60 font-semibold text-slate-700 bg-white/20">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-400 font-bold text-base bg-white/50">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <RefreshCw className="w-8 h-8 animate-spin text-indigo-400" />
                          กำลังเรียกประมวลผลรายชื่อจากระบบ คลังข้อมูล...
                        </div>
                      </td>
                    </tr>
                  ) : (
                    users.filter(u => u.role !== 'borrower').map((u) => (
                      <tr
                        key={u.id}
                        className={`group hover:bg-white/80 transition-all duration-300 ${u.disabled ? 'bg-slate-100/50 text-slate-400' : ''}`}
                      >
                        <td className="p-4">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-mono text-slate-800 font-black text-lg group-hover:text-indigo-600 transition-colors">{u.id}</span>
                            <span className="text-sm text-slate-500 font-bold">@{u.username}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`text-base ${u.disabled ? 'line-through text-slate-400' : 'text-slate-800 font-extrabold'}`}>
                            {u.name}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-4 py-1.5 whitespace-nowrap text-xs font-black rounded-full border shadow-sm ${getRoleColor(u.role)}`}>
                            {getRoleLabel(u.role)}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1 text-slate-600 text-sm font-bold">
                            <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" /> {u.phone}</p>
                            {u.citizenId && (
                              <p className="flex items-center gap-2"><CreditCard className="w-4 h-4 text-slate-400" /> {u.citizenId}</p>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          {u.disabled ? (
                            <span className="inline-flex px-3 py-1.5 whitespace-nowrap text-xs bg-red-100/80 text-red-700 rounded-lg font-black border border-red-200 shadow-sm">
                              🚫 ปิดการใช้งาน
                            </span>
                          ) : (
                            <span className="inline-flex px-3 py-1.5 whitespace-nowrap text-xs bg-emerald-100/80 text-emerald-700 rounded-lg font-black border border-emerald-200 shadow-sm">
                              🔵 ใช้งานปกติ
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleOpenEditForm(u)}
                              className="p-2 hover:bg-white text-slate-500 hover:text-indigo-600 hover:shadow-md rounded-xl cursor-pointer transition-all duration-200"
                              title="แก้ไขสิทธิ์ / ข้อมูลทั่วไป"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleUserStatus(u)}
                              className={`p-2 rounded-xl cursor-pointer transition-all duration-200 shadow-sm ${u.disabled
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 hover:shadow-md'
                                : 'bg-rose-50 hover:bg-rose-100 text-rose-600 hover:shadow-md'
                                }`}
                              title={u.disabled ? 'กู้คืนสิทธิการใช้งาน' : 'ระงับสิทธิการใช้งานชั่วคราว'}
                            >
                              {u.disabled ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Form Modal for Creating/Editing User */}
          {isFormOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4 animate-fadeIn">
              <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-200 p-6 overflow-y-auto max-h-[90vh]">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800">
                    {editingUser ? `📝 แบบแก้ไขข้อมูลสิทธิผู้ใช้งาน (${editingUser.id})` : '✨ ลงทะเบียนสิทธิผู้ใช้งานใหม่'}
                  </h3>
                  <button
                    onClick={() => setIsFormOpen(false)}
                    className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveUser} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Real Username field */}
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-500">ชื่อผู้ใช้ระบบ (Username) *</label>
                      <input
                        type="text"
                        required
                        value={formUsername}
                        onChange={(e) => setFormUsername(e.target.value)}
                        placeholder="เช่น nop_manop"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-indigo-400 font-bold focus:bg-white transition-colors"
                      />
                    </div>

                    {/* Password field */}
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-500">รหัสผ่าน (Password) *</label>
                      <input
                        type="text"
                        required
                        value={formPassword}
                        onChange={(e) => setFormPassword(e.target.value)}
                        placeholder="กำหนดรหัสผ่าน..."
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-indigo-400 font-bold focus:bg-white transition-colors"
                      />
                    </div>

                    {/* Name field */}
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-500">ชื่อจริง - นามสกุล *</label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="เช่น นายมานพ สุภาพจิตต์"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-indigo-400 font-bold focus:bg-white transition-colors"
                      />
                    </div>

                    {/* Role picker */}
                    <div className="space-y-1 col-span-1">
                      <label className="block font-bold text-slate-500">บทบาทสิทธิในการทำงานหลัก (Role) *</label>
                      <select
                        value={formRole}
                        onChange={(e) => setFormRole(e.target.value as UserRole)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-indigo-400 font-bold focus:bg-white transition-colors"
                      >
                        <option value="admin">ผู้บริหารระบบ/แอดมิน (admin)</option>
                        <option value="pr">เจ้าหน้าที่ประชาสัมพันธ์ (pr)</option>
                        <option value="staff">เจ้าหน้าที่ศูนย์เครื่องมือ (staff)</option>
                        <option value="finance">เจ้าหน้าที่การเงิน (finance)</option>
                        <option value="borrower">ประชาชน / ผู้กู้ยืม / ญาติผู้ป่วย (borrower)</option>
                      </select>
                    </div>

                    {/* Phone field */}
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-500">เบอร์โทรศัพท์ติดต่อ *</label>
                      <input
                        type="text"
                        required
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="เช่น 089-xxx-xxxx"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-indigo-400 font-bold focus:bg-white transition-colors"
                      />
                    </div>

                    {/* Citizen ID field */}
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-500">เลขประจำตัวประชาชน (ไม่บังคับ)</label>
                      <input
                        type="text"
                        value={formCitizenId}
                        onChange={(e) => setFormCitizenId(e.target.value)}
                        placeholder="x-xxxx-xxxxx-xx-x"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-indigo-400 font-bold focus:bg-white transition-colors"
                      />
                    </div>

                    {/* Disabled checkbox status */}
                    <div className="space-y-1 flex items-center gap-2 pt-5">
                      <input
                        type="checkbox"
                        id="disabled_status"
                        checked={formDisabled}
                        onChange={(e) => setFormDisabled(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded-sm focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor="disabled_status" className="font-bold text-slate-700 cursor-pointer">
                        🚫 สั่งระงับสิทธิการใช้งานบัญชีนี้แบบถาวรชั่วคราว
                      </label>
                    </div>

                    {/* Address full area */}
                    <div className="space-y-1 col-span-1 md:col-span-2">
                      <label className="block font-bold text-slate-500">บ้านเลขที่ / ที่อยู่จัดส่งอุปกรณ์</label>
                      <textarea
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        rows={2}
                        placeholder="ระบุที่อยู่ติดต่อและภูมิลำเนาของผู้ใช้สิทธิ สำหรับเก็บเป็นประวัติย่อย..."
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-indigo-400 font-bold focus:bg-white transition-colors resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsFormOpen(false)}
                      className="px-4 py-2 bg-slate-150 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      ยกเลิกขั้นตอน
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-2xs transition-colors cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      ยืนยันบันทึกประวัติ
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== SUB-TAB: MENU PERMISSIONS (Admin only) ===== */}
      {isAdmin && activeSubTab === 'menu-permissions' && (() => {
        const MENUS: { id: MenuId; label: string; icon: string; iconCode: string; description: string }[] = [
          { id: 'dashboard', label: 'แดชบอร์ด', icon: '📊', iconCode: '1f4ca', description: 'หน้าสรุปภาพรวมระบบ' },
          { id: 'inventory', label: 'คลังอุปกรณ์', icon: '📦', iconCode: '1f4e6', description: 'จัดการรายการอุปกรณ์' },
          { id: 'borrow-form', label: 'ยืมอุปกรณ์', icon: '📝', iconCode: '1f4dd', description: 'ฟอร์มทำสัญญายืม' },
          { id: 'return-form', label: 'คืนอุปกรณ์', icon: '↩️', iconCode: '21a9-fe0f', description: 'ฟอร์มรับคืนอุปกรณ์' },
          { id: 'borrow-ledger', label: 'ทะเบียนยืม-คืน', icon: '📋', iconCode: '1f4cb', description: 'บันทึกรายการทั้งหมด' },
          { id: 'finance', label: 'การเงิน/มัดจำ', icon: '💰', iconCode: '1f4b0', description: 'รับ-คืนเงินมัดจำ' },
          { id: 'reports', label: 'รายงานสถิติ', icon: '📈', iconCode: '1f4c8', description: 'กราฟและรายงาน' },
          { id: 'settings', label: 'ตั้งค่าระบบ', icon: '⚙️', iconCode: '2699-fe0f', description: 'บังคับเปิดเสมอ' },
        ];

        const ROLES: { id: Exclude<UserRole, 'admin' | 'citizen'>; label: string; color: string; bg: string }[] = [
          { id: 'pr', label: 'ประชาสัมพันธ์', color: 'text-indigo-700', bg: 'bg-indigo-50' },
          { id: 'staff', label: 'เจ้าหน้าที่', color: 'text-sky-700', bg: 'bg-sky-50' },
          { id: 'finance', label: 'การเงิน', color: 'text-cyan-700', bg: 'bg-cyan-50' },
          { id: 'borrower', label: 'ผู้ยืม', color: 'text-sky-700', bg: 'bg-sky-50' },
        ];

        const toggleMenu = (role: Exclude<UserRole, 'admin' | 'citizen'>, menuId: MenuId) => {
          if (ALWAYS_VISIBLE_MENUS.includes(menuId)) return; // ห้ามปิดเมนูบังคับ
          setLocalPermissions(prev => {
            const current = prev[role] ?? [];
            const updated = current.includes(menuId)
              ? current.filter(m => m !== menuId)
              : [...current, menuId];
            // บังคับ always visible เสมอ
            const final = Array.from(new Set([...updated, ...ALWAYS_VISIBLE_MENUS]));
            return { ...prev, [role]: final };
          });
        };

        const handleSave = async () => {
          if (!onPermissionsChange) return;
          setPermSaveLoading(true);
          await onPermissionsChange(localPermissions);
          setPermSaveLoading(false);
          setPermSaveSuccess(true);
          setTimeout(() => setPermSaveSuccess(false), 3000);
        };

        const handleReset = () => {
          setLocalPermissions({ ...DEFAULT_ROLE_PERMISSIONS });
        };

        return (
          <div className="space-y-6">
            {/* Header */}
            <div className="bg-white/40 backdrop-blur-3xl p-6 rounded-[2rem] border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 via-white/20 to-purple-50/50 pointer-events-none" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10 mb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl text-white shadow-lg shadow-violet-500/30">
                      <Eye className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">กำหนดสิทธิ์การเข้าถึงเมนู (Role Menu Access)</h3>
                  </div>
                  <p className="text-sm font-bold text-slate-500 ml-14">
                    Admin เห็นทุกเมนูเสมอ · ⚙️ ตั้งค่าระบบ บังคับเปิดให้ทุกตำแหน่ง
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-4 py-3 text-sm font-extrabold rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                  >
                    <RefreshCw className="w-4 h-4" />
                    รีเซ็ตค่าเริ่มต้น
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={permSaveLoading}
                    className="flex items-center gap-2 px-6 py-3 text-sm font-extrabold rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-60 text-white transition-all duration-300 cursor-pointer shadow-[0_4px_16px_rgba(139,92,246,0.4)] hover:shadow-[0_8px_24px_rgba(139,92,246,0.6)] hover:-translate-y-0.5"
                  >
                    {permSaveLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : permSaveSuccess ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {permSaveSuccess ? 'บันทึกสำเร็จ!' : permSaveLoading ? 'กำลังบันทึก...' : 'บันทึกสิทธิ์'}
                  </button>
                </div>
              </div>

              {/* Permission Matrix Table */}
              <div className="overflow-x-auto rounded-2xl border border-white/50 bg-white/40 shadow-inner relative z-10">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-gradient-to-r from-slate-100/80 to-slate-50/80 text-slate-600 font-extrabold border-b border-white">
                      <th className="px-5 py-4 text-left w-56 rounded-tl-2xl">
                        เมนู
                      </th>
                      {ROLES.map(role => (
                        <th key={role.id} className="px-3 py-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black shadow-sm border ${role.bg} ${role.color} border-current/20`}>
                            {role.label}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/60 bg-white/20">
                    {MENUS.map(menu => {
                      const isForced = ALWAYS_VISIBLE_MENUS.includes(menu.id);
                      return (
                        <tr
                          key={menu.id}
                          className={`group transition-all duration-300 hover:bg-white/80 ${isForced ? 'bg-slate-100/30' : ''}`}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 flex items-center justify-center shrink-0">
                                <img src={`https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.0.1/img/apple/64/${menu.iconCode}.png`} alt={menu.label} className="w-full h-full object-contain drop-shadow-md group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300" />
                              </div>
                              <div>
                                <p className="font-extrabold text-slate-800 text-base">{menu.label}</p>
                                <p className="text-xs font-bold text-slate-400 mt-0.5">{menu.description}</p>
                              </div>
                              {isForced && (
                                <span className="ml-auto text-[10px] bg-slate-200 text-slate-600 px-2 py-1 rounded-md font-black shadow-inner">
                                  บังคับ
                                </span>
                              )}
                            </div>
                          </td>
                          {ROLES.map(role => {
                            const checked = isForced || (localPermissions[role.id] ?? []).includes(menu.id);
                            return (
                              <td key={role.id} className="px-3 py-4 text-center">
                                {isForced ? (
                                  <div className="flex justify-center">
                                    <div className="w-6 h-6 rounded-lg bg-slate-200/80 flex items-center justify-center shadow-inner" title="บังคับเปิดเสมอ">
                                      <span className="text-slate-500 text-xs">🔒</span>
                                    </div>
                                  </div>
                                ) : (
                                  <label className="relative flex justify-center cursor-pointer group/toggle">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleMenu(role.id, menu.id)}
                                      className="sr-only peer"
                                      id={`perm-${role.id}-${menu.id}`}
                                    />
                                    {/* 3D Premium Toggle Switch */}
                                    <div className={`
                                      w-14 h-7 rounded-full transition-all duration-300 relative shadow-inner
                                      ${checked
                                        ? 'bg-gradient-to-r from-violet-500 to-purple-500 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1),_0_0_0_2px_rgba(139,92,246,0.2)]'
                                        : 'bg-slate-200 group-hover/toggle:bg-slate-300'
                                      }
                                    `}>
                                      <div className={`
                                        absolute top-1 w-5 h-5 rounded-full bg-white transition-all duration-300 flex items-center justify-center
                                        ${checked ? 'left-8 shadow-[0_2px_5px_rgba(139,92,246,0.5)]' : 'left-1 shadow-[0_2px_5px_rgba(0,0,0,0.2)]'}
                                      `}>
                                        {checked && <div className="w-2.5 h-2.5 rounded-full bg-violet-400" />}
                                      </div>
                                    </div>
                                  </label>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Legend */}
              <div className="mt-5 flex flex-wrap items-center gap-6 text-xs text-slate-500 font-extrabold relative z-10">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-5 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 relative shadow-sm">
                    <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-white shadow-sm" />
                  </div>
                  <span>เปิดใช้งาน</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-5 rounded-full bg-slate-200 relative shadow-inner">
                    <div className="absolute top-1 left-1 w-3 h-3 rounded-full bg-white shadow-sm" />
                  </div>
                  <span>ปิดการใช้งาน</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-md bg-slate-200 flex items-center justify-center shadow-inner">
                    <span className="text-slate-500 text-[10px]">🔒</span>
                  </div>
                  <span>บังคับเปิดเสมอ</span>
                </div>
              </div>
            </div>

            {/* Role Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-10">
              {ROLES.map(role => {
                const allowed = (localPermissions[role.id] ?? []).filter(m => !ALWAYS_VISIBLE_MENUS.includes(m));
                const allMenusCount = MENUS.filter(m => !ALWAYS_VISIBLE_MENUS.includes(m.id)).length;

                // Determine vibrant gradient based on role
                let gradient = 'from-slate-400 to-slate-500';
                let shadow = 'shadow-slate-500/30';
                let ring = 'ring-slate-100';
                if (role.id === 'pr') { gradient = 'from-indigo-400 to-fuchsia-500'; shadow = 'shadow-indigo-500/30'; ring = 'group-hover:ring-indigo-100'; }
                else if (role.id === 'staff') { gradient = 'from-cyan-400 to-blue-500'; shadow = 'shadow-blue-500/30'; ring = 'group-hover:ring-blue-100'; }
                else if (role.id === 'finance') { gradient = 'from-emerald-400 to-teal-500'; shadow = 'shadow-teal-500/30'; ring = 'group-hover:ring-teal-100'; }
                else if (role.id === 'borrower') { gradient = 'from-amber-400 to-rose-400'; shadow = 'shadow-orange-500/30'; ring = 'group-hover:ring-orange-100'; }

                return (
                  <div key={role.id} className={`relative overflow-hidden rounded-[2.5rem] p-8 space-y-6 bg-white/60 backdrop-blur-3xl border border-white shadow-[0_10px_40px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.1)] hover:-translate-y-2 ring-4 ring-transparent ${ring} transition-all duration-500 group`}>
                    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-[0.02] group-hover:opacity-[0.08] transition-opacity duration-500 pointer-events-none`} />
                    <div className={`absolute -right-12 -top-12 w-64 h-64 rounded-full bg-gradient-to-br ${gradient} blur-[3rem] opacity-20 group-hover:opacity-50 transition-opacity duration-700 pointer-events-none`} />
                    <div className={`absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-gradient-to-tr ${gradient} blur-[3rem] opacity-10 group-hover:opacity-30 transition-opacity duration-700 pointer-events-none`} />

                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-5">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br ${gradient} text-white shadow-xl ${shadow} group-hover:scale-110 transition-transform duration-500`}>
                          <Users className="w-7 h-7" />
                        </div>
                        <span className="text-xl font-black text-slate-800 tracking-tight">{role.label}</span>
                      </div>
                      <span className={`text-sm px-5 py-2.5 rounded-2xl font-black bg-white shadow-md border border-slate-100 text-slate-700`}>
                        {allowed.length}/{allMenusCount} เมนู
                      </span>
                    </div>

                    <div className="relative z-10 flex flex-wrap gap-3 pt-5 border-t border-slate-200/60">
                      {MENUS.filter(m => (localPermissions[role.id] ?? []).includes(m.id)).map(m => (
                        <span key={m.id} className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-white hover:bg-slate-50 transition-all duration-300 rounded-2xl text-sm font-extrabold text-slate-700 border border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)] hover:-translate-y-1">
                          <img src={`https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.0.1/img/apple/64/${m.iconCode}.png`} alt={m.label} className="w-5 h-5 object-contain opacity-90 drop-shadow-sm group-hover:scale-110 transition-transform" />
                          <span>{m.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* SUB-TAB 2: BRANDING CUSTOMIZATION */}
      {activeSubTab === 'branding' && (

        <div className="bg-white/40 backdrop-blur-3xl p-8 rounded-[2rem] border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-50/50 via-white/20 to-rose-50/50 pointer-events-none" />
          <div className="relative z-10 space-y-8">
            <div className="flex items-center gap-4 border-b border-white pb-6">
              <div className="p-4 bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl text-white shadow-lg shadow-pink-500/30">
                <Paintbrush className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">ตั้งค่า ชื่อหน่วยงาน และ โลโก้</h3>
                <p className="text-sm font-bold text-slate-500 mt-1">ระบุชื่อเรียกของหน่วยงานของส่วนงานและเปลี่ยนสัญลักษณ์ภาพที่จะใช้ป้ายหลักทางด้านหัวตัวแอปพลิเคชัน</p>
              </div>
            </div>

            <form onSubmit={handleSaveBranding} className="space-y-8 w-full">

              {/* Group 1: General Info */}
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-pink-500"></div>
                <div className="flex items-center gap-4 mb-2 border-b border-slate-100 pb-4">
                  <div className="p-3 bg-pink-50 text-pink-600 rounded-xl">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-slate-800 text-lg tracking-tight">ข้อมูลทั่วไปและสถานที่ติดต่อ</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* App / Title naming */}
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold ml-1 text-base">
                      ชื่อศูนย์บริการหลัก <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={currentSystemName}
                      onChange={(e) => setCurrentSystemName(e.target.value)}
                      placeholder="เช่น ศูนย์ยืม-คืน"
                      className="w-full py-2.5 px-4 bg-slate-50/50 border-2 border-slate-200 rounded-xl outline-hidden focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-500/10 text-slate-800 font-bold shadow-sm transition-all text-base"
                    />
                  </div>

                  {/* Sub Title naming */}
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold ml-1 text-base">
                      ชื่อหน่วยงานรอง <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={currentSystemSubName}
                      onChange={(e) => setCurrentSystemSubName(e.target.value)}
                      placeholder="เช่น รพ.ด่านซ้าย จ.เลย"
                      className="w-full py-2.5 px-4 bg-slate-50/50 border-2 border-slate-200 rounded-xl outline-hidden focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-500/10 text-slate-800 font-bold shadow-sm transition-all text-base"
                    />
                  </div>

                  {/* Organization Address */}
                  <div className="space-y-2 md:col-span-2">
                    <label className="block text-slate-700 font-extrabold ml-1 text-base">
                      ที่อยู่ และเบอร์โทรศัพท์สำหรับติดต่อ <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={currentOrgAddress}
                      onChange={(e) => setCurrentOrgAddress(e.target.value)}
                      placeholder="เช่น เลขที่ 99 ม.1 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120 | โทร 042-891-234"
                      className="w-full py-2.5 px-4 bg-slate-50/50 border-2 border-slate-200 rounded-xl outline-hidden focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-500/10 text-slate-800 font-bold shadow-sm transition-all text-base resize-none"
                    />
                  </div>

                  {/* Coordinates */}
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold ml-1 text-base">
                      พิกัดละติจูด (Latitude) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={currentOrgLatitude}
                      onChange={(e) => setCurrentOrgLatitude(parseFloat(e.target.value) || 0)}
                      placeholder="เช่น 17.272183"
                      className="w-full py-2.5 px-4 bg-slate-50/50 border-2 border-slate-200 rounded-xl outline-hidden focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-500/10 text-slate-800 font-bold shadow-sm transition-all text-base"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold ml-1 text-base">
                      พิกัดลองจิจูด (Longitude) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={currentOrgLongitude}
                      onChange={(e) => setCurrentOrgLongitude(parseFloat(e.target.value) || 0)}
                      placeholder="เช่น 101.127814"
                      className="w-full py-2.5 px-4 bg-slate-50/50 border-2 border-slate-200 rounded-xl outline-hidden focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-500/10 text-slate-800 font-bold shadow-sm transition-all text-base"
                    />
                  </div>
                </div>
              </div>

              {/* Group 2: Document & Contract */}
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500"></div>
                <div className="flex items-center gap-4 mb-2 border-b border-slate-100 pb-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-slate-800 text-lg tracking-tight">เอกสารและสัญญายืม-คืน</h4>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {/* Paper Size Setting */}
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold ml-1 text-base">
                      ขนาดกระดาษแบบฟอร์มเอกสาร <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={currentPaperSize}
                        onChange={(e) => setCurrentPaperSize(e.target.value)}
                        className="w-full py-2.5 px-4 bg-white border-2 border-slate-100 rounded-xl outline-hidden focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 text-slate-800 font-bold shadow-sm transition-all text-base appearance-none cursor-pointer"
                      >
                        <option value="A4">A4 (ขนาดมาตรฐาน - 210 x 297 มม.)</option>
                        <option value="A5">A5 (ครึ่งขนาด A4 - 148 x 210 มม.)</option>
                        <option value="Letter">Letter (มาตรฐานสากล - 8.5 x 11 นิ้ว)</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <ChevronDown className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Contract content terms editable text field */}
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold ml-1 text-base">
                      ข้อความเงื่อนไขสัญญาในแบบฟอร์มสัญญายืมคืนอุปกรณ์โรงพยาบาล <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={currentContractTerms}
                      onChange={(e) => setCurrentContractTerms(e.target.value)}
                      placeholder="ระบุข้อความ/เงื่อนไขของสัญญาที่จะให้พิมพ์ปรากฏในส่วนท้ายของเอกสารสัญญายืมต่อ..."
                      className="w-full py-2.5 px-4 bg-white border-2 border-slate-100 rounded-xl outline-hidden focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 text-slate-800 font-bold shadow-sm transition-all text-base whitespace-pre-wrap leading-relaxed resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Group 3: Branding & Login */}
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500"></div>
                <div className="flex items-center gap-4 mb-2 border-b border-slate-100 pb-4">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-slate-800 text-lg tracking-tight">แบรนด์และภาพลักษณ์ (Branding)</h4>
                </div>

                {/* Logo icon upload */}
                <div className="space-y-2 p-4 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200">
                  <label className="block text-slate-700 font-extrabold text-base">
                    อัปโหลดรูปภาพโลโก้หน่วยงาน (System Logo)
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="shrink-0 w-20 h-20 rounded-2xl border-2 border-white shadow-md overflow-hidden bg-white flex items-center justify-center relative group">
                      {currentSystemLogo.startsWith('http') || currentSystemLogo.startsWith('data:') ? (
                        <img src={currentSystemLogo} alt="Preview" className="w-full h-full object-contain p-2" />
                      ) : (
                        <span className="text-3xl">{currentSystemLogo}</span>
                      )}
                      <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 rounded-xl cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md">
                        <Upload className="w-4 h-4 text-indigo-500" />
                        <span className="text-base font-extrabold">เลือกไฟล์รูปภาพ (PNG, JPG)</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                if (ev.target?.result) {
                                  setCurrentSystemLogo(ev.target.result as string);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                      <p className="text-xs text-slate-400 font-bold ml-1">แนะนำขนาด 128x128 พิกเซล สัดส่วน 1:1 พื้นหลังโปร่งใส</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold text-base">
                      รูปภาพพื้นหลังหน้า Login
                    </label>
                    <label className="flex items-center justify-center gap-2 px-4 py-4 bg-slate-50/50 hover:bg-indigo-50/50 border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl cursor-pointer transition-all duration-300 w-full group">
                      <Upload className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                      <span className="text-base font-extrabold text-slate-600 group-hover:text-indigo-600">เลือกไฟล์รูปภาพ (PNG, JPG)</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              if (ev.target?.result) {
                                setCurrentLoginFeatureImage(ev.target.result as string);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    {currentLoginFeatureImage && currentLoginFeatureImage.startsWith('data:') && (
                      <div className="mt-2 p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-700 font-black flex items-center justify-between shadow-sm">
                        <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> อัพโหลดเรียบร้อย</span>
                        <button type="button" onClick={() => setCurrentLoginFeatureImage('')} className="text-rose-500 hover:text-rose-600 hover:bg-rose-100 p-1.5 rounded-lg transition-colors">ลบรูป</button>
                      </div>
                    )}
                    <p className="text-xs text-slate-400 font-bold ml-1">เว้นว่างไว้เพื่อใช้รูปภาพค่าเริ่มต้น</p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold text-base">
                      ข้อความโปรโมทหน้า Login (รองรับ HTML)
                    </label>
                    <textarea
                      rows={4}
                      value={currentLoginFeatureText}
                      onChange={(e) => setCurrentLoginFeatureText(e.target.value)}
                      placeholder="Be a Part of<br/>Something <b>Beautiful</b>"
                      className="w-full py-2.5 px-4 bg-slate-50/50 border-2 border-slate-200 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 text-slate-800 font-bold shadow-sm transition-all text-base whitespace-pre-wrap leading-relaxed resize-none"
                    />
                    <p className="text-xs text-slate-400 font-bold ml-1">สามารถใช้แท็ก &lt;br/&gt; ขึ้นบรรทัดใหม่ และ &lt;b&gt; ตัวหนา</p>
                  </div>
                </div>

                {/* Real-time Preview Card */}
                <div className="bg-slate-50 p-5 rounded-2xl border-2 border-dashed border-indigo-200 mt-2">
                  <div className="flex items-center gap-2 mb-3">
                    <Monitor className="w-4 h-4 text-indigo-500" />
                    <p className="text-xs font-black text-indigo-600 uppercase tracking-widest">ภาพแสดงตัวอย่างส่วนหัวแอปพลิเคชัน</p>
                  </div>

                  <div className="p-3 bg-white rounded-2xl flex items-center gap-3 shadow-md border border-slate-100 max-w-sm">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-600 rounded-xl overflow-hidden flex items-center justify-center border border-indigo-100/50 text-xl font-black shadow-inner p-1.5">
                      {currentSystemLogo.startsWith('http') || currentSystemLogo.startsWith('data:') ? (
                        <img src={currentSystemLogo} alt="Preview" className="w-full h-full object-contain" />
                      ) : (
                        currentSystemLogo
                      )}
                    </div>
                    <div>
                      <h4 className="text-base font-black text-slate-800 leading-tight">{currentSystemName || 'ชื่อศูนย์บริการหลัก'}</h4>
                      <p className="text-[11px] text-slate-500 font-extrabold leading-tight">{currentSystemSubName || 'ชื่อหน่วยงานรอง'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="group relative flex items-center gap-2 px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-base rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                  <Save className="w-5 h-5 relative z-10" />
                  <span className="relative z-10 tracking-wide">บันทึกการตั้งค่าทั้งหมด</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUB-TAB: PRINT TEMPLATE SETTINGS */}
      {activeSubTab === 'print-template' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveBranding} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-6">
            <div>
              <h3 className="text-md font-bold text-slate-800">ตั้งค่ารูปแบบฟอร์มใบพิมพ์</h3>
              <p className="text-xs text-slate-400">ปรับแต่งการจัดวางและรูปแบบของเอกสารใบยืม/คืน</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Layout Style */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">รูปแบบการจัดวางข้อมูล</label>
                <select
                  value={currentLayoutStyle}
                  onChange={(e) => setCurrentLayoutStyle(e.target.value as 'grid' | 'stacked')}
                  className="w-full p-3 font-bold text-slate-850 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors text-xs"
                >
                  <option value="grid">แบบ 2 คอลัมน์ (Side-by-side ซ้าย-ขวา)</option>
                  <option value="stacked">แบบ 1 คอลัมน์ (Stacked บน-ล่าง)</option>
                </select>
              </div>

              {/* Show Icons Toggle */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">แสดงไอคอนในหัวข้อเอกสาร</label>
                <div className="flex items-center mt-2">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={currentShowIcons}
                      onChange={(e) => setCurrentShowIcons(e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    <span className="ml-3 text-xs font-bold text-slate-600">{currentShowIcons ? 'เปิดแสดงไอคอน' : 'ซ่อนไอคอน'}</span>
                  </label>
                </div>
              </div>

              {/* Borrower Title */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">ชื่อหัวข้อ ข้อมูลผู้ยืม</label>
                <input
                  type="text"
                  value={currentBorrowerTitle}
                  onChange={(e) => setCurrentBorrowerTitle(e.target.value)}
                  className="w-full p-3 font-bold text-slate-850 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors text-xs"
                  placeholder="เช่น ข้อมูลผู้ยืม (Borrower Details)"
                />
              </div>

              {/* Patient Title */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">ชื่อหัวข้อ ข้อมูลผู้ป่วย</label>
                <input
                  type="text"
                  value={currentPatientTitle}
                  onChange={(e) => setCurrentPatientTitle(e.target.value)}
                  className="w-full p-3 font-bold text-slate-850 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors text-xs"
                  placeholder="เช่น ข้อมูลผู้ป่วยที่ใช้งาน (Patient Status)"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowPrintPreview(true)}
                className="flex items-center gap-2 px-6 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl shadow-xs border border-slate-200 hover:border-slate-300 transition-all cursor-pointer"
              >
                <Eye className="w-4 h-4 text-indigo-500" />
                Preview ตัวอย่างฟอร์ม
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                บันทึกการตั้งค่า
              </button>
            </div>
          </form>

          {/* Print Preview Modal with mock data */}
          {showPrintPreview && (
            <PrintDocument
              tx={{
                id: 'BR-2026-DEMO',
                borrowerId: 'demo-001',
                borrowerTitle: 'นาย',
                borrowerName: 'สมชาย',
                borrowerLastName: 'ใจดี',
                borrowerPhone: '089-123-4567',
                borrowerCitizenId: '1-4299-00123-45-6',
                borrowerAddress: '123 ม.4 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120',
                patientTitle: 'นาย',
                patientName: 'มานะ',
                patientLastName: 'สู้งาน',
                patientAge: 72,
                patientAddress: '123 ม.4 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120',
                patientHealthScheme: 'บัตรทอง (UC)',
                patientProblemStance: 'ผู้ป่วยโรคหลอดเลือดสมอง ต้องการอุปกรณ์เสริมการดูแลฟื้นฟูที่บ้าน',
                patientRequesterType: 'ผู้สูงอายุ',
                patientRelation: 'บุตร',
                staffId: 'staff-001',
                staffName: 'จุฑามาศ รักดี',
                items: [
                  { equipmentId: 'BED-01', itemId: 'BED-01-001', name: 'เตียงผู้ป่วยแบบมือหมุน', serialNumber: 'BED-SN-001', deposit: 500 },
                  { equipmentId: 'WCH-01', itemId: 'WCH-01-003', name: 'รถเข็นผู้ป่วย (Wheelchair)', serialNumber: 'WCH-SN-003', deposit: 300 }
                ],
                borrowDate: new Date().toLocaleDateString('th-TH'),
                dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('th-TH'),
                status: 'borrowed',
                depositPaid: 800,
                depositStatus: 'paid'
              } as BorrowTransaction}
              type="borrow_agreement"
              onClose={() => setShowPrintPreview(false)}
              contractTerms={printTemplateConfig?.contractTerms}
              paperSize={currentPaperSize || 'A4'}
              orgAddress={currentOrgAddress}
              systemName={currentSystemName}
              systemSubName={currentSystemSubName}
              printTemplateConfig={{
                layoutStyle: currentLayoutStyle,
                showIcons: currentShowIcons,
                borrowerTitle: currentBorrowerTitle,
                patientTitle: currentPatientTitle
              }}
            />
          )}
        </div>
      )}

      {/* SUB-TAB: TELEGRAM */}
      {activeSubTab === 'telegram' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-6">
          <div>
            <h3 className="text-md font-bold text-slate-800 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              ตั้งค่าการเชื่อมต่อ Telegram
            </h3>
            <p className="text-xs text-slate-400">ระบุลิงก์ Telegram ของคุณเพื่อให้ผู้ใช้งานสามารถติดต่อผ่าน Telegram ได้</p>
          </div>
          <form onSubmit={handleSaveBranding} className="space-y-6 max-w-2xl">
            <div className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">
                  ลิงก์ติดต่อผ่าน Telegram (Telegram Contact Link)
                </label>
                <input
                  type="url"
                  value={currentTelegramLink}
                  onChange={(e) => setCurrentTelegramLink(e.target.value)}
                  placeholder="เช่น https://t.me/yourusername"
                  className="w-full p-3 font-bold text-slate-800 bg-slate-50 border border-slate-250 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors"
                />
                <p className="text-[10px] text-slate-400 font-medium">เว้นว่างไว้หากไม่ต้องการแสดงปุ่ม Telegram</p>
              </div>
              <div className="space-y-1.5 mt-4">
                <label className="block font-bold text-slate-600">
                  Telegram Bot Token
                </label>
                <input
                  type="text"
                  value={currentTelegramToken}
                  onChange={(e) => setCurrentTelegramToken(e.target.value)}
                  placeholder="เช่น 123456789:ABCDefghIJKlmNoPQRsTuvwxYZ"
                  className="w-full p-3 font-bold text-slate-800 bg-slate-50 border border-slate-250 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors"
                />
                <p className="text-[10px] text-slate-400 font-medium">ได้จาก BotFather หากเว้นว่างระบบจะใช้ค่าเริ่มต้นจากไฟล์ .env</p>
              </div>
              <div className="space-y-1.5 mt-4">
                <label className="block font-bold text-slate-600">
                  Telegram Chat ID
                </label>
                <input
                  type="text"
                  value={currentTelegramChatId}
                  onChange={(e) => setCurrentTelegramChatId(e.target.value)}
                  placeholder="เช่น -1001234567890 หรือ 12345678"
                  className="w-full p-3 font-bold text-slate-800 bg-slate-50 border border-slate-250 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors"
                />
                <p className="text-[10px] text-slate-400 font-medium">ได้จากกรุ๊ปหรือแชทที่ต้องการแจ้งเตือน หากเว้นว่างระบบจะใช้ค่าเริ่มต้นจากไฟล์ .env</p>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                บันทึกการตั้งค่า Telegram
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SUB-TAB 3: APPEARANCE */}
      {activeSubTab === 'appearance' && (
        <div className="bg-white/40 backdrop-blur-3xl p-8 rounded-[2.5rem] border border-white/60 shadow-[0_10px_40px_rgba(0,0,0,0.06)] space-y-10 relative overflow-hidden animate-fadeIn">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/40 via-white/30 to-sky-50/40 pointer-events-none" />
          <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-indigo-400/10 blur-[4rem] pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-64 h-64 rounded-full bg-sky-400/10 blur-[3rem] pointer-events-none" />

          <div className="relative z-10 flex items-center gap-5 border-b border-white/60 pb-6">
            <div className="p-4 bg-gradient-to-br from-indigo-500 to-sky-500 rounded-2xl text-white shadow-xl shadow-indigo-500/20">
              <Palette className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">การแสดงผล (Appearance) และโหมดผู้สูงอายุ</h3>
              <p className="text-sm font-bold text-slate-500 mt-1">ปรับเปลี่ยนโทนสีของระบบเพื่อความสบายตา และขยายขนาดตัวอักษรเพื่อผู้สูงอายุให้พอดีกับจอภาพ</p>
            </div>
          </div>

          <div className="space-y-10 relative z-10 w-full">
            {/* Color Tone Selection */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-black text-sm">1</span>
                <label className="font-extrabold text-slate-700 text-lg">
                  โทนสีของระบบ (Color Theme)
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
                {/* Default Tone */}
                <div
                  onClick={() => onColorToneChange?.('default')}
                  className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all duration-300 relative group overflow-hidden ${colorTone === 'default' ? 'border-sky-400 shadow-xl shadow-sky-900/30 scale-105' : 'border-transparent hover:border-sky-400/50 hover:shadow-xl hover:-translate-y-1'}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 z-0"></div>
                  <div className="absolute inset-0 opacity-20 pointer-events-none z-0" style={{
                    backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                  }}></div>
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-sky-500/20 rounded-full blur-2xl z-0 group-hover:bg-sky-500/30 transition-colors"></div>

                  <div className="flex flex-col gap-3 relative z-10">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-md transition-transform duration-300 flex items-center justify-center ${colorTone === 'default' ? 'scale-110 ring-2 ring-white/20' : 'group-hover:scale-110'}`}>
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-black text-white text-lg tracking-tight drop-shadow-sm">เรขาคณิต<br /><span className="text-sm text-sky-200 font-bold">(Default)</span></span>
                  </div>
                  <p className="text-xs text-slate-300 font-medium mt-4 leading-relaxed relative z-10">ตีมพื้นฐาน รูปทรงเรขาคณิตล้ำสมัย โทนเข้ม</p>
                  
                  {colorTone === 'default' && <div className="absolute top-4 right-4 z-10 w-3 h-3 bg-sky-400 rounded-full shadow-[0_0_10px_rgba(56,189,248,0.8)]"></div>}
                </div>
                {/* Soft Blue */}
                <div
                  onClick={() => onColorToneChange?.('soft-blue')}
                  className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all duration-300 relative group overflow-hidden ${colorTone === 'soft-blue' ? 'border-blue-400 shadow-xl shadow-blue-500/20 scale-105' : 'border-transparent hover:border-blue-300/50 hover:shadow-xl hover:-translate-y-1'}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-sky-50 to-blue-100 z-0"></div>
                  <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-white/60 to-transparent z-0"></div>
                  <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-300/30 rounded-full blur-2xl z-0 group-hover:bg-blue-300/50 transition-colors"></div>

                  <div className="flex flex-col gap-3 relative z-10">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 shadow-md transition-transform duration-300 flex items-center justify-center ${colorTone === 'soft-blue' ? 'scale-110 ring-2 ring-white/50' : 'group-hover:scale-110'}`}>
                       <Palette className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-black text-slate-800 text-lg tracking-tight drop-shadow-sm">ฟ้าละมุน<br /><span className="text-sm text-blue-600 font-bold">(Soft Blue)</span></span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-4 leading-relaxed relative z-10">สีฟ้าสบายตา เหมาะสำหรับหน้าจอคลินิก</p>
                  
                  {colorTone === 'soft-blue' && <div className="absolute top-4 right-4 z-10 w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>}
                </div>
                {/* Soft Green -> Forest */}
                <div
                  onClick={() => onColorToneChange?.('soft-green')}
                  className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all duration-300 relative group overflow-hidden ${colorTone === 'soft-green' ? 'border-emerald-400 shadow-xl shadow-emerald-900/30 scale-105' : 'border-transparent hover:border-emerald-400/50 hover:shadow-xl hover:-translate-y-1'}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 z-0"></div>
                  <div className="absolute -top-10 right-0 w-40 h-40 bg-emerald-500/20 rounded-full blur-3xl z-0 group-hover:bg-emerald-400/30 transition-colors"></div>
                  <div className="absolute top-4 right-8 w-1 h-1 bg-yellow-200 rounded-full shadow-[0_0_8px_rgba(253,224,71,0.8)] animate-pulse z-0"></div>
                  <div className="absolute bottom-8 left-8 w-1.5 h-1.5 bg-yellow-200 rounded-full shadow-[0_0_8px_rgba(253,224,71,0.8)] animate-pulse z-0" style={{ animationDelay: '1s' }}></div>

                  <div className="flex flex-col gap-3 relative z-10">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 shadow-md transition-transform duration-300 flex items-center justify-center ${colorTone === 'soft-green' ? 'scale-110 ring-2 ring-white/20' : 'group-hover:scale-110'}`}>
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-black text-white text-lg tracking-tight drop-shadow-sm">ป่าไม้<br /><span className="text-sm text-emerald-200 font-bold">(Forest)</span></span>
                  </div>
                  <p className="text-xs text-emerald-50 font-medium mt-4 leading-relaxed relative z-10">ธรรมชาติ ป่าไม้เขียวขจี และหิ่งห้อย</p>
                  
                  {colorTone === 'soft-green' && <div className="absolute top-4 right-4 z-10 w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.8)]"></div>}
                </div>
                {/* Glassmorphism */}
                <div
                  onClick={() => onColorToneChange?.('glass')}
                  className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all duration-300 relative group overflow-hidden ${colorTone === 'glass' ? 'border-cyan-400 shadow-xl shadow-cyan-900/30 scale-105' : 'border-transparent hover:border-cyan-400/50 hover:shadow-xl hover:-translate-y-1'}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-[#0f4c75] to-[#021626] z-0"></div>
                  <div className="absolute top-0 left-1/4 w-1/2 h-full bg-gradient-to-b from-cyan-300/20 to-transparent skew-x-12 blur-lg z-0 group-hover:from-cyan-300/30 transition-colors"></div>
                  <div className="absolute bottom-4 right-4 w-3 h-3 border border-white/30 rounded-full z-0 group-hover:-translate-y-4 transition-transform duration-700"></div>
                  <div className="absolute bottom-8 right-8 w-2 h-2 border border-white/30 rounded-full z-0 group-hover:-translate-y-6 transition-transform duration-1000 delay-100"></div>

                  <div className="flex flex-col gap-3 relative z-10">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-md transition-transform duration-300 flex items-center justify-center ${colorTone === 'glass' ? 'scale-110 ring-2 ring-white/20' : 'group-hover:scale-110'}`}>
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-black text-white text-lg tracking-tight drop-shadow-sm">ใต้น้ำ<br /><span className="text-sm text-cyan-200 font-bold">(Underwater)</span></span>
                  </div>
                  <p className="text-xs text-cyan-50 font-medium mt-4 leading-relaxed relative z-10">บรรยากาศใต้น้ำพร้อมฝูงปลาและฟองอากาศ</p>
                  
                  {colorTone === 'glass' && <div className="absolute top-4 right-4 z-10 w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)]"></div>}
                </div>
                {/* Sakura */}
                <div
                  onClick={() => onColorToneChange?.('sakura')}
                  className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all duration-300 relative group overflow-hidden ${colorTone === 'sakura' ? 'border-pink-400 shadow-xl shadow-pink-500/20 scale-105' : 'border-transparent hover:border-pink-300/50 hover:shadow-xl hover:-translate-y-1'}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 z-0"></div>
                  <div className="absolute top-4 right-6 w-3 h-3 bg-gradient-to-br from-pink-200 to-pink-300 rounded-[8px_0_8px_8px] rotate-45 opacity-60 z-0 group-hover:translate-y-2 group-hover:rotate-90 transition-all duration-700"></div>
                  <div className="absolute top-10 right-12 w-2 h-2 bg-gradient-to-br from-pink-200 to-pink-300 rounded-[6px_0_6px_6px] rotate-12 opacity-40 z-0 group-hover:translate-y-3 group-hover:rotate-45 transition-all duration-1000"></div>

                  <div className="flex flex-col gap-3 relative z-10">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 shadow-md transition-transform duration-300 flex items-center justify-center ${colorTone === 'sakura' ? 'scale-110 ring-2 ring-white/50' : 'group-hover:scale-110'}`}>
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-black text-rose-900 text-lg tracking-tight drop-shadow-sm">ซากุระ<br /><span className="text-sm text-pink-500 font-bold">(Sakura)</span></span>
                  </div>
                  <p className="text-xs text-rose-600 font-medium mt-4 leading-relaxed relative z-10">ซากุระร่วงหล่น โทนสีชมพูหวานละมุน</p>
                  
                  {colorTone === 'sakura' && <div className="absolute top-4 right-4 z-10 w-3 h-3 bg-pink-400 rounded-full shadow-[0_0_10px_rgba(244,114,178,0.5)]"></div>}
                </div>
              </div>
            </div>

            <hr className="border-white/60" />

            {/* Text Size Selection */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-black text-sm">2</span>
                <label className="font-extrabold text-slate-700 text-lg">
                  ขนาดตัวอักษรสำหรับผู้สูงอายุ (Elderly Text Size)
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Normal */}
                <div
                  onClick={() => onTextSizeChange?.('normal')}
                  className={`p-6 rounded-[2rem] border-2 cursor-pointer flex flex-col justify-between transition-all duration-300 group min-h-[140px] ${textSize === 'normal' ? 'border-indigo-500 bg-indigo-50/80 shadow-lg shadow-indigo-500/10' : 'border-white/80 bg-white/50 hover:bg-white/80 hover:border-indigo-300 hover:shadow-xl hover:-translate-y-1'}`}
                >
                  <div>
                    <span className="font-black text-slate-800 text-lg">ระดับที่ 1: ปกติ</span>
                    <p className="text-xs text-slate-500 font-bold mt-1">ขนาด 14px สำหรับผู้ใช้งานทั่วไป</p>
                  </div>
                  <div className="text-right mt-4">
                    <span className={`font-black ${textSize === 'normal' ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'} transition-colors`} style={{ fontSize: '14px' }}>กขค abc</span>
                  </div>
                </div>
                {/* Large */}
                <div
                  onClick={() => onTextSizeChange?.('large')}
                  className={`p-6 rounded-[2rem] border-2 cursor-pointer flex flex-col justify-between transition-all duration-300 group min-h-[140px] ${textSize === 'large' ? 'border-indigo-500 bg-indigo-50/80 shadow-lg shadow-indigo-500/10' : 'border-white/80 bg-white/50 hover:bg-white/80 hover:border-indigo-300 hover:shadow-xl hover:-translate-y-1'}`}
                >
                  <div>
                    <span className="font-black text-slate-800 text-lg">ระดับที่ 2: ใหญ่</span>
                    <p className="text-xs text-slate-500 font-bold mt-1">ขนาด 16px สำหรับผู้สูงอายุเริ่มต้น</p>
                  </div>
                  <div className="text-right mt-4">
                    <span className={`font-black ${textSize === 'large' ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'} transition-colors`} style={{ fontSize: '16px' }}>กขค abc</span>
                  </div>
                </div>
                {/* Extra Large */}
                <div
                  onClick={() => onTextSizeChange?.('xlarge')}
                  className={`p-6 rounded-[2rem] border-2 cursor-pointer flex flex-col justify-between transition-all duration-300 group min-h-[140px] ${textSize === 'xlarge' ? 'border-indigo-500 bg-indigo-50/80 shadow-lg shadow-indigo-500/10' : 'border-white/80 bg-white/50 hover:bg-white/80 hover:border-indigo-300 hover:shadow-xl hover:-translate-y-1'}`}
                >
                  <div>
                    <span className="font-black text-slate-800 text-lg">ระดับที่ 3: ใหญ่พิเศษ</span>
                    <p className="text-xs text-slate-500 font-bold mt-1">ขนาด 18px อ่านง่าย ชัดเจนที่สุด</p>
                  </div>
                  <div className="text-right mt-4">
                    <span className={`font-black ${textSize === 'xlarge' ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'} transition-colors`} style={{ fontSize: '18px' }}>กขค abc</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SUB-TAB 4: DATABASE SCHEMA */}
      {activeSubTab === 'schema' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-3xs overflow-hidden min-h-[600px]">
          <SchemaView />
        </div>
      )}

      {/* SUB-TAB: CITIZENS DATABASE */}
      {activeSubTab === 'citizens' && (
        <div className="space-y-6">
          <div className="bg-white/40 backdrop-blur-3xl p-6 rounded-[2rem] border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] space-y-5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/50 via-white/20 to-blue-50/50 pointer-events-none" />
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl text-white shadow-lg shadow-cyan-500/30">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">ฐานข้อมูลประชาชน / ผู้รับบริการ</h3>
                  <p className="text-sm font-bold text-slate-500 mt-0.5">ประวัติและข้อมูลติดต่อของประชาชนที่เคยทำรายการยืม-คืนอุปกรณ์</p>
                </div>
              </div>
              <div className="w-full sm:w-auto relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-cyan-500 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                </div>
                <input
                  type="text"
                  placeholder="ค้นหาชื่อ, เบอร์โทร, รหัส..."
                  value={citizenSearchTerm}
                  onChange={(e) => setCitizenSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-white/80 border border-slate-200 rounded-xl outline-hidden focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 text-sm font-bold text-slate-700 transition-all shadow-sm placeholder:font-medium placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/50 bg-white/40 shadow-inner relative z-10">
              <table className="w-full text-left text-sm border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-100/80 to-slate-50/80 text-slate-600 font-extrabold border-b border-white">
                    <th className="p-4 rounded-tl-2xl">รหัสบัตรประชาชน</th>
                    <th className="p-4">ชื่อ-นามสกุล</th>
                    <th className="p-4">เบอร์โทรศัพท์</th>
                    <th className="p-4">ที่อยู่</th>
                    <th className="p-4 rounded-tr-2xl">วันที่ยืมล่าสุด</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/60 font-semibold text-slate-700 bg-white/20">
                  {(() => {
                    const filteredCitizens = citizens.filter(c =>
                      (c.firstName?.toLowerCase() || '').includes(citizenSearchTerm.toLowerCase()) ||
                      (c.lastName?.toLowerCase() || '').includes(citizenSearchTerm.toLowerCase()) ||
                      (c.phone || '').includes(citizenSearchTerm) ||
                      (c.citizenId || '').includes(citizenSearchTerm)
                    );

                    if (citizens.length === 0) {
                      return (
                        <tr>
                          <td colSpan={5} className="p-12 text-center text-slate-400 font-bold text-base bg-white/50">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <Users className="w-8 h-8 text-cyan-400 opacity-50" />
                              ยังไม่มีข้อมูลประชาชนในระบบ
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    if (filteredCitizens.length === 0) {
                      return (
                        <tr>
                          <td colSpan={5} className="p-12 text-center text-slate-400 font-bold text-base bg-white/50">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <Users className="w-8 h-8 text-cyan-400 opacity-50" />
                              ไม่พบข้อมูลที่ตรงกับการค้นหา
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return filteredCitizens.map((c, idx) => (
                      <tr key={idx} className="group hover:bg-white/80 transition-all duration-300">
                        <td className="p-4 text-slate-500 font-mono text-base group-hover:text-cyan-600 transition-colors">{c.citizenId || '-'}</td>
                        <td className="p-4 text-slate-800 font-extrabold text-base">{c.title || ''}{c.firstName} {c.lastName || ''}</td>
                        <td className="p-4 font-bold"><span className="flex items-center gap-2 text-slate-600"><Phone className="w-4 h-4 text-slate-400" /> {c.phone || '-'}</span></td>
                        <td className="p-4 max-w-xs truncate text-slate-600" title={c.address}>{c.address || '-'}</td>
                        <td className="p-4 text-slate-500 font-bold">
                          {c.lastBorrowDate
                            ? new Date(c.lastBorrowDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })
                            : '-'}
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========== AUDIT LOG TAB ========== */}
      {isAdmin && activeSubTab === 'audit-log' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-800">📋 ประวัติการกระทำ (Audit Log)</h3>
              <p className="text-xs text-slate-500 mt-0.5">บันทึกทุกการกระทำที่เกิดขึ้นในระบบ — แสดง 200 รายการล่าสุด</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchAuditLogs} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-colors">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" /></svg>
                โหลดอีกครั้ง
              </button>
              <button onClick={handleExportBackup} disabled={backupLoading} className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors disabled:opacity-60">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                {backupLoading ? 'กำลัง Export...' : '💾 Export Backup'}
              </button>

              <input type="file" accept=".json" ref={fileInputRef} onChange={handleImportBackup} className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} disabled={importLoading} className="flex items-center gap-1.5 px-4 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors disabled:opacity-60">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l-5-5-5 5M12 15V3" /></svg>
                {importLoading ? 'กำลัง Import...' : '📥 Import Backup'}
              </button>
            </div>
          </div>
          {auditLoading ? (
            <div className="text-center py-12 text-slate-400 text-sm animate-pulse">กำลังโหลดประวัติ...</div>
          ) : auditLogs.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              <p className="text-sm font-semibold">ยังไม่มีประวัติการกระทำ</p>
              <p className="text-xs mt-1">ประวัติจะเริ่มบันทึกตั้งแต่ตอนนี้เป็นต้นไป</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="p-3 text-left font-bold text-slate-600 whitespace-nowrap">เวลา</th>
                    <th className="p-3 text-left font-bold text-slate-600">การกระทำ</th>
                    <th className="p-3 text-left font-bold text-slate-600">ประเภท</th>
                    <th className="p-3 text-left font-bold text-slate-600">รายการ</th>
                    <th className="p-3 text-left font-bold text-slate-600">ผู้ดำเนินการ</th>
                    <th className="p-3 text-left font-bold text-slate-600">รายละเอียด</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map(log => {
                    const actionColors: Record<string, string> = {
                      CREATE: 'bg-emerald-100 text-emerald-700',
                      UPDATE: 'bg-sky-100 text-sky-700',
                      DELETE: 'bg-rose-100 text-rose-700',
                      RESTORE: 'bg-violet-100 text-violet-700',
                      BACKUP: 'bg-amber-100 text-amber-700'
                    };
                    return (
                      <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-3 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                          {new Date(log.createdAt).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${actionColors[log.action] || 'bg-slate-100 text-slate-600'}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 capitalize">{log.entityType}</td>
                        <td className="p-3 font-semibold text-slate-800 max-w-[150px] truncate" title={log.entityName}>{log.entityName}</td>
                        <td className="p-3 text-slate-600">{log.staffName}</td>
                        <td className="p-3 text-slate-500 max-w-xs truncate" title={log.detail}>{log.detail}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ========== DELETED EQUIPMENT TAB ========== */}
      {isAdmin && activeSubTab === 'deleted-equipment' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-800">♻️ อุปกรณ์ที่ถูกลบไว้ (Soft Delete)</h3>
              <p className="text-xs text-slate-500 mt-0.5">ข้อมูลยังอยู่ใน Database — สามารถกู้คืนกลับมาได้ทุกเมื่อ</p>
            </div>
            <button onClick={fetchDeletedEquipment} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-colors">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" /></svg>
              โหลดอีกครั้ง
            </button>
          </div>
          {deletedEquipment.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
              <p className="text-sm font-semibold">ไม่มีอุปกรณ์ที่ถูกลบไว้</p>
              <p className="text-xs mt-1 text-emerald-500 font-semibold">✅ ข้อมูลทุกอย่างอยู่ครบถ้วน</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-rose-50 border-b border-rose-200">
                    <th className="p-3 text-left font-bold text-slate-600">ชื่ออุปกรณ์</th>
                    <th className="p-3 text-left font-bold text-slate-600">ประเภท</th>
                    <th className="p-3 text-left font-bold text-slate-600">จำนวน</th>
                    <th className="p-3 text-left font-bold text-slate-600">วันที่ลบ</th>
                    <th className="p-3 text-left font-bold text-slate-600">การดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>
                  {deletedEquipment.map(eq => (
                    <tr key={eq.id} className="border-b border-slate-100 hover:bg-rose-50 transition-colors">
                      <td className="p-3 font-bold text-slate-800">{eq.name}</td>
                      <td className="p-3 text-slate-600">{eq.type}</td>
                      <td className="p-3 text-slate-600">{eq.totalQty} ชิ้น</td>
                      <td className="p-3 text-rose-600 font-semibold whitespace-nowrap">
                        {eq.deletedAt ? new Date(eq.deletedAt).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '-'}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => handleRestoreEquipment(eq.id, eq.name)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" /></svg>
                          กู้คืน
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ========== AUTO BACKUPS TAB ========== */}
      {isAdmin && activeSubTab === 'auto-backups' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-800">📂 ระบบสำรองข้อมูลอัตโนมัติ (Auto Backups)</h3>
              <p className="text-xs text-slate-500 mt-0.5">ระบบจะบันทึกข้อมูลทุกเที่ยงคืน และเก็บย้อนหลัง 7 วัน</p>
            </div>
            <button onClick={fetchAutoBackups} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-colors">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" /></svg>
              รีเฟรช
            </button>
          </div>
          {auditLoading ? (
            <div className="text-center py-12 text-slate-400 text-sm animate-pulse">กำลังโหลดข้อมูล...</div>
          ) : autoBackups.length === 0 ? (
            <div className="text-center py-12 bg-slate-50/50 border border-slate-100 rounded-xl">
              <svg className="w-8 h-8 text-slate-300 mx-auto mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
              <p className="text-sm font-bold text-slate-500">ยังไม่มีไฟล์ Backup อัตโนมัติ</p>
              <p className="text-xs mt-1 text-slate-400">ระบบจะสร้างไฟล์แรกให้ตอนเที่ยงคืนนี้</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-emerald-50 border-b border-emerald-200">
                    <th className="p-3 text-left font-bold text-slate-600">ชื่อไฟล์ (Filename)</th>
                    <th className="p-3 text-left font-bold text-slate-600">ขนาดไฟล์</th>
                    <th className="p-3 text-left font-bold text-slate-600">วันที่สร้าง</th>
                    <th className="p-3 text-left font-bold text-slate-600">การดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>
                  {autoBackups.map(file => (
                    <tr key={file.filename} className="border-b border-slate-100 hover:bg-emerald-50 transition-colors">
                      <td className="p-3 font-bold text-slate-800">{file.filename}</td>
                      <td className="p-3 text-slate-600">{(file.size / 1024).toFixed(2)} KB</td>
                      <td className="p-3 text-emerald-600 font-semibold whitespace-nowrap">
                        {new Date(file.createdAt).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => handleRestoreAutoBackup(file.filename)}
                          disabled={importLoading}
                          className="flex items-center gap-1 px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-bold rounded-lg cursor-pointer transition-colors disabled:opacity-50"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l-5-5-5 5M12 15V3" /></svg>
                          {importLoading ? 'กำลังกู้คืน...' : 'กู้คืนข้อมูลนี้'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
