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
  Trash2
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
  colorTone = 'default',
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
  const [currentLayoutStyle, setCurrentLayoutStyle] = useState<'stacked'|'grid'>(printTemplateConfig?.layoutStyle || 'grid');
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

  return (
    <div className="space-y-6">
      
      {/* Visual Identity & Title Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-cs flex flex-col gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Settings className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
            </span>
            <h2 className="text-lg font-black text-slate-900">
              {isAdmin ? 'แผงตั้งค่าและจัดการระบบงานสำหรับแอดมิน' : 'ตั้งค่าการแสดงผลและผู้เข้าถึง'}
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            {isAdmin ? 'สิทธิแอดมินสูงสุดในการปรับแต่งและควบคุมระบบ' : 'ปรับเปลี่ยนการแสดงผลและตั้งค่าส่วนตัว'}
          </p>
        </div>
        
        {/* Simple Switcher Tabs */}
        <div 
          className="gap-1.5 p-1.5 bg-slate-100/80 rounded-xl border border-slate-200/40 w-full shrink-0"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}
        >
          {isAdmin && (
            <>
              <button
                onClick={() => setActiveSubTab('users')}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'users'
                    ? 'bg-white text-indigo-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="w-5 h-5" />
                บัญชีพนักงาน ({users.filter(u => u.role !== 'borrower').length})
              </button>
              <button
                onClick={() => setActiveSubTab('citizens')}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'citizens'
                    ? 'bg-white text-indigo-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <UserCheck className="w-5 h-5" />
                ฐานข้อมูลประชาชน
              </button>
              <button
                onClick={() => setActiveSubTab('branding')}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'branding'
                    ? 'bg-white text-indigo-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Settings2 className="w-5 h-5" />
                ระบบและแบบฟอร์มสัญญา
              </button>
              <button
                onClick={() => setActiveSubTab('print-template')}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'print-template'
                    ? 'bg-white text-indigo-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Edit3 className="w-5 h-5" />
                รูปแบบฟอร์มใบพิมพ์
              </button>
              <button
                onClick={() => setActiveSubTab('menu-permissions')}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'menu-permissions'
                    ? 'bg-white text-violet-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Eye className="w-5 h-5" />
                สิทธิ์เมนู
              </button>
              <button
                onClick={() => { setActiveSubTab('audit-log'); fetchAuditLogs(); }}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'audit-log'
                    ? 'bg-white text-amber-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                ประวัติกระทำ
              </button>
              <button
                onClick={() => { setActiveSubTab('deleted-equipment'); fetchDeletedEquipment(); }}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'deleted-equipment'
                    ? 'bg-white text-rose-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
                อุปกรณ์ถูกลบ
              </button>
              <button
                onClick={() => { setActiveSubTab('auto-backups'); fetchAutoBackups(); }}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'auto-backups'
                    ? 'bg-white text-emerald-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                Auto Backups
              </button>
              <button
                onClick={() => setActiveSubTab('telegram')}
                className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                  activeSubTab === 'telegram'
                    ? 'bg-white text-blue-500 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                Telegram
              </button>
            </>
          )}
          <button
            onClick={() => setActiveSubTab('appearance')}
            className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
              activeSubTab === 'appearance'
                ? 'bg-white text-indigo-700 shadow-sm font-extrabold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Palette className="w-5 h-5" />
            การแสดงผล
          </button>
          {/* isAdmin && (
            <button
              onClick={() => setActiveSubTab('schema')}
              className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold rounded-lg cursor-pointer transition-all text-center break-words h-full w-full ${
                activeSubTab === 'schema'
                  ? 'bg-white text-indigo-700 shadow-sm font-extrabold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Database className="w-5 h-5" />
              โครงสร้างฐานข้อมูล
            </button>
          ) */}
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
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-md font-bold text-slate-800">รายชื่อผู้ใช้งานระบบเวิร์คโฟล์วรพ.</h3>
                <p className="text-xs text-slate-400">แก้ไขบทบาทหน้าที่ ระงับสิทธิ์ชั่วคราว หรือลงทะเบียนผู้ใช้งานใหม่เข้าระบบ</p>
              </div>
              <button
                onClick={handleOpenAddForm}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-2xs transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                เพิ่มสิทธิ์ผู้ใช้งานใหม่
              </button>
            </div>

            {/* Users list table layout */}
            <div className="overflow-x-auto rounded-xl border border-slate-150">
              <table className="w-full text-left text-sm border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/70 text-slate-500 font-bold border-b border-slate-200/60">
                    <th className="p-3">รหัสผู้ใช้ / บัญชี</th>
                    <th className="p-3">ชื่อ-นามสกุล</th>
                    <th className="p-3">ผู้สวมบทบาท</th>
                    <th className="p-3">เบอร์โทรศัพท์ / บัตรประชาชน</th>
                    <th className="p-3 text-center">สถานะ</th>
                    <th className="p-3 text-right">การจัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                        กำลังเรียกประมวลผลรายชื่อจากระบบ คลังข้อมูล...
                      </td>
                    </tr>
                  ) : (
                    users.filter(u => u.role !== 'borrower').map((u) => (
                      <tr 
                        key={u.id} 
                        className={`hover:bg-slate-50/50 transition-colors ${u.disabled ? 'bg-slate-50/30 text-slate-400' : ''}`}
                      >
                        <td className="p-3">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-mono text-slate-800 font-black text-base">{u.id}</span>
                            <span className="text-xs text-slate-400 font-bold">@{u.username}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className={u.disabled ? 'line-through text-slate-400' : 'text-slate-800 font-bold'}>
                            {u.name}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className={`px-3 py-1 whitespace-nowrap text-xs font-bold rounded-full border ${getRoleColor(u.role)}`}>
                            {getRoleLabel(u.role)}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="space-y-0.5 text-slate-500 text-xs">
                            <p className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-400" /> {u.phone}</p>
                            {u.citizenId && (
                              <p className="flex items-center gap-1"><CreditCard className="w-3.5 h-3.5 text-slate-400" /> {u.citizenId}</p>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          {u.disabled ? (
                            <span className="inline-flex px-2.5 py-1 whitespace-nowrap text-xs bg-red-50 text-red-600 rounded-md font-bold border border-red-200">
                              🚫 ปิดการใช้งาน
                            </span>
                          ) : (
                            <span className="inline-flex px-2.5 py-1 whitespace-nowrap text-xs bg-sky-50 text-sky-700 rounded-md font-bold border border-sky-200">
                              🔵 ใช้งานปกติ
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEditForm(u)}
                              className="p-1.5 hover:bg-slate-200 text-slate-500 rounded-lg cursor-pointer transition-colors"
                              title="แก้ไขสิทธิ์ / ข้อมูลทั่วไป"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleToggleUserStatus(u)}
                              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                                u.disabled 
                                  ? 'hover:bg-sky-50 text-sky-600' 
                                  : 'hover:bg-rose-50 text-rose-600'
                              }`}
                              title={u.disabled ? 'กู้คืนสิทธิการใช้งาน' : 'ระงับสิทธิการใช้งานชั่วคราว'}
                            >
                              {u.disabled ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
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
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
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
        const MENUS: { id: MenuId; label: string; icon: string; description: string }[] = [
          { id: 'dashboard',    label: 'แดชบอร์ด',       icon: '📊', description: 'หน้าสรุปภาพรวมระบบ' },
          { id: 'inventory',    label: 'คลังอุปกรณ์',     icon: '📦', description: 'จัดการรายการอุปกรณ์' },
          { id: 'borrow-form',  label: 'ยืมอุปกรณ์',      icon: '📝', description: 'ฟอร์มทำสัญญายืม' },
          { id: 'return-form',  label: 'คืนอุปกรณ์',      icon: '↩️', description: 'ฟอร์มรับคืนอุปกรณ์' },
          { id: 'borrow-ledger',label: 'ทะเบียนยืม-คืน', icon: '📋', description: 'บันทึกรายการทั้งหมด' },
          { id: 'finance',      label: 'การเงิน/มัดจำ',   icon: '💰', description: 'รับ-คืนเงินมัดจำ' },
          { id: 'reports',      label: 'รายงานสถิติ',      icon: '📈', description: 'กราฟและรายงาน' },
          { id: 'settings',     label: 'ตั้งค่าระบบ',      icon: '⚙️', description: 'บังคับเปิดเสมอ' },
        ];

        const ROLES: { id: Exclude<UserRole, 'admin' | 'citizen'>; label: string; color: string; bg: string }[] = [
          { id: 'pr',       label: 'ประชาสัมพันธ์', color: 'text-indigo-700', bg: 'bg-indigo-50' },
          { id: 'staff',    label: 'เจ้าหน้าที่',   color: 'text-sky-700',    bg: 'bg-sky-50' },
          { id: 'finance',  label: 'การเงิน',        color: 'text-cyan-700',   bg: 'bg-cyan-50' },
          { id: 'borrower', label: 'ผู้ยืม',         color: 'text-sky-700',  bg: 'bg-sky-50' },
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
          <div className="space-y-5">
            {/* Header */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-violet-50 text-violet-600 rounded-lg">
                      <Eye className="w-4 h-4" />
                    </span>
                    <h3 className="text-md font-bold text-slate-800">กำหนดสิทธิ์การเข้าถึงเมนู (Role Menu Access)</h3>
                  </div>
                  <p className="text-xs text-slate-400">
                    Admin เห็นทุกเมนูเสมอ · ⚙️ ตั้งค่าระบบ บังคับเปิดให้ทุกตำแหน่ง
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    รีเซ็ตค่าเริ่มต้น
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={permSaveLoading}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white transition-colors cursor-pointer shadow-sm"
                  >
                    {permSaveLoading ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : permSaveSuccess ? (
                      <CheckCircle className="w-3.5 h-3.5" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    {permSaveSuccess ? 'บันทึกสำเร็จ!' : permSaveLoading ? 'กำลังบันทึก...' : 'บันทึกสิทธิ์'}
                  </button>
                </div>
              </div>

              {/* Permission Matrix Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200/80">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-4 py-3 text-left font-bold text-slate-600 w-48">
                        เมนู
                      </th>
                      {ROLES.map(role => (
                        <th key={role.id} className="px-3 py-3 text-center font-bold text-slate-600">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${role.bg} ${role.color} border-current/20`}>
                            {role.label}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {MENUS.map(menu => {
                      const isForced = ALWAYS_VISIBLE_MENUS.includes(menu.id);
                      return (
                        <tr
                          key={menu.id}
                          className={`transition-colors ${isForced ? 'bg-slate-50/60' : 'hover:bg-violet-50/30'}`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="text-base">{menu.icon}</span>
                              <div>
                                <p className="font-bold text-slate-700">{menu.label}</p>
                                <p className="text-[10px] text-slate-400">{menu.description}</p>
                              </div>
                              {isForced && (
                                <span className="ml-auto text-[9px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded font-bold">
                                  บังคับ
                                </span>
                              )}
                            </div>
                          </td>
                          {ROLES.map(role => {
                            const checked = isForced || (localPermissions[role.id] ?? []).includes(menu.id);
                            return (
                              <td key={role.id} className="px-3 py-3 text-center">
                                {isForced ? (
                                  <div className="flex justify-center">
                                    <div className="w-5 h-5 rounded-md bg-slate-300 flex items-center justify-center" title="บังคับเปิดเสมอ">
                                      <span className="text-slate-500 text-[10px]">🔒</span>
                                    </div>
                                  </div>
                                ) : (
                                  <label className="relative flex justify-center cursor-pointer group">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleMenu(role.id, menu.id)}
                                      className="sr-only peer"
                                      id={`perm-${role.id}-${menu.id}`}
                                    />
                                    {/* Custom toggle switch */}
                                    <div className={`
                                      w-11 h-6 rounded-full transition-all duration-200 relative
                                      ${checked
                                        ? 'bg-violet-500 shadow-[0_0_0_3px_rgba(139,92,246,0.15)]'
                                        : 'bg-slate-200 group-hover:bg-slate-300'
                                      }
                                    `}>
                                      <div className={`
                                        absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200
                                        ${checked ? 'left-6' : 'left-1'}
                                      `} />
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
              <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-400 font-medium">
                <div className="flex items-center gap-1.5">
                  <div className="w-7 h-4 rounded-full bg-violet-500 relative">
                    <div className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-white shadow-sm" />
                  </div>
                  <span>เปิดใช้งาน — ตำแหน่งนั้นเห็นเมนูนี้</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-7 h-4 rounded-full bg-slate-200 relative">
                    <div className="absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white shadow-sm" />
                  </div>
                  <span>ปิด — ตำแหน่งนั้นไม่เห็นเมนูนี้</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>🔒</span>
                  <span>บังคับเปิดเสมอ — ไม่สามารถปิดได้</span>
                </div>
              </div>
            </div>

            {/* Role Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ROLES.map(role => {
                const allowed = (localPermissions[role.id] ?? []).filter(m => !ALWAYS_VISIBLE_MENUS.includes(m));
                const allMenusCount = MENUS.filter(m => !ALWAYS_VISIBLE_MENUS.includes(m.id)).length;
                return (
                  <div key={role.id} className={`rounded-2xl border p-4 space-y-3 ${role.bg} border-current/10`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-extrabold ${role.color}`}>{role.label}</span>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold bg-white/60 ${role.color}`}>
                        {allowed.length}/{allMenusCount} เมนู
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {MENUS.filter(m => (localPermissions[role.id] ?? []).includes(m.id)).map(m => (
                        <span key={m.id} className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/70 rounded-lg text-[10px] font-semibold text-slate-700 border border-white/40">
                          {m.icon} {m.label}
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

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-6">
          <div>
            <h3 className="text-md font-bold text-slate-800">ตั้งค่า ชื่อหน่วยงาน และ เลือกเปลี่ยนโลโก้</h3>
            <p className="text-xs text-slate-400">ระบุชื่อเรียกของหน่วยงานของส่วนงานและเปลี่ยนสัญลักษณ์ภาพที่จะใช้ป้ายหลักทางด้านหัวตัวแอปพลิเคชัน</p>
          </div>

          <form onSubmit={handleSaveBranding} className="space-y-6 max-w-2xl">
            <div className="space-y-4 text-xs font-semibold">
              {/* App / Title naming */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">
                  ชื่อศูนย์บริการหลัก (App / Hospital Service Name) *
                </label>
                <input
                  type="text"
                  required
                  value={currentSystemName}
                  onChange={(e) => setCurrentSystemName(e.target.value)}
                  placeholder="เช่น ศูนย์ยืม-คืน"
                  className="w-full p-3 font-bold text-slate-800 bg-slate-50 border border-slate-250 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors"
                />
              </div>

              {/* Sub Title naming */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">
                  ชื่อหน่วยงานรอง (Sub Title / Location) *
                </label>
                <input
                  type="text"
                  required
                  value={currentSystemSubName}
                  onChange={(e) => setCurrentSystemSubName(e.target.value)}
                  placeholder="เช่น รพ.ด่านซ้าย จ.เลย"
                  className="w-full p-3 font-bold text-slate-800 bg-slate-50 border border-slate-250 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors"
                />
              </div>

              {/* Organization Address */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">
                  ที่อยู่ และเบอร์โทรศัพท์สำหรับติดต่อ (Address & Contact) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={currentOrgAddress}
                  onChange={(e) => setCurrentOrgAddress(e.target.value)}
                  placeholder="เช่น เลขที่ 99 ม.1 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120 | โทร 042-891-234"
                  className="w-full p-3 font-bold text-slate-800 bg-slate-50 border border-slate-250 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors resize-none"
                />
              </div>

              {/* Logo icon upload */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-600">
                  อัปโหลดรูปภาพโลโก้แบรนด์ระบบงาน (System Logo Upload)
                </label>
                <div className="flex items-center gap-4">
                  <div className="shrink-0 w-16 h-16 rounded-xl border border-slate-200 overflow-hidden bg-white flex items-center justify-center">
                    {currentSystemLogo.startsWith('http') || currentSystemLogo.startsWith('data:') ? (
                      <img src={currentSystemLogo} alt="Preview" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-2xl">{currentSystemLogo}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors w-max shadow-2xs">
                      <span className="text-xs font-bold text-slate-700">เลือกไฟล์รูปภาพ (PNG, JPG)</span>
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
                    <p className="text-[10px] text-slate-400 mt-1.5 font-medium">แนะนำขนาด 128x128 พิกเซล สัดส่วน 1:1 พื้นหลังโปร่งใส (PNG)</p>
                  </div>
                </div>
              </div>

              {/* Organization Coordinates Setting */}
              <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                <div className="flex items-center gap-1.5 text-slate-800">
                  <MapPin className="w-4 h-4 text-indigo-500" />
                  <span className="font-extrabold text-xs">กำหนดพิกัดแผนที่ตั้งของหน่วยงาน/ศูนย์บริการ (Organization GPS Coordinates)</span>
                </div>
                <p className="text-[11px] text-slate-400 font-semibold leading-normal">
                  กำหนดจุดพิกัดจริงของหน่วยงาน เพื่อตั้งเป็นศูนย์กลางหลักบน Google Maps แสดงตำแหน่งที่ยืมอุปกรณ์ทางการแพทย์
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="block font-bold text-slate-505 text-slate-550 text-slate-500">พิกัดละติจูด (Latitude) *</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={currentOrgLatitude}
                      onChange={(e) => setCurrentOrgLatitude(parseFloat(e.target.value) || 0)}
                      placeholder="เช่น 17.272183"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-indigo-455 focus:border-indigo-400 font-bold transition-colors"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-bold text-slate-505 text-slate-550 text-slate-500">พิกัดลองจิจูด (Longitude) *</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={currentOrgLongitude}
                      onChange={(e) => setCurrentOrgLongitude(parseFloat(e.target.value) || 0)}
                      placeholder="เช่น 101.127814"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-indigo-455 focus:border-indigo-400 font-bold transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Paper Size Setting */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">
                  ขนาดกระดาษแบบฟอร์มเอกสาร (Paper Size) *
                </label>
                <select
                  value={currentPaperSize}
                  onChange={(e) => setCurrentPaperSize(e.target.value)}
                  className="w-full p-3 font-bold text-slate-850 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors text-xs"
                >
                  <option value="A4">A4 (ขนาดมาตรฐาน - 210 x 297 มม.)</option>
                  <option value="A5">A5 (ครึ่งขนาด A4 - 148 x 210 มม.)</option>
                  <option value="Letter">Letter (มาตรฐานสากล - 8.5 x 11 นิ้ว)</option>
                </select>
              </div>

              {/* Contract content terms editable text field */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-600">
                  ข้อความเงื่อนไขสัญญาในแบบฟอร์มสัญญายืมคืนอุปกรณ์โรงพยาบาลสมเด็จพระยุพราชด่านซ้าย *
                </label>
                <textarea
                  rows={6}
                  required
                  value={currentContractTerms}
                  onChange={(e) => setCurrentContractTerms(e.target.value)}
                  placeholder="ระบุข้อความ/เงื่อนไขของสัญญาที่จะให้พิมพ์ปรากฏในส่วนท้ายของเอกสารสัญญายืมต่อ..."
                  className="w-full p-3 font-bold text-slate-850 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors text-xs whitespace-pre-wrap leading-relaxed resize-none"
                />
              </div>

              {/* Login Page Customization */}
              <div className="pt-4 mt-6 border-t border-slate-200 space-y-4">
                <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  ปรับแต่งหน้า Login
                </h4>
                
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-600">
                    อัพโหลดรูปภาพพื้นหลังหน้า Login
                  </label>
                  <label className="flex items-center justify-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors w-full">
                    <span className="text-xs font-bold text-slate-600">เลือกไฟล์รูปภาพ (PNG, JPG)</span>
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
                    <div className="mt-2 text-[10px] text-green-600 font-bold flex items-center gap-1">
                      <span>✓ อัพโหลดรูปภาพพร้อมใช้งานแล้ว</span>
                      <button type="button" onClick={() => setCurrentLoginFeatureImage('')} className="text-rose-500 hover:underline ml-2">ลบรูป</button>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-400 font-semibold">เว้นว่างไว้เพื่อใช้รูปภาพค่าเริ่มต้น</p>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-600">
                    ข้อความโปรโมทหน้า Login (รองรับ HTML)
                  </label>
                  <textarea
                    rows={3}
                    value={currentLoginFeatureText}
                    onChange={(e) => setCurrentLoginFeatureText(e.target.value)}
                    placeholder="Be a Part of<br/>Something <b>Beautiful</b>"
                    className="w-full p-3 font-bold text-slate-850 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-indigo-400 focus:bg-white transition-colors text-xs whitespace-pre-wrap leading-relaxed resize-none"
                  />
                  <p className="text-[10px] text-slate-400 font-semibold">สามารถใช้แท็ก &lt;br/&gt; เพื่อขึ้นบรรทัดใหม่ และ &lt;b&gt; เพื่อทำตัวหนาได้</p>
                </div>
              </div>

              {/* Real-time Preview Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300 space-y-2">
                <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">ภาพแสดงตัวอย่างบนแถบส่วนหัวจริง</p>
                
                <div className="p-3 bg-white border border-slate-150 rounded-xl flex items-center gap-3">
                  <div className="w-10 h-10 bg-sky-50 text-sky-600 rounded-xl overflow-hidden flex items-center justify-center border border-sky-100 text-xl font-bold">
                    {currentSystemLogo.startsWith('http') || currentSystemLogo.startsWith('data:') ? (
                      <img src={currentSystemLogo} alt="Preview" className="w-full h-full object-contain" />
                    ) : (
                      currentSystemLogo
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{currentSystemName}</h4>
                    <p className="text-[9px] text-slate-400 font-bold">{currentSystemSubName}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                บันทึกการตั้งค่าแบรนด์ระบบ
              </button>
            </div>
          </form>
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
                  onChange={(e) => setCurrentLayoutStyle(e.target.value as 'grid'|'stacked')}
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
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-6 animate-fadeIn">
          <div>
            <h3 className="text-md font-bold text-slate-800">การแสดงผล (Appearance) และโหมดผู้สูงอายุ</h3>
            <p className="text-xs text-slate-400">ปรับเปลี่ยนโทนสีของระบบเพื่อความสบายตา และขยายขนาดตัวอักษรเพื่อผู้สูงอายุ</p>
          </div>

          <div className="space-y-6 max-w-3xl">
            {/* Color Tone Selection */}
            <div className="space-y-3">
              <label className="block font-bold text-slate-600 text-sm">
                1. โทนสีของระบบ (Color Theme)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Default Tone */}
                <div 
                  onClick={() => onColorToneChange?.('default')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${colorTone === 'default' ? 'border-[#0284C7] bg-[#f0f9ff]' : 'border-slate-200 hover:border-[#0284C7]'}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0284c7] to-[#0f172a]"></div>
                    <span className="font-bold text-slate-800 text-sm">เรขาคณิต (Default)</span>
                  </div>
                  <p className="text-xs text-slate-500">ตีมพื้นฐาน รูปทรงเรขาคณิตล้ำสมัย</p>
                </div>
                {/* Soft Blue */}
                <div 
                  onClick={() => onColorToneChange?.('soft-blue')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${colorTone === 'soft-blue' ? 'border-sky-500 bg-sky-50' : 'border-slate-200 hover:border-sky-500'}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-6 h-6 rounded-full bg-sky-500"></div>
                    <span className="font-bold text-slate-800 text-sm">ฟ้าละมุน (Soft Blue)</span>
                  </div>
                  <p className="text-xs text-slate-500">สีฟ้าสบายตา เหมาะสำหรับหน้าจอคลินิก</p>
                </div>
                {/* Soft Green -> Forest */}
                <div 
                  onClick={() => onColorToneChange?.('soft-green')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${colorTone === 'soft-green' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-emerald-500'}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-500 to-emerald-900 shadow-sm"></div>
                    <span className="font-bold text-slate-800 text-sm">ป่าไม้ (Forest)</span>
                  </div>
                  <p className="text-xs text-slate-500">ธรรมชาติ ป่าไม้เขียวขจี และหิ่งห้อย</p>
                </div>
                {/* Glassmorphism */}
                <div 
                  onClick={() => onColorToneChange?.('glass')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${colorTone === 'glass' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-500'}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 shadow-sm"></div>
                    <span className="font-bold text-slate-800 text-sm">ใต้น้ำ (Underwater)</span>
                  </div>
                  <p className="text-xs text-slate-500">บรรยากาศใต้น้ำพร้อมฝูงปลาและฟองอากาศ</p>
                </div>
                {/* Sakura */}
                <div 
                  onClick={() => onColorToneChange?.('sakura')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${colorTone === 'sakura' ? 'border-pink-400 bg-pink-50' : 'border-slate-200 hover:border-pink-400'}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-300 to-rose-400 shadow-sm"></div>
                    <span className="font-bold text-slate-800 text-sm">ซากุระ (Sakura)</span>
                  </div>
                  <p className="text-xs text-slate-500">ซากุระร่วงหล่น โทนสีชมพู</p>
                </div>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Text Size Selection */}
            <div className="space-y-3">
              <label className="block font-bold text-slate-600 text-sm">
                2. ขนาดตัวอักษรสำหรับผู้สูงอายุ (Elderly Text Size)
              </label>
              <div className="grid grid-cols-1 gap-3">
                {/* Normal */}
                <div 
                  onClick={() => onTextSizeChange?.('normal')}
                  className={`p-4 rounded-xl border-2 cursor-pointer flex items-center justify-between transition-all ${textSize === 'normal' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-400'}`}
                >
                  <div>
                    <span className="font-bold text-slate-800 text-sm">ระดับที่ 1: ปกติ (Normal)</span>
                    <p className="text-xs text-slate-500">ขนาดหน้าจอเริ่มต้น 14px เหมาะสำหรับผู้ใช้งานทั่วไป</p>
                  </div>
                  <span className="font-bold text-slate-800" style={{fontSize: '14px'}}>กขค abc</span>
                </div>
                {/* Large */}
                <div 
                  onClick={() => onTextSizeChange?.('large')}
                  className={`p-4 rounded-xl border-2 cursor-pointer flex items-center justify-between transition-all ${textSize === 'large' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-400'}`}
                >
                  <div>
                    <span className="font-bold text-slate-800 text-sm">ระดับที่ 2: ใหญ่ (Large)</span>
                    <p className="text-xs text-slate-500">ขนาดหน้าจอ 16px สำหรับผู้สูงอายุเริ่มต้น</p>
                  </div>
                  <span className="font-bold text-slate-800" style={{fontSize: '16px'}}>กขค abc</span>
                </div>
                {/* Extra Large */}
                <div 
                  onClick={() => onTextSizeChange?.('xlarge')}
                  className={`p-4 rounded-xl border-2 cursor-pointer flex items-center justify-between transition-all ${textSize === 'xlarge' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-400'}`}
                >
                  <div>
                    <span className="font-bold text-slate-800 text-sm">ระดับที่ 3: ใหญ่พิเศษ (Extra Large)</span>
                    <p className="text-xs text-slate-500">ขนาดหน้าจอ 18px อ่านง่าย ชัดเจนที่สุด</p>
                  </div>
                  <span className="font-bold text-slate-800" style={{fontSize: '18px'}}>กขค abc</span>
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
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-md font-bold text-slate-800">ฐานข้อมูลประชาชน / ผู้รับบริการ</h3>
                <p className="text-xs text-slate-400">ประวัติและข้อมูลติดต่อของประชาชนที่เคยทำรายการยืม-คืนอุปกรณ์</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-150">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 text-slate-500 font-bold border-b border-slate-200/60">
                    <th className="p-3">รหัสบัตรประชาชน</th>
                    <th className="p-3">ชื่อ-นามสกุล</th>
                    <th className="p-3">เบอร์โทรศัพท์</th>
                    <th className="p-3">ที่อยู่</th>
                    <th className="p-3">วันที่ยืมล่าสุด</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                  {citizens.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400 italic">
                        ยังไม่มีข้อมูลประชาชนในระบบ
                      </td>
                    </tr>
                  ) : (
                    citizens.map((c, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 text-slate-500">{c.citizenId || '-'}</td>
                        <td className="p-3 text-slate-800 font-bold">{c.title || ''}{c.firstName} {c.lastName || ''}</td>
                        <td className="p-3">{c.phone || '-'}</td>
                        <td className="p-3 max-w-xs truncate" title={c.address}>{c.address || '-'}</td>
                        <td className="p-3 text-slate-500">{c.lastBorrowDate}</td>
                      </tr>
                    ))
                  )}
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
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
                โหลดอีกครั้ง
              </button>
              <button onClick={handleExportBackup} disabled={backupLoading} className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors disabled:opacity-60">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                {backupLoading ? 'กำลัง Export...' : '💾 Export Backup'}
              </button>
              
              <input type="file" accept=".json" ref={fileInputRef} onChange={handleImportBackup} className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} disabled={importLoading} className="flex items-center gap-1.5 px-4 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors disabled:opacity-60">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l-5-5-5 5M12 15V3"/></svg>
                {importLoading ? 'กำลัง Import...' : '📥 Import Backup'}
              </button>
            </div>
          </div>
          {auditLoading ? (
            <div className="text-center py-12 text-slate-400 text-sm animate-pulse">กำลังโหลดประวัติ...</div>
          ) : auditLogs.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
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
                    const actionColors: Record<string,string> = {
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
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
              โหลดอีกครั้ง
            </button>
          </div>
          {deletedEquipment.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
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
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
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
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
              รีเฟรช
            </button>
          </div>
          {auditLoading ? (
            <div className="text-center py-12 text-slate-400 text-sm animate-pulse">กำลังโหลดข้อมูล...</div>
          ) : autoBackups.length === 0 ? (
            <div className="text-center py-12 bg-slate-50/50 border border-slate-100 rounded-xl">
              <svg className="w-8 h-8 text-slate-300 mx-auto mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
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
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l-5-5-5 5M12 15V3"/></svg>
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
