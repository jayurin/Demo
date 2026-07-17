/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  HeartPulse,
  Layers,
  Coins,
  RotateCcw,
  Activity,
  FileText,
  UserSquare2,
  BarChart4,
  RefreshCw,
  Database,
  ArrowRightLeft,
  Settings,
  PlusCircle,
  Sun,
  Moon,
  Menu,
  X,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Megaphone,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info
} from 'lucide-react';

import {
  User,
  Equipment,
  BorrowTransaction,
  PaymentTransaction,
  SystemStats,
  UserRole,
  MenuId,
  RoleMenuPermissions,
  DEFAULT_ROLE_PERMISSIONS,
  ALWAYS_VISIBLE_MENUS,
  Announcement
} from './types';

import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import BorrowForm from './components/BorrowForm';
import ReturnForm from './components/ReturnForm';
import FinanceWindow from './components/FinanceWindow';
import ReportsView from './components/ReportsView';
import PrintDocument from './components/PrintDocument';
import SettingsView from './components/Settings';
import BorrowLedger from './components/BorrowLedger';
import LoginView from './components/LoginView';
import ProfileView from './components/ProfileView';
import AnnouncementsView from './components/AnnouncementsView';

export interface PrintTemplateConfig {
  layoutStyle: 'stacked' | 'grid';
  showIcons: boolean;
  borrowerTitle: string;
  patientTitle: string;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return {
      id: '',
      username: '',
      name: 'ผู้เยี่ยมชม',
      role: 'citizen',
      phone: ''
    };
  });
  const originalUserRole = (() => {
    try {
      const saved = localStorage.getItem('currentUser');
      return saved ? JSON.parse(saved).role : 'user';
    } catch (e) { return 'user'; }
  })();

  // Global Lists States
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [transactions, setTransactions] = useState<BorrowTransaction[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<SystemStats>({
    totalEquipment: 0,
    availableEquipment: 0,
    borrowedEquipment: 0,
    repairEquipment: 0,
    pendingPaymentCount: 0,
    approachingDueCount: 0,
    revenueDeposit: 0,
    revenueFines: 0
  });

  // Branding Settings States
  const [systemName, setSystemName] = useState('มูลนิธิโรงพยาบาลสมเด็จพระยุพราช');
  const [systemSubName, setSystemSubName] = useState('ศูนย์ยืม-คืนอุปกรณ์ทางการแพทย์ สาขาด่านซ้าย');
  const [systemLogo, setSystemLogo] = useState('');
  const [contractTerms, setContractTerms] = useState(`1. ผู้ยืมต้องหมั่นดูแลทำความสะอาดอุปกรณ์ให้อยู่ในสภาพพร้อมใช้งานเสมอ และระวังรักษาความเสียหาย
2. กรณีส่งคืนหลังจากวันครบกำหนด หรืออุปกรณ์ชำรุดเสียหาย โรงพยาบาลจะพิจารณาหักค่าปรับตามสมควรจากเงินค่ามัดจำ
3. ห้ามผู้ยืมนำอุปกรณ์นี้ไปจำหน่าย ให้ผู้อื่นยืมต่อ หรือใช้ในเชิงพาณิชย์เป็นเด็ดขาด
4. เมื่อได้รับการแจ้งเตือนก่อนวันหมดความยืม 7 วัน ผู้ยืมสามารถแจ้งความประสงค์ขยายสัญญาที่ศูนย์ยืมคืนฯ`);
  const [paperSize, setPaperSize] = useState('A4');
  const [orgLatitude, setOrgLatitude] = useState(17.272183);
  const [orgLongitude, setOrgLongitude] = useState(101.127814);
  const [orgAddress, setOrgAddress] = useState('เลขที่ 99 ม.1 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120 | โทร 042-891-234');
  const [loginFeatureImage, setLoginFeatureImage] = useState('');
  const [loginFeatureText, setLoginFeatureText] = useState('Be a Part of<br/>Something <b>Beautiful</b>');
  const [dashboardAnnouncements, setDashboardAnnouncements] = useState<Announcement[]>([]);
  const [telegramLink, setTelegramLink] = useState('');
  const [telegramToken, setTelegramToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [envTelegramToken, setEnvTelegramToken] = useState('');
  const [envTelegramChatId, setEnvTelegramChatId] = useState('');

  const [printTemplateConfig, setPrintTemplateConfig] = useState<PrintTemplateConfig>({
    layoutStyle: 'grid',
    showIcons: false,
    borrowerTitle: 'ข้อมูลผู้ยืม (Borrower Details)',
    patientTitle: 'ข้อมูลผู้ป่วยที่ใช้งาน (Patient Status)'
  });

  // Role Menu Permissions State
  const [rolePermissions, setRolePermissions] = useState<RoleMenuPermissions>(() => {
    try {
      const saved = localStorage.getItem('roleMenuPermissions');
      return saved ? { ...DEFAULT_ROLE_PERMISSIONS, ...JSON.parse(saved) } : DEFAULT_ROLE_PERMISSIONS;
    } catch { return DEFAULT_ROLE_PERMISSIONS; }
  });

  // Theme & Layout State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });
  const [colorTone, setColorTone] = useState<string>(() => {
    return localStorage.getItem('colorTone') || 'soft-blue';
  });
  const [textSize, setTextSize] = useState<string>(() => {
    return localStorage.getItem('textSize') || 'normal';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);



  interface Toast {
    id: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
  }
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.remove('tone-soft-blue', 'tone-soft-green');
    if (colorTone !== 'default') {
      document.documentElement.classList.add(`tone-${colorTone}`);
    }
    localStorage.setItem('colorTone', colorTone);
  }, [colorTone]);

  useEffect(() => {
    if (textSize === 'large') {
      document.documentElement.style.fontSize = '16px';
    } else if (textSize === 'xlarge') {
      document.documentElement.style.fontSize = '18px';
    } else {
      document.documentElement.style.fontSize = '14px';
    }
    localStorage.setItem('textSize', textSize);
  }, [textSize]);

  useEffect(() => {
    document.title = `${systemName} - ${systemSubName}`;
  }, [systemName, systemSubName]);

  // UI States
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('currentUser') ? 'dashboard' : 'dashboard';
  });

  // Animation State
  const [slideDirection, setSlideDirection] = useState<'left' | 'right' | 'up'>('up');
  const [prevTab, setPrevTab] = useState<string>('dashboard');
  const [wizardEditTx, setWizardEditTx] = useState<BorrowTransaction | null>(null);

  useEffect(() => {
    const tabOrder = ['dashboard', 'inventory', 'borrow-form', 'return-form', 'borrow-ledger', 'finance', 'reports', 'schema', 'settings', 'profile'];
    const currentIdx = tabOrder.indexOf(activeTab);
    const prevIdx = tabOrder.indexOf(prevTab);

    if (currentIdx !== -1 && prevIdx !== -1 && currentIdx !== prevIdx) {
      setSlideDirection(currentIdx > prevIdx ? 'right' : 'left');
    }
    setPrevTab(activeTab);
  }, [activeTab]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [liveStatus, setLiveStatus] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  // Real-time online status heartbeat polling
  useEffect(() => {
    if (!currentUser?.id) return;

    const ping = () => fetch('/api/users/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id })
    }).catch(() => { });

    const getOnline = () => fetch('/api/users/online')
      .then(r => r.json())
      .then(data => setOnlineUserIds(data))
      .catch(() => { });

    ping();
    getOnline();

    const intervalId = setInterval(() => {
      ping();
      getOnline();
    }, 5000);

    return () => clearInterval(intervalId);
  }, [currentUser?.id]);

  // Document Print triggers
  const [printDocs, setPrintDocs] = useState<{
    tx: BorrowTransaction;
    type: 'borrow_agreement' | 'return_receipt' | 'deposit_receipt';
  } | null>(null);

  const handlePrintTx = (tx: BorrowTransaction, type: 'borrow_agreement' | 'return_receipt' | 'deposit_receipt') => {
    setPrintDocs({ tx, type });
    if (type === 'borrow_agreement') {
      fetch(`/api/transactions/${tx.id}/notify-print`, { method: 'POST' }).catch(console.error);
    }
  };

  // Sync state functions with Express server
  const loadAllData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      const [resEq, resTx, resPy, resUsers, resStats, resSettings] = await Promise.all([
        fetch('/api/equipment'),
        fetch('/api/transactions'),
        fetch('/api/payments'),
        fetch('/api/users'),
        fetch('/api/stats'),
        fetch('/api/settings')
      ]);

      if (!resEq.ok || !resTx.ok || !resPy.ok || !resUsers.ok || !resStats.ok || !resSettings.ok) {
        throw new Error('การสตรีมพอร์ตข้อมูลจาก Express Server ขัดข้อง');
      }

      const [dataEq, dataTx, dataPy, dataUsers, { stats: calculatedStats }, dataSettings] = await Promise.all([
        resEq.json(),
        resTx.json(),
        resPy.json(),
        resUsers.json(),
        resStats.json(),
        resSettings.json()
      ]);

      setEquipment(dataEq);
      setTransactions(dataTx);
      setPayments(dataPy);
      setUsers(dataUsers);
      setStats(calculatedStats);

      if (dataSettings) {
        if (dataSettings.systemName) setSystemName(dataSettings.systemName);
        if (dataSettings.systemSubName) setSystemSubName(dataSettings.systemSubName);
        if (dataSettings.systemLogo) setSystemLogo(dataSettings.systemLogo);
        if (dataSettings.contractTerms) setContractTerms(dataSettings.contractTerms);
        if (dataSettings.paperSize) setPaperSize(dataSettings.paperSize || 'A4');
        if (dataSettings.orgLatitude !== undefined) setOrgLatitude(Number(dataSettings.orgLatitude));
        if (dataSettings.orgLongitude !== undefined) setOrgLongitude(Number(dataSettings.orgLongitude));
        if (dataSettings.orgAddress !== undefined && dataSettings.orgAddress !== null) setOrgAddress(dataSettings.orgAddress);
        if (dataSettings.loginFeatureImage !== undefined) setLoginFeatureImage(dataSettings.loginFeatureImage);
        if (dataSettings.loginFeatureText !== undefined) setLoginFeatureText(dataSettings.loginFeatureText);
        if (dataSettings.telegramLink !== undefined && dataSettings.telegramLink !== null) setTelegramLink(dataSettings.telegramLink);
        if (dataSettings.telegramToken !== undefined && dataSettings.telegramToken !== null) setTelegramToken(dataSettings.telegramToken);
        if (dataSettings.telegramChatId !== undefined && dataSettings.telegramChatId !== null) setTelegramChatId(dataSettings.telegramChatId);
        if (dataSettings.envTelegramToken !== undefined) setEnvTelegramToken(dataSettings.envTelegramToken);
        if (dataSettings.envTelegramChatId !== undefined) setEnvTelegramChatId(dataSettings.envTelegramChatId);
        if (dataSettings.printTemplateConfig) {
          try {
            setPrintTemplateConfig(JSON.parse(dataSettings.printTemplateConfig));
          } catch (e) {
            console.error("Failed to parse print template config", e);
          }
        }
        if (dataSettings.dashboardAnnouncements) {
          try {
            setDashboardAnnouncements(JSON.parse(dataSettings.dashboardAnnouncements));
          } catch (e) {
            console.error("Failed to parse dashboard announcements", e);
          }
        }
        if (dataSettings.roleMenuPermissions) {
          try {
            const loaded: RoleMenuPermissions = JSON.parse(dataSettings.roleMenuPermissions);
            setRolePermissions({ ...DEFAULT_ROLE_PERMISSIONS, ...loaded });
            localStorage.setItem('roleMenuPermissions', dataSettings.roleMenuPermissions);
          } catch (e) {
            console.error("Failed to parse role menu permissions", e);
          }
        }
      }

    } catch (err: any) {
      console.error(err);
      setErrorMsg('ไม่สามารถติดต่อเซิร์ฟเวอร์หลังบ้านได้: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Real-time SSE subscription
  useEffect(() => {
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let es: EventSource;
    let retryTimeout: ReturnType<typeof setTimeout> | null = null;
    let mounted = true;

    function connect() {
      if (!mounted) return;
      setLiveStatus('connecting');
      es = new EventSource('/api/events');
      es.addEventListener('connected', () => {
        if (!mounted) return;
        setLiveStatus('live');
      });
      es.addEventListener('data_updated', () => {
        if (!mounted) return;
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
          await loadAllData();
          setLastSyncTime(new Date());
        }, 800);
      });
      es.onerror = () => {
        if (!mounted) return;
        setLiveStatus('offline');
        es.close();
        retryTimeout = setTimeout(connect, 5000);
      };
    }

    connect();

    return () => {
      mounted = false;
      if (debounceTimer) clearTimeout(debounceTimer);
      if (retryTimeout) clearTimeout(retryTimeout);
      if (es) es.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddOrUpdateEquipment = async (payload: any) => {
    try {
      const resp = await fetch('/api/equipment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) {
        const errData = await resp.json().catch(() => null);
        throw new Error(errData?.error || 'ไม่สามารถบันทึกข้อมูลอุปกรณ์ลงฐานข้อมูลได้');
      }
      addToast('💾 บันทึกและอัปเดตข้อมูลอุปกรณ์ในคลังสำเร็จ!', 'success');
      await loadAllData();
    } catch (err: any) {
      addToast('เกิดข้อผิดพลาด: ' + err.message, 'error');
    }
  };

  const handleDeleteEquipment = async (id: string) => {
    try {
      const resp = await fetch(`/api/equipment/${id}`, { method: 'DELETE' });
      if (!resp.ok) {
        const errData = await resp.json().catch(() => null);
        throw new Error(errData?.error || 'ไม่สามารถลบชิ้นส่วนอุปกรณ์ได้');
      }
      addToast('🗑️ ลบข้อมูลอุปกรณ์ออกจากคลังเรียบร้อยแล้ว', 'success');
      await loadAllData();
    } catch (err: any) {
      addToast('เกิดข้อผิดพลาดในการลบ: ' + err.message, 'error');
    }
  };

  const handleBorrowSubmit = async (payload: any): Promise<BorrowTransaction | null> => {
    try {
      // If editing an existing transaction, use safe UPDATE (PATCH) instead of delete+create
      const isEdit = !!payload.clearTransactionId;
      const url = isEdit
        ? `/api/transactions/${payload.clearTransactionId}/edit`
        : '/api/transactions/borrow';
      const method = isEdit ? 'PATCH' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) {
        const errJson = await resp.json();
        throw new Error(errJson.error || 'การส่งขอยืมขัดข้องในฝั่งเซิร์ฟเวอร์');
      }
      const data: BorrowTransaction = await resp.json();
      addToast(isEdit ? '✏️ แก้ไขสัญญายืมสำเร็จแล้ว! บันทึกข้อมูลเรียบร้อย' : '📝 ส่งคำขอยืมอุปกรณ์สำเร็จแล้ว! ข้อมูลบันทึกเข้าระบบเรียบร้อย', 'success');
      await loadAllData();
      setWizardEditTx(null);
      return data;
    } catch (err: any) {
      addToast('เกิดข้อผิดพลาด: ' + err.message, 'error');
      return null;
    }
  };


  const handlePayDeposit = async (borrowId: string, paymentMethod: 'cash' | 'transfer', customAmount?: number) => {
    try {
      const resp = await fetch('/api/payments/pay-deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          borrowId,
          paymentMethod,
          customAmount,
          staffId: currentUser.id,
          staffName: currentUser.name
        })
      });
      if (!resp.ok) throw new Error('ไม่สามารถบันทึกใบจ่ายเงินมัดจำ');
      const resData = await resp.json();
      addToast('💵 บันทึกการชำระเงินมัดจำและออกใบเสร็จรับเงินสำเร็จ', 'success');
      await loadAllData();
      setPrintDocs({ tx: resData.transaction, type: 'deposit_receipt' });
    } catch (err: any) {
      addToast('เกิดข้อผิดพลาดในการรับเงิน: ' + err.message, 'error');
    }
  };

  const handleReturnSubmit = async (txId: string, payload: any) => {
    try {
      const resp = await fetch(`/api/transactions/${txId}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) throw new Error('ไม่สามารถทำรายการประเมินสภาพและคืนคลังได้');
      addToast('🔄 ประเมินสภาพและรับอุปกรณ์กลับคืนสู่คลังสำเร็จ!', 'success');
      await loadAllData();
    } catch (err: any) {
      addToast('ข้อผิดพลาดการคืน: ' + err.message, 'error');
    }
  };

  const handleScheduleReturn = async (txId: string, date: string, notes: string) => {
    try {
      const resp = await fetch(`/api/transactions/${txId}/schedule-return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnAppointmentDate: date, returnAppointmentNotes: notes })
      });
      if (!resp.ok) throw new Error('ไม่สามารถบันทึกวันเวลานัดหมายคืนได้');
      addToast('📅 บันทึกการนัดหมาย/การขอส่งคืนอุปกรณ์เรียบร้อยแล้ว!', 'success');
      await loadAllData();
    } catch (err: any) {
      addToast('ข้อผิดพลาดการนัดหมายคืน: ' + err.message, 'error');
    }
  };

  const handleResetDemoData = async () => {
    if (confirm('คุณแน่ใจว่าต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นเวอร์ชันตั้งต้นของโรงพยาบาลด่านซ้ายหรือไม่?')) {
      try {
        const resp = await fetch('/api/reset-demo', { method: 'POST' });
        if (!resp.ok) throw new Error('การรีเซ็ตข้อมูลขัดข้อง');
        alert('คืนสต็อกและข้อมูลจำลองตั้งต้นเรียบร้อยแล้ว!');
        await loadAllData();
        setActiveTab('dashboard');
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const handleRoleChange = (roleName: string) => {
    const selected = users.find(u => u.role === roleName) || users[0];
    if (selected) {
      setCurrentUser(selected);
      if (roleName === 'finance') {
        setActiveTab('finance');
      } else if (roleName === 'borrower') {
        setActiveTab('borrow-form');
      } else {
        setActiveTab('dashboard');
      }
    }
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    // Also update in users list if it exists
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    addToast('✅ บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว', 'success');
  };

  const isTabVisible = (tabId: string): boolean => {
    const menuId = tabId as MenuId;
    // Admin เห็นทุกอย่าง
    if (currentUser.role === 'admin') return true;
    // citizen เห็นแค่ dashboard
    if (currentUser.role === 'citizen') return menuId === 'dashboard';
    // เมนูที่บังคับเปิดเสมอ
    if (ALWAYS_VISIBLE_MENUS.includes(menuId)) return true;
    // อ่านจาก dynamic permissions config
    const role = currentUser.role as Exclude<UserRole, 'admin' | 'citizen'>;
    const allowedMenus = rolePermissions[role] ?? DEFAULT_ROLE_PERMISSIONS[role] ?? [];
    return allowedMenus.includes(menuId);
  };

  const handlePermissionsChange = async (newPerms: RoleMenuPermissions) => {
    setRolePermissions(newPerms);
    localStorage.setItem('roleMenuPermissions', JSON.stringify(newPerms));
    // บันทึกไปยัง server ด้วย
    try {
      await fetch('/api/permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleMenuPermissions: JSON.stringify(newPerms) })
      });
    } catch (e) {
      console.error('Failed to persist role permissions to server', e);
    }
  };

  const isGeometric = colorTone === 'default';
  const isPastelSky = colorTone === 'soft-blue';
  const isUnderwater = colorTone === 'glass';
  const isSakura = colorTone === 'sakura';
  const isForest = colorTone === 'soft-green';
  const isGlass = isGeometric || isPastelSky || isUnderwater || isSakura || isForest;
  const isDarkGlass = isGeometric || isUnderwater || isForest;

  const sidebarBg = isGlass ? 'transparent' : (theme === 'dark' ? '#111110' : '#4A5D73');
  const contentBg = isGlass ? '#FFFFFF' : (theme === 'dark' ? '#111110' : '#F8FAFC');
  const headerBg = isGlass ? 'transparent' : (theme === 'dark' ? '#1C1C1E' : '#4A5D73');
  const headerBorder = isGlass ? (isDarkGlass ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)') : (theme === 'dark' ? '#2C2C2E' : 'rgba(255, 255, 255, 0.1)');
  const textPrimary = isGlass ? '#0F172A' : (theme === 'dark' ? '#EBEBF0' : '#0F172A');
  const textSecondary = isGlass ? '#475569' : (theme === 'dark' ? '#98989E' : '#475569');
  const hoverBg = isGlass ? (isDarkGlass ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.05)') : (theme === 'dark' ? '#2C2C2E' : '#F0F9FF');
  const borderSecondary = isGlass ? (isDarkGlass ? 'rgba(0, 0, 0, 0.1)' : 'rgba(0, 0, 0, 0.05)') : (theme === 'dark' ? '#2C2C2E' : '#FFFFFF');

  const sidebarText = isGlass ? (isDarkGlass ? '#FFFFFF' : '#0F172A') : (theme === 'dark' ? '#EBEBF0' : '#FFFFFF');
  const sidebarTextSecondary = isGlass ? (isDarkGlass ? 'rgba(255,255,255,0.8)' : '#334155') : (theme === 'dark' ? '#98989E' : '#CBD5E1');
  const sidebarHoverBg = isGlass
    ? (isSakura ? 'rgba(244, 114, 182, 0.15)' : isPastelSky ? 'rgba(56, 189, 248, 0.15)' : (isForest ? 'rgba(167, 243, 208, 0.15)' : 'rgba(255, 255, 255, 0.25)'))
    : (theme === 'dark' ? '#2C2C2E' : 'rgba(255, 255, 255, 0.15)');

  const sidebarActiveBg = isGlass
    ? (isSakura ? 'linear-gradient(135deg, rgba(244,114,182,0.8), rgba(251,113,133,0.8))'
      : isPastelSky ? 'rgba(255, 255, 255, 0.95)'
      : isForest ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.7), rgba(5, 150, 105, 0.7))'
        : 'rgba(255, 255, 255, 0.25)')
    : 'rgba(255, 255, 255, 0.2)';
  const sidebarActiveText = isGlass && isPastelSky ? '#0284c7' : '#FFFFFF';

  const sidebarBorderColor = isGlass ? (isDarkGlass ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)') : (theme === 'dark' ? '#2C2C2E' : 'rgba(255, 255, 255, 0.1)');

  const navBtn = (tabId: string, label: string, icon: React.ReactNode) => {
    if (!isTabVisible(tabId)) return null;
    const active = activeTab === tabId;
    return (
      <button
        key={tabId}
        onClick={() => { setActiveTab(tabId); setMobileMenuOpen(false); }}
        className={`flex items-center px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${isSidebarCollapsed ? 'justify-center w-12 mx-auto' : 'gap-3 text-left w-full'}`}
        style={active ? { 
          background: sidebarActiveBg, 
          color: sidebarActiveText,
          boxShadow: active && isPastelSky ? '0 4px 15px rgba(2, 132, 199, 0.15)' : 'none'
        } : { color: sidebarText }}
        onMouseEnter={(e) => { if (!active) e.currentTarget.style.backgroundColor = sidebarHoverBg; }}
        onMouseLeave={(e) => { if (!active) e.currentTarget.style.backgroundColor = 'transparent'; }}
        title={isSidebarCollapsed ? label : undefined}
      >
        {icon}
        {!isSidebarCollapsed && <span className="whitespace-nowrap overflow-hidden">{label}</span>}
      </button>
    );
  };

  const pageTitle: Record<string, string> = {
    dashboard: 'แดชบอร์ด',
    inventory: 'คลังอุปกรณ์',
    'borrow-form': 'ยืมอุปกรณ์',
    'return-form': 'คืนอุปกรณ์',
    'borrow-ledger': 'ทะเบียนยืม-คืน',
    finance: 'การเงิน / มัดจำ',
    reports: 'รายงานสถิติ',
    announcements: 'จัดการประกาศ',
    settings: 'ตั้งค่าระบบ',
    login: 'เข้าสู่ระบบ',
  };

  if (activeTab === 'login') {
    return (
      <div className={`h-screen w-screen overflow-hidden ${theme === 'dark' ? 'dark' : ''} font-sans antialiased`} style={{ backgroundColor: contentBg, color: textPrimary }}>
        <LoginView
          onLogin={(user) => {
            setCurrentUser(user);
            localStorage.setItem('currentUser', JSON.stringify(user));
            addToast(`เข้าสู่ระบบสำเร็จในฐานะ ${user.role}`, 'success');
            setActiveTab('dashboard');
          }}
          onBack={() => setActiveTab('dashboard')}
          systemName={systemName}
          systemLogo={systemLogo}
          loginFeatureImage={loginFeatureImage}
          loginFeatureText={loginFeatureText}
        />
      </div>
    );
  }

  // Bypass sidebar layout for public/citizen view
  if (currentUser.role === 'citizen' && activeTab === 'dashboard') {
    return (
      <div className={`h-screen w-screen overflow-y-auto no-scrollbar ${theme === 'dark' ? 'dark' : ''} font-sans antialiased`} style={{ backgroundColor: contentBg, color: textPrimary }}>
        <Dashboard
          stats={stats}
          transactions={transactions}
          equipment={equipment}
          onNavigateToTab={setActiveTab}
          onSelectTx={() => { }}
          onPayDeposit={() => { }}
          currentUser={currentUser}
          onScheduleReturn={async () => { }}
          announcements={dashboardAnnouncements}
          onRestoreUser={() => {
            const saved = localStorage.getItem('currentUser');
            if (saved) {
              setCurrentUser(JSON.parse(saved));
              setActiveTab('dashboard');
            } else {
              window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
            }
          }}
          systemName={systemName}
          systemSubName={systemSubName}
          systemLogo={systemLogo}
        />
      </div>
    );
  }

  return (
    <div
      className={`h-screen overflow-hidden ${theme === 'dark' ? 'dark' : ''} flex font-sans antialiased relative`}
      style={{ backgroundColor: isGlass ? '#000' : sidebarBg, color: textPrimary }}
    >
      {isPastelSky && (
        <>
          <style>{`
            @keyframes drift {
              0% { transform: translateX(-15vw); opacity: 0; }
              10% { opacity: 0.8; }
              90% { opacity: 0.8; }
              100% { transform: translateX(115vw); opacity: 0; }
            }
            .cloud-puff {
              position: absolute;
              background: radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0.2) 40%, transparent 70%);
              border-radius: 50%;
              filter: blur(12px);
              will-change: transform, opacity;
              animation: drift linear infinite;
              z-index: 0;
            }
          `}</style>
          
          {/* Soft Pastel Sky Background (Slightly deeper/cooler for comfort) */}
          <div className="absolute inset-0 w-full h-full z-0 pointer-events-none" style={{
             background: 'linear-gradient(135deg, #bae6fd 0%, #7dd3fc 45%, #e9d5ff 100%)'
          }}>
            {/* Soft Sun Glow */}
            <div className="absolute top-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-amber-100/40 rounded-full blur-3xl mix-blend-screen"></div>
            
            {/* Fluffy Clouds drifting */}
            <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
              <div className="cloud-puff" style={{ top: '5%', width: '40vw', height: '15vh', animationDuration: '60s', animationDelay: '0s' }} />
              <div className="cloud-puff" style={{ top: '2%', width: '30vw', height: '10vh', animationDuration: '45s', animationDelay: '-15s' }} />
              <div className="cloud-puff" style={{ top: '12%', width: '50vw', height: '20vh', animationDuration: '75s', animationDelay: '-30s' }} />
              <div className="cloud-puff" style={{ top: '8%', width: '35vw', height: '12vh', animationDuration: '55s', animationDelay: '-45s' }} />
              <div className="cloud-puff" style={{ top: '-2%', width: '45vw', height: '18vh', animationDuration: '80s', animationDelay: '-10s' }} />
            </div>

            {/* Faint Mountains & Trees Silhouette */}
            <div className="absolute bottom-0 w-full h-[45vh] overflow-hidden pointer-events-none">
               <svg className="absolute bottom-0 w-full h-full" viewBox="0 0 1200 400" preserveAspectRatio="none">
                 {/* Back Mountain */}
                 <path d="M0 400 L0 200 L250 100 L500 280 L750 80 L1050 250 L1200 150 L1200 400 Z" fill="rgba(168, 85, 247, 0.12)" />
                 {/* Middle Mountain */}
                 <path d="M0 400 L0 280 L320 150 L580 300 L880 120 L1180 320 L1200 290 L1200 400 Z" fill="rgba(147, 51, 234, 0.1)" />
                 {/* Front Rolling Hills */}
                 <path d="M0 400 L0 340 Q 200 300 400 350 T 800 330 T 1200 350 L1200 400 Z" fill="rgba(126, 34, 206, 0.08)" />
                 
                 {/* Pine Trees (Clustered on the hills) */}
                 <g fill="rgba(126, 34, 206, 0.15)">
                   <polygon points="120,310 116,350 124,350" />
                   <polygon points="120,270 110,320 130,320" />
                   <polygon points="145,325 142,355 148,355" />
                   <polygon points="145,295 137,335 153,335" />
                   
                   <polygon points="480,310 475,360 485,360" />
                   <polygon points="480,260 465,325 495,325" />
                   <polygon points="510,330 507,365 513,365" />
                   <polygon points="510,290 500,340 520,340" />

                   <polygon points="850,305 845,345 855,345" />
                   <polygon points="850,260 835,315 865,315" />
                   <polygon points="880,320 877,350 883,350" />
                   <polygon points="880,285 870,330 890,330" />
                   <polygon points="815,330 812,355 818,355" />
                   <polygon points="815,300 808,340 822,340" />

                   <polygon points="1120,315 1115,360 1125,360" />
                   <polygon points="1120,270 1105,325 1135,325" />
                 </g>
               </svg>
            </div>
            
            {/* Subtle Overlay Pattern */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
              mixBlendMode: 'overlay',
              backgroundImage: 'linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }} />
          </div>
        </>
      )}

      {isGeometric && (
        <>
          {/* Deep Midnight Premium Base */}
          <div className="absolute inset-0 w-full h-full z-0 bg-slate-950 pointer-events-none" />

          {/* Premium Glowing Orbs */}
          <div className="absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none" style={{
            background: `
              radial-gradient(1000px circle at 15% 10%, rgba(192, 38, 211, 0.12), transparent 70%),
              radial-gradient(1200px circle at 85% 90%, rgba(56, 189, 248, 0.1), transparent 70%),
              radial-gradient(800px circle at 50% 50%, rgba(139, 92, 246, 0.08), transparent 70%),
              linear-gradient(to bottom right, rgba(15, 23, 42, 0.95), rgba(2, 6, 23, 1), rgba(9, 9, 11, 1))
            `
          }}>
            {/* Soft Ambient Light Rays */}
            <div className="absolute top-[-20%] left-[10%] w-[40%] h-[150%] bg-gradient-to-b from-fuchsia-500/5 to-transparent transform rotate-[25deg]" style={{ mixBlendMode: 'screen' }} />
            <div className="absolute top-[-10%] right-[20%] w-[25%] h-[150%] bg-gradient-to-b from-cyan-400/5 to-transparent transform rotate-[-15deg]" style={{ mixBlendMode: 'screen' }} />
          </div>

          {/* Animated Premium Geometric Shapes */}
          <div className="absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
            <style>{`
              @keyframes slow-spin { 100% { transform: rotate(360deg); } }
              @keyframes float-pulse { 
                0%, 100% { transform: translateY(0) scale(1); opacity: 0.8; } 
                50% { transform: translateY(-20px) scale(1.05); opacity: 1; } 
              }
              .geo-shape {
                position: absolute;
                will-change: transform, opacity;
                animation: float-pulse 10s ease-in-out infinite;
              }
              .geo-shape-inner {
                width: 100%;
                height: 100%;
                will-change: transform;
              }
            `}</style>
            
            <div className="geo-shape top-[12%] left-[8%] w-40 h-40 border-[1.5px] border-fuchsia-500/30 rounded-3xl" style={{ animationDelay: '0s', boxShadow: '0 0 30px rgba(192,38,211,0.1), inset 0 0 20px rgba(192,38,211,0.05)', backgroundColor: 'rgba(192,38,211,0.02)' }}>
              <div className="geo-shape-inner border-[1.5px] border-white/10 rounded-3xl" style={{ animation: 'slow-spin 40s linear infinite' }} />
            </div>
            
            <div className="geo-shape top-[65%] left-[70%] w-56 h-56 border-[1.5px] border-cyan-500/30 rounded-full" style={{ animationDelay: '2s', boxShadow: '0 0 40px rgba(6,182,212,0.1), inset 0 0 20px rgba(6,182,212,0.05)', backgroundColor: 'rgba(6,182,212,0.02)' }}>
              <div className="geo-shape-inner border-[1.5px] border-white/5 rounded-full" style={{ animation: 'slow-spin 50s linear infinite reverse' }} />
            </div>
            
            <div className="geo-shape bottom-[15%] left-[20%] w-24 h-24 border-[1.5px] border-violet-500/30 rounded-xl" style={{ animationDelay: '4s', boxShadow: '0 0 20px rgba(139,92,246,0.1)', backgroundColor: 'rgba(139,92,246,0.02)' }}>
              <div className="geo-shape-inner rounded-xl" style={{ animation: 'slow-spin 60s linear infinite' }} />
            </div>

            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
              mixBlendMode: 'overlay',
              backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
              backgroundSize: '60px 60px'
            }} />
          </div>
        </>
      )}

      {isUnderwater && (
        <>
          <style>{`
            @keyframes floatUp {
              0% { transform: translateY(5vh) translateX(0) scale(0.5); opacity: 0; }
              10% { opacity: 0.6; }
              90% { opacity: 0.4; }
              100% { transform: translateY(-115vh) translateX(30px) scale(1.2); opacity: 0; }
            }
            .god-ray {
              position: absolute;
              top: -10%;
              height: 130%;
              background: linear-gradient(to bottom, rgba(186, 230, 253, 0.15) 0%, rgba(125, 211, 252, 0.05) 40%, transparent 100%);
              transform-origin: top center;
              pointer-events: none;
              mix-blend-mode: screen;
              filter: blur(25px);
            }
            .bubble {
              position: absolute;
              background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4), rgba(255,255,255,0.05) 60%, transparent);
              border: 1px solid rgba(255, 255, 255, 0.2);
              border-radius: 50%;
              animation: floatUp linear infinite;
              z-index: 1;
              will-change: transform, opacity;
              box-shadow: inset 0 0 8px rgba(255,255,255,0.2), 0 0 4px rgba(255,255,255,0.1);
            }
            @keyframes ray-sway {
              0% { transform: rotate(calc(var(--base-rot) - 3deg)) scaleX(1); opacity: 0.5; }
              50% { transform: rotate(var(--base-rot)) scaleX(1.15); opacity: 0.8; }
              100% { transform: rotate(calc(var(--base-rot) + 3deg)) scaleX(0.9); opacity: 0.5; }
            }
            @keyframes caustic-wave {
              0% { transform: scale(1) translate(0, 0); opacity: 0.3; }
              33% { transform: scale(1.1) translate(3%, 2%); opacity: 0.7; }
              66% { transform: scale(0.95) translate(-2%, 1%); opacity: 0.4; }
              100% { transform: scale(1) translate(0, 0); opacity: 0.3; }
            }
            .caustic-light {
              position: absolute;
              top: -20%; left: -10%; right: -10%; height: 60%;
              background: radial-gradient(ellipse at 50% 0%, rgba(186, 230, 253, 0.25) 0%, rgba(56, 189, 248, 0.1) 40%, transparent 70%);
              animation: caustic-wave 10s infinite ease-in-out;
              mix-blend-mode: screen;
              pointer-events: none;
              filter: blur(20px);
            }
            .caustic-light-2 {
              position: absolute;
              top: -15%; left: 0%; right: -20%; height: 70%;
              background: radial-gradient(ellipse at 60% 0%, rgba(224, 242, 254, 0.2) 0%, rgba(2, 132, 199, 0.08) 50%, transparent 70%);
              animation: caustic-wave 14s infinite ease-in-out reverse;
              mix-blend-mode: screen;
              pointer-events: none;
              filter: blur(25px);
            }
          `}</style>
          
          {/* Deep Ocean Base Gradient - Softer and more vibrant */}
          <div className="absolute inset-0 w-full h-full z-0 pointer-events-none" style={{
             background: 'linear-gradient(180deg, #0f4c75 0%, #0a3356 35%, #021626 100%)'
          }}>
            {/* Water Surface Reflection Caustics */}
            <div className="caustic-light" />
            <div className="caustic-light-2" />
          </div>

          {/* Soft Volumetric God Rays */}
          <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
             <div className="god-ray" style={{ left: '5%', width: '18%', '--base-rot': '15deg', animation: 'ray-sway 14s infinite alternate ease-in-out' } as React.CSSProperties} />
             <div className="god-ray" style={{ left: '25%', width: '28%', '--base-rot': '8deg', animation: 'ray-sway 20s infinite alternate-reverse ease-in-out' } as React.CSSProperties} />
             <div className="god-ray" style={{ left: '50%', width: '22%', '--base-rot': '-4deg', animation: 'ray-sway 17s infinite alternate ease-in-out' } as React.CSSProperties} />
             <div className="god-ray" style={{ left: '70%', width: '25%', '--base-rot': '-14deg', animation: 'ray-sway 23s infinite alternate-reverse ease-in-out' } as React.CSSProperties} />
             <div className="god-ray" style={{ left: '85%', width: '15%', '--base-rot': '-22deg', animation: 'ray-sway 16s infinite alternate ease-in-out' } as React.CSSProperties} />
          </div>

          {/* Beautiful Hollow Bubbles */}
          <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
             {[...Array(150)].map((_, i) => {
                const size = 3 + (i % 6) + (Math.sin(i) * 2.5); // 3px to ~11.5px
                return (
                  <div key={`bubble-${i}`} className="bubble" style={{
                    left: `${(i * 29) % 100}%`,
                    bottom: `-${(i % 15) * 12}px`,
                    width: `${size}px`,
                    height: `${size}px`,
                    animationDuration: `${12 + (i % 22)}s`,
                    animationDelay: `-${(i * 3) % 25}s`,
                  }} />
                );
             })}
          </div>
        </>
      )}

      {isSakura && (
        <>
          <style>{`
            @keyframes fall {
              0% { transform: translateY(-10vh) translateX(0) rotate(0deg) scale(0.6); opacity: 0; }
              20% { opacity: 1; }
              80% { opacity: 1; }
              100% { transform: translateY(110vh) translateX(20vh) rotate(360deg) scale(1); opacity: 0; }
            }
            .sakura-petal {
              position: absolute;
              background: linear-gradient(to bottom right, #fdf2f8, #fbcfe8);
              border-radius: 15px 0px 15px 15px;
              animation: fall linear infinite;
              z-index: 1;
              box-shadow: 0 4px 6px -1px rgba(244, 114, 182, 0.3);
              will-change: transform, opacity;
            }
          `}</style>

          {/* Base Sakura Background Image */}
          <div
            className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none blur-sm scale-105"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1522383225653-ed111181a951?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          <div className="absolute inset-0 w-full h-full z-0 pointer-events-none" style={{ backgroundColor: 'rgba(255, 240, 245, 0.65)' }} />

          {/* Falling Petals */}
          <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="sakura-petal" style={{
                left: `${(i * 17) % 100}%`,
                top: `-${(i * 13) % 20}%`,
                width: `${12 + (i % 5) * 3}px`,
                height: `${12 + (i % 5) * 3}px`,
                animationDuration: `${7 + (i % 7)}s`,
                animationDelay: `-${i % 11}s`,
                opacity: 0.6 + ((i % 5) * 0.1)
              }} />
            ))}
          </div>
        </>
      )}

      {isForest && (
        <>
          <style>{`
            @keyframes fireflyFloat {
              0% { transform: translate(0, 0) scale(1); opacity: 0; }
              20% { opacity: 1; }
              50% { transform: translate(30px, -50px) scale(1.5); opacity: 0.8; box-shadow: 0 0 10px 2px #ecfccb; }
              80% { opacity: 1; }
              100% { transform: translate(-20px, -100px) scale(1); opacity: 0; }
            }
            .firefly {
              position: absolute;
              width: 4px;
              height: 4px;
              background-color: #ecfccb;
              border-radius: 50%;
              animation: fireflyFloat linear infinite;
              z-index: 1;
              box-shadow: 0 0 6px 1px #d9f99d;
              will-change: transform, opacity, box-shadow;
            }
          `}</style>

          <div
            className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none blur-sm scale-105"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1448375240586-882707db888b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-b from-green-900/30 via-emerald-900/40 to-slate-900/90 z-0 pointer-events-none" />

          <div className="absolute top-[-10%] left-[-20%] w-[70%] h-[150%] bg-gradient-to-br from-yellow-100/5 via-transparent to-transparent transform rotate-[30deg] z-0 pointer-events-none" />
          <div className="absolute inset-0 w-full h-full z-0 pointer-events-none" style={{ backgroundColor: 'rgba(6, 78, 59, 0.45)' }} />

          {/* Fireflies (rendered on top of blur) */}
          <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
            {[...Array(15)].map((_, i) => (
              <div key={`firefly-${i}`} className="firefly" style={{
                left: `${(i * 17) % 100}%`,
                bottom: `${(i * 11) % 100}%`,
                animationDuration: `${4 + (i % 6)}s`,
                animationDelay: `-${i % 8}s`,
              }} />
            ))}
          </div>
        </>
      )}

      {/* ===== DARK LEFT SIDEBAR ===== */}
      <aside
        className={`hidden md:flex flex-col shrink-0 fixed left-0 top-0 h-screen z-40 overflow-y-auto no-scrollbar transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}
        style={{ backgroundColor: sidebarBg, borderColor: sidebarBorderColor }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 px-5 py-6 relative">

          {systemLogo.startsWith('http') || systemLogo.startsWith('data:') ? (
            <img src={systemLogo} alt="Logo" className={`${isSidebarCollapsed ? 'w-12 h-12' : 'w-24 h-24'} object-contain rounded-xl transition-all duration-300`} />
          ) : (
            <div className={`${isSidebarCollapsed ? 'w-12 h-12 text-2xl rounded-xl' : 'w-24 h-24 rounded-2xl text-5xl'} flex items-center justify-center shrink-0 transition-all duration-300 shadow-sm`}
              style={{ backgroundColor: 'var(--color-primary-500)', color: '#fff' }}>
              {systemLogo}
            </div>
          )}
          {!isSidebarCollapsed && (
            <div className="text-center overflow-hidden w-full whitespace-nowrap animate-in fade-in duration-300">
              <h1 className="text-sm font-bold leading-tight truncate" style={{ color: sidebarText }}>{systemName}</h1>
              <p className="text-[10px] truncate mt-0.5" style={{ color: sidebarTextSecondary }}>{systemSubName}</p>
            </div>
          )}
        </div>

        {/* Nav Label */}
        {!isSidebarCollapsed ? (
          <p className="text-[11px] font-bold tracking-widest uppercase px-5 pt-5 pb-2 pointer-events-none whitespace-nowrap animate-in fade-in duration-300" style={{ color: sidebarTextSecondary }}>
            เมนูหลัก
          </p>
        ) : (
          <div className="pt-5 pb-2"></div>
        )}

        {/* Nav Items */}
        <div className="flex flex-col gap-0.5 px-3 flex-1">
          {navBtn('dashboard', 'แดชบอร์ด', <Activity className="w-4 h-4 shrink-0" />)}
          {currentUser.role !== 'borrower' && navBtn('inventory', 'คลังอุปกรณ์', <Layers className="w-4 h-4 shrink-0" />)}
          {currentUser.role !== 'borrower' && currentUser.role !== 'pr' && navBtn('borrow-form', 'ยืมอุปกรณ์', <FileText className="w-4 h-4 shrink-0" />)}
          {currentUser.role !== 'borrower' && currentUser.role !== 'staff' && navBtn('return-form', 'คืนอุปกรณ์', <ArrowRightLeft className="w-4 h-4 shrink-0" />)}
          {currentUser.role !== 'borrower' && navBtn('borrow-ledger', 'ทะเบียนยืม-คืน', <FileText className="w-4 h-4 shrink-0" />)}
          {currentUser.role !== 'borrower' && navBtn('finance', 'การเงิน/มัดจำ', <Coins className="w-4 h-4 shrink-0" />)}
          {currentUser.role !== 'borrower' && navBtn('reports', 'รายงานสถิติ', <BarChart4 className="w-4 h-4 shrink-0" />)}
          {(currentUser.role === 'admin' || currentUser.role === 'pr') && navBtn('announcements', 'จัดการประกาศ', <Megaphone className="w-4 h-4 shrink-0" />)}
          {navBtn('settings', 'ตั้งค่าระบบ', <Settings className="w-4 h-4 shrink-0" />)}
        </div>

        {/* Sidebar Footer */}
        <div className="px-3 pb-4 mt-auto border-t space-y-3" style={{ borderColor: sidebarBorderColor, paddingTop: '16px' }}>
          {/* Role Switcher */}
          {!isSidebarCollapsed && originalUserRole === 'admin' && (
            <div className="rounded-xl p-2.5 animate-in fade-in duration-300" style={{ backgroundColor: sidebarHoverBg }}>
              <p className="text-[9px] font-bold uppercase mb-1.5" style={{ color: sidebarTextSecondary }}>สลับตำแหน่ง</p>
              <select
                value={currentUser.role}
                onChange={(e) => {
                  setCurrentUser(prev => ({ ...prev, role: e.target.value as UserRole }));
                  setActiveTab('dashboard');
                }}
                className="w-full border outline-hidden cursor-pointer text-xs font-bold rounded-lg px-2 py-1.5"
                style={{ backgroundColor: sidebarBg, color: 'var(--color-primary-500)', borderColor: sidebarBorderColor }}
              >
                <option value="admin" style={{ backgroundColor: sidebarBg, color: sidebarText }}>👑 แอดมิน</option>
                <option value="pr" style={{ backgroundColor: sidebarBg, color: sidebarText }}>📋 ประชาสัมพันธ์</option>
                <option value="staff" style={{ backgroundColor: sidebarBg, color: sidebarText }}>🏢 เจ้าหน้าที่</option>
                <option value="finance" style={{ backgroundColor: sidebarBg, color: sidebarText }}>💰 การเงิน</option>
                <option value="citizen" style={{ backgroundColor: sidebarBg, color: sidebarText }}>👤 ประชาชน</option>
              </select>
            </div>
          )}


          {/* Toggle Sidebar Button */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className={`flex items-center mt-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${isSidebarCollapsed ? 'justify-center w-12 mx-auto' : 'gap-3 text-left w-full'}`}
            style={{ color: sidebarText }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = sidebarHoverBg}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title={isSidebarCollapsed ? "ขยายเมนู" : "ย่อเมนู"}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-5 h-5 shrink-0" /> : <ChevronLeft className="w-5 h-5 shrink-0" />}
            {!isSidebarCollapsed && <span className="whitespace-nowrap overflow-hidden">ย่อเมนู</span>}
          </button>

          {/* Logout Button */}
          {currentUser.id && (
            <button
              onClick={() => {
                localStorage.removeItem('currentUser');
                setCurrentUser({ id: '', username: '', name: 'ผู้เยี่ยมชม', role: 'citizen', phone: '' });
                setActiveTab('dashboard');
              }}
              className={`flex items-center mt-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer hover:bg-rose-500/10 text-rose-400 ${isSidebarCollapsed ? 'justify-center w-12 mx-auto' : 'gap-3 text-left w-full'}`}
              title="ออกจากระบบ"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              {!isSidebarCollapsed && <span className="whitespace-nowrap overflow-hidden">ออกจากระบบ</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Spacer */}
      <div className={`hidden md:block shrink-0 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}></div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">

        {/* ===== TOP NAV FOR MOBILE ===== */}
        <nav
          id="top-navigation"
          className="md:hidden flex items-center justify-between px-4 py-3 sticky top-0 z-30 transition-all duration-300"
          style={{ backgroundColor: headerBg }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg transition-colors cursor-pointer"
              style={{ color: sidebarText, backgroundColor: sidebarHoverBg }}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-md" style={{ backgroundColor: 'var(--color-primary-500)', color: '#fff' }}>
                <Activity className="w-4 h-4" />
              </span>
              <h1 className="font-bold text-sm tracking-tight" style={{ color: textPrimary }}>{systemName}</h1>
            </div>
          </div>
          {/* User profile mobile */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('profile')}>
            <div className="flex flex-col items-end mr-1">
              <span className="text-[10px] font-black" style={{ color: sidebarText }}>{currentUser.name}</span>
              <span className="text-[9px] flex items-center gap-1" style={{ color: sidebarTextSecondary }}>
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> ออนไลน์
              </span>
            </div>
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-sm border overflow-hidden relative"
              style={{ backgroundColor: sidebarBg, color: sidebarText, borderColor: sidebarBorderColor }}>
              {currentUser.profilePicture ? (
                <img src={currentUser.profilePicture} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                currentUser.name.charAt(0)
              )}
            </div>
          </div>
        </nav>

        {/* Content Header (Desktop Only) */}
        <header className="hidden md:flex shrink-0 z-30 items-center justify-between px-6 py-6 md:px-10 md:py-8 w-full transition-all"
          style={{ backgroundColor: headerBg }}>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex w-14 h-14 rounded-2xl items-center justify-center shadow-sm transition-all duration-300 transform hover:scale-105"
              style={{ backgroundColor: sidebarHoverBg, color: 'white' }}>
              {activeTab === 'dashboard' ? <Activity className="w-7 h-7" /> :
                activeTab === 'inventory' ? <Layers className="w-7 h-7" /> :
                  activeTab === 'borrow-form' ? <FileText className="w-7 h-7" /> :
                    activeTab === 'return-form' ? <ArrowRightLeft className="w-7 h-7" /> :
                      activeTab === 'borrow-ledger' ? <FileText className="w-7 h-7" /> :
                        activeTab === 'finance' ? <Coins className="w-7 h-7" /> :
                          activeTab === 'reports' ? <BarChart4 className="w-7 h-7" /> :
                            activeTab === 'schema' ? <Database className="w-7 h-7" /> :
                              <Settings className="w-7 h-7" />}
            </div>
            <div>
              <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight flex items-center gap-3" style={{ color: sidebarText }}>
                {pageTitle[activeTab] ?? 'ระบบยืม-คืน'}
              </h2>
              <div className="flex items-start md:items-center gap-2 mt-2">
                <span className="w-2.5 h-2.5 rounded-full animate-pulse shadow-sm shrink-0 mt-1 md:mt-0" style={{ backgroundColor: 'white' }}></span>
                <p className="text-xs md:text-sm font-semibold tracking-wide leading-snug" style={{ color: sidebarTextSecondary }}>
                  {systemName} <span className="hidden md:inline mx-1" style={{ color: sidebarBorderColor }}>•</span><br className="md:hidden" /> {systemSubName}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0 ml-2">
            {telegramLink && (
              <a href={telegramLink} target="_blank" rel="noopener noreferrer"
                className="hidden md:flex items-center gap-2 px-3 py-2 rounded-full border transition-all cursor-pointer mr-1"
                style={{ backgroundColor: sidebarHoverBg, borderColor: sidebarBorderColor, color: sidebarText }}>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 10-4 4 6 6 4-16-18 7 4 2 2 6 3-4" /></svg>
                <span className="text-sm font-semibold whitespace-nowrap">รับแจ้งเตือน Telegram</span>
              </a>
            )}
            {!currentUser.id || currentUser.role === 'citizen' ? (
              <button
                onClick={() => setActiveTab('login')}
                className="flex items-center gap-1.5 md:gap-2 px-3 py-2 md:px-5 md:py-2.5 rounded-full font-bold shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
                style={{ backgroundColor: 'var(--color-primary-500)', color: '#fff' }}
              >
                <LogOut className="w-4 h-4 rotate-180" />
                <span className="hidden md:inline">เข้าสู่ระบบเจ้าหน้าที่</span>
                <span className="md:hidden text-xs">เข้าสู่ระบบ</span>
              </button>
            ) : (
              <div
                className="hidden md:flex items-center gap-3 px-4 py-2 rounded-full border cursor-pointer transition-colors hover:shadow-sm"
                style={{ backgroundColor: sidebarHoverBg, borderColor: sidebarBorderColor }}
                onClick={() => setActiveTab('profile')}
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 font-bold overflow-hidden relative"
                  style={{ backgroundColor: sidebarBg, color: 'white' }}>
                  {currentUser.profilePicture ? (
                    <img src={currentUser.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    currentUser.name.charAt(0)
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold whitespace-nowrap" style={{ color: sidebarText }}>{currentUser.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full inline-block"
                      style={{ backgroundColor: liveStatus === 'live' ? '#4CAF50' : '#888' }}></span>
                    <p className="text-[10px] font-medium" style={{ color: sidebarTextSecondary }}>{liveStatus === 'live' ? 'ออนไลน์' : 'ออฟไลน์'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className={`relative w-64 h-full overflow-y-auto no-scrollbar flex flex-col ${isGlass ? 'bg-white/20 backdrop-blur-2xl' : ''}`} style={{ backgroundColor: isGlass ? undefined : sidebarBg }}>
              <div className="flex items-center justify-between px-4 py-4 border-b" style={{ borderColor: borderSecondary }}>
                <span className="text-sm font-bold" style={{ color: textPrimary }}>เมนู</span>
                <button onClick={() => setMobileMenuOpen(false)} style={{ color: textSecondary }}><X className="w-5 h-5" /></button>
              </div>
              <div className="flex flex-col gap-0.5 px-3 py-3">
                {navBtn('dashboard', 'แดชบอร์ด', <Activity className="w-4 h-4 shrink-0" />)}
                {currentUser.role !== 'borrower' && navBtn('inventory', 'คลังอุปกรณ์', <Layers className="w-4 h-4 shrink-0" />)}
                {currentUser.role !== 'borrower' && currentUser.role !== 'pr' && currentUser.role !== 'staff' && navBtn('borrow-form', 'ยืมอุปกรณ์', <FileText className="w-4 h-4 shrink-0" />)}
                {currentUser.role !== 'borrower' && currentUser.role !== 'staff' && navBtn('return-form', 'คืนอุปกรณ์', <ArrowRightLeft className="w-4 h-4 shrink-0" />)}
                {currentUser.role !== 'borrower' && navBtn('borrow-ledger', 'ทะเบียนยืม-คืน', <FileText className="w-4 h-4 shrink-0" />)}
                {currentUser.role !== 'borrower' && navBtn('finance', 'การเงิน/มัดจำ', <Coins className="w-4 h-4 shrink-0" />)}
                {currentUser.role !== 'borrower' && navBtn('reports', 'รายงานสถิติ', <BarChart4 className="w-4 h-4 shrink-0" />)}
                {navBtn('settings', 'ตั้งค่าระบบ', <Settings className="w-4 h-4 shrink-0" />)}

                {telegramLink && (
                  <a href={telegramLink} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all mt-2"
                    style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: 'var(--color-primary-500)' }}>
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 10-4 4 6 6 4-16-18 7 4 2 2 6 3-4" /></svg>
                    <span>รับแจ้งเตือน Telegram</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <div className="flex-1 w-full rounded-tl-3xl md:rounded-tl-[2.5rem] shadow-[inset_6px_6px_20px_rgba(0,0,0,0.12)] relative overflow-hidden z-40"
          style={{ backgroundColor: contentBg }}>
          <main className="w-full h-full overflow-y-auto overflow-x-hidden p-4 md:p-8 relative">
            <div
              key={activeTab}
              className={`w-full h-full animate-in fade-in duration-500 ease-out fill-mode-both ${slideDirection === 'right' ? 'slide-in-from-right-16' :
                slideDirection === 'left' ? 'slide-in-from-left-16' : 'slide-in-from-bottom-8'
                }`}
            >
              {loading ? (
                <div className="rounded-2xl border p-24 flex flex-col justify-center items-center gap-4 text-center"
                  style={{ backgroundColor: headerBg, borderColor: headerBorder }}>
                  <RefreshCw className="w-10 h-10 animate-spin" style={{ color: 'var(--color-primary-500)' }} />
                  <div className="space-y-1">
                    <h4 className="font-bold text-base" style={{ color: textPrimary }}>กำลังโหลดข้อมูลจากเซิร์ฟเวอร์...</h4>
                    <p className="text-sm" style={{ color: textSecondary }}>กรุณารอสักครู่ ระบบกำลังเชื่อมต่อฐานข้อมูล</p>
                  </div>
                </div>
              ) : errorMsg ? (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-red-900 max-w-xl mx-auto space-y-4 my-8">
                  <p className="font-bold text-sm">การเชื่อมต่อผิดพลาด</p>
                  <p className="text-xs text-red-800 font-semibold">{errorMsg}</p>
                  <button onClick={loadAllData} className="px-4 py-2 bg-red-600 font-bold hover:bg-red-700 text-white rounded-lg text-xs">
                    ลองเชื่อมต่อใหม่อีกครั้ง
                  </button>
                </div>
              ) : currentUser.disabled ? (
                <div className="rounded-2xl p-8 text-center max-w-xl mx-auto space-y-4 my-8 border"
                  style={{ backgroundColor: theme === 'dark' ? '#1C1C1E' : '#FFF5F5', borderColor: '#FECACA' }}>
                  <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-2xl mx-auto animate-pulse">🚫</div>
                  <p className="font-extrabold text-sm text-red-700">สิทธิ์การเข้าใช้งานถูกระงับชั่วคราว</p>
                  <p className="text-xs text-slate-500">💡 สลับบทบาทที่แถบด้านซ้ายเพื่อเข้าใช้งาน</p>
                </div>
              ) : (
                <>
                  {activeTab === 'dashboard' && (
                    <Dashboard
                      stats={stats} transactions={transactions} equipment={equipment}
                      onNavigateToTab={setActiveTab}
                      onSelectTx={(tx, docType) => handlePrintTx(tx, docType)}
                      onPayDeposit={async (tx) => { setActiveTab('finance'); }}
                      currentUser={currentUser}
                      onScheduleReturn={handleScheduleReturn}
                      orgLatitude={orgLatitude}
                      orgLongitude={orgLongitude}
                      announcements={dashboardAnnouncements}
                      onRestoreUser={() => setActiveTab(originalUserRole === 'admin' ? 'dashboard' : 'profile')}
                      systemName={systemName}
                      systemSubName={systemSubName}
                      systemLogo={systemLogo}
                    />
                  )}
                  {activeTab === 'inventory' && (
                    <Inventory equipment={equipment}
                      transactions={transactions}
                      onAddOrUpdateEquipment={handleAddOrUpdateEquipment}
                      onDeleteEquipment={handleDeleteEquipment}
                      currentUserId={currentUser.id}
                    />
                  )}
                  {activeTab === 'borrow-form' && (
                    <BorrowForm equipment={equipment} transactions={transactions}
                      onBorrowSubmit={handleBorrowSubmit}
                      onNavigateToTab={setActiveTab}
                      staffName={currentUser.name}
                      currentUser={currentUser}
                      orgLatitude={orgLatitude} orgLongitude={orgLongitude}
                      initialData={wizardEditTx}
                    />
                  )}
                  {activeTab === 'return-form' && (
                    <ReturnForm transactions={transactions}
                      onReturnSubmit={handleReturnSubmit}
                      onSelectTx={(tx, docType) => handlePrintTx(tx, docType)}
                      staffName={currentUser.name}
                    />
                  )}
                  {activeTab === 'borrow-ledger' && (
                    <BorrowLedger transactions={transactions}
                      equipment={equipment}
                      onSelectTx={(tx, docType) => handlePrintTx(tx, docType)}
                      onBorrowClick={() => { setWizardEditTx(null); setActiveTab('borrow-form'); }}
                      onReturnClick={() => setActiveTab('return-form')}
                      onEditWizard={(tx) => {
                        setWizardEditTx(tx);
                        setActiveTab('borrow-form');
                      }}
                      currentUserRole={currentUser.role}
                      onRefreshData={loadAllData}
                    />
                  )}
                  {activeTab === 'finance' && (
                    <FinanceWindow transactions={transactions} payments={payments}
                      onPayDeposit={handlePayDeposit}
                      onSelectTx={(tx, docType) => handlePrintTx(tx, docType)}
                      staffName={currentUser.name}
                    />
                  )}
                  {activeTab === 'reports' && (
                    <ReportsView transactions={transactions} payments={payments} equipment={equipment} />
                  )}
                  {activeTab === 'settings' && (
                    <SettingsView
                      currentUser={currentUser}
                      onSettingsUpdated={loadAllData}
                      systemName={systemName} systemSubName={systemSubName} systemLogo={systemLogo}
                      contractTerms={contractTerms} paperSize={paperSize}
                      orgLatitude={orgLatitude} orgLongitude={orgLongitude} orgAddress={orgAddress}
                      loginFeatureImage={loginFeatureImage}
                      loginFeatureText={loginFeatureText}
                      colorTone={colorTone}
                      onColorToneChange={setColorTone}
                      textSize={textSize}
                      onTextSizeChange={setTextSize}
                      printTemplateConfig={printTemplateConfig}
                      rolePermissions={rolePermissions}
                      onPermissionsChange={handlePermissionsChange}
                      telegramLink={telegramLink}
                      telegramToken={telegramToken}
                      telegramChatId={telegramChatId}
                      envTelegramToken={envTelegramToken}
                      envTelegramChatId={envTelegramChatId}
                    />
                  )}
                  {activeTab === 'profile' && (
                    <ProfileView
                      user={currentUser}
                      users={users}
                      transactions={transactions}
                      onlineUserIds={onlineUserIds}
                      onUpdateUser={handleUpdateProfile}
                    />
                  )}
                  {activeTab === 'announcements' && (
                    <AnnouncementsView
                      announcements={dashboardAnnouncements}
                      onSaveAnnouncements={async (newAnnouncements) => {
                        try {
                          const resp = await fetch('/api/announcements', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ dashboardAnnouncements: JSON.stringify(newAnnouncements) })
                          });
                          if (!resp.ok) {
                            const errData = await resp.json().catch(() => ({}));
                            throw new Error(errData.error || 'Failed to save announcements');
                          }
                          setDashboardAnnouncements(newAnnouncements);
                          addToast('อัพโหลดประกาศขึ้นแดชบอร์ดเรียบร้อยแล้ว', 'success');
                        } catch (err) {
                          console.error(err);
                          addToast('เกิดข้อผิดพลาดในการอัพโหลดประกาศ', 'error');
                          throw err;
                        }
                      }}
                    />
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Print Modal */}
      {printDocs && (
        <PrintDocument
          tx={printDocs.tx}
          type={printDocs.type}
          onClose={() => setPrintDocs(null)}
          contractTerms={contractTerms}
          paperSize={paperSize}
          orgAddress={orgAddress}
          systemName={systemName}
          systemSubName={systemSubName}
          printTemplateConfig={printTemplateConfig}
        />
      )}

      {/* Toast Alerts */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none select-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto p-4 rounded-[1rem] shadow-xl border border-white/40 bg-white/80 text-sm font-bold flex items-center justify-between gap-4 animate-in slide-in-from-bottom-8 fade-in duration-300 backdrop-blur-2xl"
            style={{
              boxShadow: '0 12px 40px -8px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            <div className="flex items-center gap-3.5">
              <div className={`rounded-full p-2 flex-shrink-0 shadow-sm ${toast.type === 'success' ? 'bg-gradient-to-br from-emerald-400 to-emerald-500 text-white' :
                toast.type === 'error' ? 'bg-gradient-to-br from-rose-400 to-rose-500 text-white' :
                  toast.type === 'warning' ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white' :
                    'bg-gradient-to-br from-sky-400 to-sky-500 text-white'
                }`}>
                {toast.type === 'success' && <CheckCircle2 className="w-5 h-5" />}
                {toast.type === 'error' && <XCircle className="w-5 h-5" />}
                {toast.type === 'warning' && <AlertCircle className="w-5 h-5" />}
                {toast.type === 'info' && <Info className="w-5 h-5" />}
              </div>
              <p className="text-slate-800 tracking-wide font-extrabold leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="p-1.5 rounded-full cursor-pointer transition-colors text-slate-400 hover:bg-slate-200 hover:text-slate-700 flex-shrink-0 ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

