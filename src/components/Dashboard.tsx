/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  HeartPulse,
  Activity,
  RefreshCw,
  Ban,
  Clock,
  Coins,
  AlertTriangle,
  Smartphone,
  CheckCircle,
  FileText,
  PlusCircle,
  User as UserIcon,
  MoreHorizontal,
  History,
  Printer
} from 'lucide-react';
import { SystemStats, BorrowTransaction, Equipment, Announcement } from '../types';
import './MetricCards.css';

import { User } from '../types';
import LandingPage from './LandingPage';

interface DashboardProps {
  stats: SystemStats;
  transactions: BorrowTransaction[];
  equipment: Equipment[];
  onNavigateToTab: (tab: string) => void;
  onSelectTx: (tx: BorrowTransaction, docType: 'borrow_agreement' | 'return_receipt' | 'deposit_receipt') => void;
  onPayDeposit: (tx: BorrowTransaction) => void;
  currentUser: User;
  onScheduleReturn: (txId: string, date: string, notes: string) => Promise<void>;
  orgLatitude?: number;
  orgLongitude?: number;
  announcements?: Announcement[];
  onRestoreUser?: () => void;
  systemName?: string;
  systemSubName?: string;
  systemLogo?: string;
}

import { formatThaiDate } from '../utils/date';

export default function Dashboard({
  stats,
  transactions,
  equipment,
  onNavigateToTab,
  onSelectTx,
  onPayDeposit,
  currentUser,
  onScheduleReturn,
  orgLatitude,
  orgLongitude,
  announcements,
  onRestoreUser,
  systemName,
  systemSubName,
  systemLogo
}: DashboardProps) {

  // Return Scheduling states for Patient (Borrower)
  const [schedulingTxId, setSchedulingTxId] = React.useState<string | null>(null);
  const [apptDate, setApptDate] = React.useState('');
  const [apptNotes, setApptNotes] = React.useState('');
  const [prEquipmentPage, setPrEquipmentPage] = React.useState(1);

  // Borrower search filter state for PR and staff
  const [borrowerSearchQuery, setBorrowerSearchQuery] = React.useState('');

  // Table view state for recent transactions
  const [recentTxTab, setRecentTxTab] = React.useState('all');
  const [recentTxSearch, setRecentTxSearch] = React.useState('');
  const [recentTxPage, setRecentTxPage] = React.useState(1);

  const [showStepsModal, setShowStepsModal] = React.useState(false);

  const [mapLoaded, setMapLoaded] = React.useState(false);
  const mapContainerRef = React.useRef<HTMLDivElement>(null);
  const mapInstanceRef = React.useRef<any>(null);

  // Extract borrowed locations for map
  const mappedPins = React.useMemo(() => {
    return transactions
      .filter(tx => tx.status === 'borrowed')
      .map(tx => {
        let lat = parseFloat(tx.patientLatitude || '');
        let lng = parseFloat(tx.patientLongitude || '');

        if (isNaN(lat) || isNaN(lng)) {
          const hash = tx.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          const latOffset = ((hash % 100) / 10000) - 0.005;
          const lngOffset = (((hash * 17) % 100) / 10000) - 0.005;
          lat = (orgLatitude !== undefined ? Number(orgLatitude) : 17.272183) + latOffset;
          lng = (orgLongitude !== undefined ? Number(orgLongitude) : 101.127814) + lngOffset;
        }

        return {
          id: tx.id,
          patientName: tx.patientName,
          borrowerName: tx.borrowerName,
          borrowerPhone: tx.borrowerPhone,
          equipmentDetails: tx.items.map(it => `${it.name} (${it.serialNumber})`).join(', '),
          borrowDate: formatThaiDate(tx.borrowDate),
          dueDate: formatThaiDate(tx.dueDate),
          lat,
          lng
        };
      });
  }, [transactions, orgLatitude, orgLongitude]);

  // Leaflet map initialization for Admin and Staff
  React.useEffect(() => {
    if (!['admin', 'staff'].includes(currentUser.role) || !mapContainerRef.current) return;

    let mapInstance: any = null;

    const initMap = async () => {
      if (!(window as any).L) {
        const cssId = 'leaflet-css';
        if (!document.getElementById(cssId)) {
          const link = document.createElement('link');
          link.id = cssId;
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          document.head.appendChild(link);
        }

        await new Promise<void>((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.onload = () => resolve();
          document.body.appendChild(script);
        });
      }

      const L = (window as any).L;
      if (!L || !mapContainerRef.current) return;

      if (mapContainerRef.current && (mapContainerRef.current as any)._leaflet_id) {
        (mapContainerRef.current as any)._leaflet_id = null;
      }

      if (mapContainerRef.current && (mapContainerRef.current as any)._leaflet_id) {
        (mapContainerRef.current as any)._leaflet_id = null;
      }

      const centerLat = orgLatitude !== undefined ? Number(orgLatitude) : 17.272183;
      const centerLng = orgLongitude !== undefined ? Number(orgLongitude) : 101.127814;

      mapInstance = L.map(mapContainerRef.current).setView([centerLat, centerLng], 13);
      mapInstanceRef.current = mapInstance;

      // Google satellite hybrid imagery (Satellite view with street and label overlays)
      L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
        attribution: '&copy; Google Maps'
      }).addTo(mapInstance);

      // Hospital Pin
      const hospitalIcon = L.divIcon({
        className: 'hospital-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-10 h-10 bg-rose-500/20 rounded-full animate-ping"></div>
            <div class="relative w-7 h-7 bg-rose-600 border border-white rounded-lg flex items-center justify-center shadow-md">
              <span class="text-white text-[10px] font-black">🏥</span>
            </div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      L.marker([centerLat, centerLng], { icon: hospitalIcon })
        .addTo(mapInstance)
        .bindPopup(`
          <div class="text-xs p-1 font-sans text-left">
            <strong class="text-red-700 block">🏥 รพ.สมเด็จพระยุพราชด่านซ้าย</strong>
            <span class="text-slate-500 text-[10px] block mt-0.5">ศูนย์บริการและประสานงานเครื่องมือแพทย์</span>
          </div>
        `);

      // Patient Pins
      mappedPins.forEach(pin => {
        const patientIcon = L.divIcon({
          className: 'patient-marker',
          html: `
            <div class="relative flex items-center justify-center">
              <div class="absolute w-8 h-8 bg-sky-500/20 rounded-full animate-pulse"></div>
              <div class="relative w-5 h-5 bg-sky-600 border border-white rounded-full flex items-center justify-center shadow-xs">
                <span class="text-white text-[9px] font-bold">📍</span>
              </div>
            </div>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });

        const popupContent = `
          <div class="text-[11.5px] p-2 space-y-1.5 font-sans text-left" style="min-width: 210px; line-height: 1.45;">
            <div class="border-b border-indigo-100 pb-1.5">
              <span class="font-mono bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded text-[8.5px] font-bold">${pin.id}</span>
              <strong class="text-slate-900 block text-[11.5px] mt-1.5">👤 ผู้ป่วย: ${pin.patientName}</strong>
              <div class="text-[9.5px] text-slate-500 mt-0.5">ผู้ทำสัญญา: ${pin.borrowerName} (${pin.borrowerPhone})</div>
            </div>
            <div class="space-y-1">
              <span class="text-[9.5px] text-slate-400 block font-bold tracking-wide uppercase">📦 อุปกรณ์ & เลขทะเบียน:</span>
              <span class="text-[10px] text-sky-800 font-extrabold font-mono leading-relaxed block bg-sky-50/40 p-1.5 rounded border border-sky-100/50">${pin.equipmentDetails}</span>
            </div>
            <div class="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-100 text-[9.5px]">
              <div>
                <span class="text-slate-400 block font-semibold">📅 วันที่ยืม:</span>
                <span class="font-mono text-slate-700 font-bold">${pin.borrowDate}</span>
              </div>
              <div>
                <span class="text-rose-500 block font-semibold">⏰ กำหนดวันคืน:</span>
                <span class="font-mono text-rose-700 font-black">${pin.dueDate}</span>
              </div>
            </div>
          </div>
        `;

        L.marker([pin.lat, pin.lng], { icon: patientIcon })
          .addTo(mapInstance)
          .bindPopup(popupContent);
      });

      setMapLoaded(true);
    };

    const timer = setTimeout(() => {
      initMap();
    }, 250);

    return () => {
      clearTimeout(timer);
      if (mapInstance) {
        mapInstance.remove();
      }
      mapInstanceRef.current = null;
    };
  }, [mappedPins, currentUser.role, orgLatitude, orgLongitude]);

  // Dynamically compute Top 5 borrowed equipment for the circle pie chart
  const borrowedCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    transactions.forEach(tx => {
      if (tx.status !== 'canceled') {
        tx.items.forEach(it => {
          counts[it.name] = (counts[it.name] || 0) + 1;
        });
      }
    });
    return counts;
  }, [transactions]);

  const top5Borrowed = React.useMemo(() => {
    return Object.entries(borrowedCounts)
      .map(([name, count]) => ({ name, count: count as number }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [borrowedCounts]);

  const totalTop5 = React.useMemo(() => {
    return top5Borrowed.reduce((sum, item) => sum + item.count, 0);
  }, [top5Borrowed]);

  const pieSlices = React.useMemo(() => {
    const pieColors = ['#0f766e', '#0284c7', '#d97706', '#dc2626', '#4f46e5'];
    let accumulatedPercent = 0;
    return top5Borrowed.map((item, index) => {
      const percent = totalTop5 > 0 ? (item.count / totalTop5) * 100 : 0;
      const strokeDashoffset = 100 - accumulatedPercent;
      accumulatedPercent += percent;
      return {
        ...item,
        percent,
        strokeDashoffset,
        color: pieColors[index % pieColors.length]
      };
    });
  }, [top5Borrowed, totalTop5]);

  const handlePreScheduleSubmit = async (txId: string) => {
    if (!apptDate) {
      alert('กรุณาระบุวันเวลานัดส่งคืนอุปกรณ์');
      return;
    }
    await onScheduleReturn(txId, apptDate, apptNotes);
    setSchedulingTxId(null);
    setApptDate('');
    setApptNotes('');
  };


  // Get upcoming transactions in 7 days
  const alertTransactions = transactions.filter(tx => {
    if (tx.status !== 'borrowed') return false;
    const todayCopy = new Date();
    todayCopy.setHours(0, 0, 0, 0);
    const dueDateCopy = new Date(tx.dueDate);
    dueDateCopy.setHours(0, 0, 0, 0);
    const diffTime = dueDateCopy.getTime() - todayCopy.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  });

  const newestTransactions = transactions.slice().reverse().slice(0, 5);

  // Dynamic calculation for SVG interactive bar charts
  const monthlyData = React.useMemo(() => {
    const result = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = d.toLocaleDateString('th-TH', { month: 'short' });
      const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

      const monthBorrows = transactions.filter(tx => tx.borrowDate && tx.borrowDate.startsWith(yearMonth));
      const monthReturns = transactions.filter(tx => tx.returnDate && tx.returnDate.startsWith(yearMonth));

      result.push({
        month: monthStr,
        borrows: monthBorrows.length,
        returns: monthReturns.length,
        deposit: monthBorrows.reduce((sum, tx) => sum + tx.items.reduce((s, it) => s + (it.deposit || 0), 0), 0)
      });
    }
    return result;
  }, [transactions]);

  const maxVal = Math.max(...monthlyData.map(d => d.borrows), ...monthlyData.map(d => d.returns), 5);

  // Bifurcate dashboard for General Public (Borrower) role
  if (currentUser.role === 'borrower') {
    const borrowerActiveTransactions = transactions.filter(tx =>
      (tx.borrowerName === currentUser.name || tx.borrowerPhone === currentUser.phone) &&
      (tx.status === 'borrowed' || tx.status === 'pending_payment')
    );
    const borrowerHistoryTransactions = transactions.filter(tx =>
      (tx.borrowerName === currentUser.name || tx.borrowerPhone === currentUser.phone) &&
      (tx.status === 'returned' || tx.status === 'canceled')
    );

    return (
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <Activity className="w-8 h-8 text-[#D4AF37]" />
          <h2 className="text-2xl font-bold text-[#1C1C1E]">แดชบอร์ดของคุณ</h2>
        </div>

        <div className="bg-[#FAF7F2] p-6 rounded-[2rem] border border-[#E8DCC8] shadow-sm space-y-5">
          <h3 className="text-base font-bold text-[#4A3D2F] flex items-center gap-2 font-serif tracking-wide">
            <Activity className="w-5 h-5 text-[#D8A86C]" />
            เครื่องมือแพทย์ประเภทต่าง ๆ ที่ท่านกำลังทำสัญญายืม / รอติดต่อชำระ
          </h3>

          {borrowerActiveTransactions.length === 0 ? (
            <div className="p-10 border-2 border-dashed border-[#E8DCC8] rounded-2xl text-center text-[#8B7C69] space-y-4">
              <p className="text-xs font-medium font-serif tracking-wide">ยังไม่พบประวัติรายละเอียดการยืมใช้งานของคุณในขณะนี้</p>
              <p className="text-xs font-medium font-serif tracking-wide text-[#8B7C69]/80 mt-2">กรุณาติดต่อเจ้าหน้าที่เพื่อดำเนินการยืมอุปกรณ์ทางการแพทย์</p>
            </div>
          ) : (
            <div className="space-y-4">
              {borrowerActiveTransactions.map(tx => (
                <div key={tx.id} className="border border-slate-100 p-4 rounded-xl space-y-3 bg-slate-50/40">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b border-slate-100 pb-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded text-[10px]">{tx.id}</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-600">วันที่ยืมใช้งาน: {formatThaiDate(tx.borrowDate)}</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-rose-600 font-bold">ครบกำหนดส่งคืน: {formatThaiDate(tx.dueDate)}</span>
                    </div>
                    <div>
                      {tx.status === 'pending_payment' && (
                        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-bold text-[10px]">
                          📢 รอติดต่อวางเงินค้ำมัดจำ ({tx.items.reduce((s, i) => s + i.deposit, 0).toLocaleString()} บาท)
                        </span>
                      )}
                      {tx.status === 'borrowed' && (
                        <span className="px-2.5 py-1 bg-sky-50 text-sky-700 rounded-lg font-bold text-[10px]">
                          ✓ ยืมไปบริการที่บ้านเรียบร้อย
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">อุปกรณ์ที่เบิกยืม:</p>
                      <ul className="text-xs text-slate-700 mt-1 space-y-1">
                        {tx.items.map((it, idx) => (
                          <li key={idx} className="font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                            {it.name} <span className="text-[10px] text-slate-400 font-mono">(S/N: {it.serialNumber})</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white p-3.5 border border-slate-100 rounded-lg">
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2 border-b border-slate-50 pb-1.5">
                        <Clock className="w-4 h-4 text-sky-500" />
                        ขอนัดหมายลงคิววันส่งคืนอุปกรณ์ทางการแพทย์
                      </h4>

                      {tx.status !== 'borrowed' ? (
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          * ท่านจะจองสิทธิ์นัดคืนได้ก็ต่อเมื่อเอกสารสัญญายืมมีผลสมบูรณ์และได้วางมัดจำเงินเรียบร้อยแล้ว
                        </p>
                      ) : tx.returnAppointmentDate ? (
                        <div className="space-y-1 bg-sky-50/50 p-2.5 rounded border border-sky-100 text-sky-950 text-xs text-left">
                          <p className="font-bold">นัดจองส่งคืนโรงพยาบาลสำเร็จ:</p>
                          <p className="font-mono mt-0.5">&bull; วันที่ขอนัดส่ง: <strong className="text-sky-800 font-extrabold">{tx.returnAppointmentDate}</strong></p>
                          {tx.returnAppointmentNotes && <p className="text-[11px] text-sky-800 mt-0.5">&bull; คำอธิบาย: {tx.returnAppointmentNotes}</p>}
                          <button
                            onClick={() => {
                              setSchedulingTxId(tx.id);
                              setApptDate(tx.returnAppointmentDate || '');
                              setApptNotes(tx.returnAppointmentNotes || '');
                            }}
                            className="text-[10px] text-sky-600 hover:text-sky-800 font-bold underline block mt-2 cursor-pointer"
                          >
                            ต้องการเปลี่ยนวันและเวลาจองคืน &rarr;
                          </button>
                        </div>
                      ) : schedulingTxId === tx.id ? (
                        <div className="space-y-2 text-left">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">วันที่นัดคืน:</label>
                              <input
                                type="date"
                                required
                                value={apptDate}
                                onChange={(e) => setApptDate(e.target.value)}
                                className="w-full text-[10px] p-1.5 bg-slate-50 border border-slate-200 rounded font-semibold focus:ring-1 focus:ring-sky-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">ธุระส่งคืน / หมายเหตุ:</label>
                              <input
                                type="text"
                                placeholder="เช่น นำส่งโดยญาติช่วงเช้า"
                                value={apptNotes}
                                onChange={(e) => setApptNotes(e.target.value)}
                                className="w-full text-[10px] p-1.5 bg-slate-50 border border-slate-200 rounded font-semibold focus:ring-1 focus:ring-sky-500"
                              />
                            </div>
                          </div>
                          <div className="flex gap-2 justify-end text-[10px]">
                            <button
                              onClick={() => setSchedulingTxId(null)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 font-bold rounded text-slate-600 transition-colors"
                            >
                              ยกเลิก
                            </button>
                            <button
                              onClick={() => handlePreScheduleSubmit(tx.id)}
                              className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 font-bold rounded text-white transition-colors"
                            >
                              ยืนยันจองเวลานัดส่งคืน
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            แจ้งเจ้าหน้าที่ศูนย์เครื่องมือล่วงหน้าเมื่อประเมินไม่ใช้เครื่องแล้ว เพื่อการจัดคิวรับกลับมาซ่อมบำรุง
                          </p>
                          <button
                            onClick={() => {
                              setSchedulingTxId(tx.id);
                              setApptDate(new Date().toISOString().split('T')[0]);
                            }}
                            className="mt-2 text-xs font-bold text-sky-600 hover:text-sky-800 border-2 border-dashed border-sky-400 bg-sky-50/40 py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            📅 จองนัดคิวคืนของล่วงหน้า
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {borrowerHistoryTransactions.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">
              ประวัติสัญญายืมออุปกรณ์ทางการแพทย์เสร็จสมบูรณ์รพ.
            </h3>
            <div className="divide-y divide-slate-100">
              {borrowerHistoryTransactions.map(tx => (
                <div key={tx.id} className="py-2.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono font-bold text-slate-700 block">{tx.id}</span>
                    <span className="text-slate-500 font-semibold">{tx.items.map(i => i.name).join(', ')}</span>
                  </div>
                  <div className="text-right">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold">
                      {tx.status === 'returned' ? 'ส่งคืนอุปกรณ์คลังแล้ว' : 'ยกเลิกสัญญายืมแล้ว'}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">ประเมินส่งคืนเมื่อ: {formatThaiDate(tx.returnDate)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Bifurcate dashboard for General Public (citizen) role
  if (currentUser.role === 'citizen') {
    return (
      <LandingPage
        announcements={announcements || []}
        equipment={equipment}
        transactions={transactions}
        currentUser={currentUser}
        onShowSteps={() => setShowStepsModal(true)}
        onLoginClick={() => onNavigateToTab('login')}
        onDashboardClick={() => {
          if (onRestoreUser) {
            onRestoreUser();
          } else {
            window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
          }
        }}
        systemName={systemName}
        systemSubName={systemSubName}
        systemLogo={systemLogo}
      >
        {/* Steps Modal */}
        {showStepsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[#2C1F16]/40 backdrop-blur-sm" onClick={() => setShowStepsModal(false)}></div>
            <div className="bg-white rounded-3xl w-full max-w-2xl relative z-10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="bg-[#FAF7F2] p-6 border-b border-[#E8DCC8] flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-lg border border-[#E8DCC8]">💡</div>
                  <h2 className="text-xl font-bold text-[#4A3D2F]">ขั้นตอนการยืมอุปกรณ์ ตั้งแต่ต้นจนจบ</h2>
                </div>
                <button onClick={() => setShowStepsModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white hover:bg-slate-100 text-slate-500 transition-colors shadow-sm border border-[#E8DCC8]">✕</button>
              </div>

              {/* Content */}
              <div className="p-6 md:p-8 overflow-y-auto space-y-6">
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-[1.4rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-[#E8DCC8]">
                  {[
                    { title: '1. ตรวจสอบอุปกรณ์', desc: 'เลือกดูอุปกรณ์ที่ต้องการผ่านระบบออนไลน์ และตรวจสอบจำนวนคงเหลือในคลังจากหน้านี้ได้เลย' },
                    { title: '2. กรอกฟอร์มขอยืม', desc: 'กดปุ่ม "เพิ่มการยืมอุปกรณ์" แล้วกรอกข้อมูลผู้ยืม ผู้ป่วย และเลือกอุปกรณ์ที่ต้องการให้ครบถ้วน' },
                    { title: '3. รอการติดต่อกลับ', desc: 'เมื่อส่งข้อมูลเรียบร้อย เจ้าหน้าที่จะทำการตรวจสอบข้อมูลและโทรติดต่อกลับเพื่อยืนยันการยืม' },
                    { title: '4. รับอุปกรณ์และทำสัญญา', desc: 'เดินทางมาที่ศูนย์ฯ ตามนัดหมาย โปรดเตรียมบัตรประชาชนตัวจริงและเงินสดสำหรับวางมัดจำ (ตามประเภทอุปกรณ์)' },
                    { title: '5. การใช้งานและการดูแล', desc: 'นำอุปกรณ์ไปใช้งานตามคำแนะนำของแพทย์ และทำความสะอาดตามคู่มืออย่างสม่ำเสมอเพื่อสุขอนามัย' },
                    { title: '6. การส่งคืนอุปกรณ์', desc: 'เมื่อเสร็จสิ้นการใช้งาน ให้นำอุปกรณ์ในสภาพสมบูรณ์มาส่งคืนที่ศูนย์ฯ เพื่อรับเงินมัดจำคืนเต็มจำนวน' }
                  ].map((step, idx) => (
                    <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-white bg-[#D8A86C] text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-bold text-lg">
                        {idx + 1}
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-[#FAF7F2] p-5 rounded-2xl border border-[#E8DCC8] shadow-sm hover:shadow-md transition-shadow">
                        <h4 className="font-bold text-[#4A3D2F] text-[15px] mb-1.5">{step.title}</h4>
                        <p className="text-xs text-[#6D5A46] leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end shrink-0">
                <button onClick={() => setShowStepsModal(false)} className="px-6 py-2.5 bg-[#4A3D2F] hover:bg-[#3B2818] text-white rounded-xl font-bold shadow transition-colors text-sm">
                  เข้าใจแล้ว ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Equipment is now handled in LandingPage directly */}

      </LandingPage>
    );
  }

  // Active Return Bookings for Staff, Admin, PR to view
  const returnBookings = transactions.filter(t => t.status === 'borrowed' && t.returnAppointmentDate);

  if (currentUser.role === 'pr') {
    const dueTransactions = transactions
      .filter(tx => tx.status === 'borrowed')
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    return (
      <div className="space-y-6">

        {/* 1. รายการครบกำหนดคืน */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600 animate-pulse" />
                1. รายการครบกำหนดคืน
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                รายการสัญญาผู้ป่วยติดเตียงที่ยืมอุปกรณ์อยู่และต้องทำการติดตามรับคืนตามกำหนดนัดหมาย
              </p>
            </div>
            <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full font-bold text-xs font-mono">
              กำลังยืม {dueTransactions.length} รายการ
            </span>
          </div>

          {dueTransactions.length === 0 ? (
            <div className="p-10 border border-dashed border-slate-150 rounded-xl text-center text-slate-400 text-xs italic font-semibold">
              ไม่มีข้อมูลอุปกรณ์กำลังยืมใช้งานค้างคืนในขณะนี้
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-150 rounded-xl">
              <table className="w-full text-left text-xs mb-0">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-150 font-bold">
                    <th className="p-3">เลขสัญญา</th>
                    <th className="p-3">กำหนดส่งคืน</th>
                    <th className="p-3">ผู้ยืม / คนไข้</th>
                    <th className="p-3">อุปกรณ์ค้ำประกัน</th>
                    <th className="p-3">หมายเหตุคนไข้</th>
                    <th className="p-3 text-right">ดำเนินการเคาเตอร์</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                  {dueTransactions.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-bold text-sky-700">{t.id}</td>
                      <td className="p-3 font-mono text-rose-600 font-extrabold">{formatThaiDate(t.dueDate)}</td>
                      <td className="p-3">
                        <strong>{(t as any).borrowerTitle || ''}{t.borrowerName} {(t as any).borrowerLastName || ''}</strong>
                        <span className="text-[10px] text-slate-400 font-normal block">{t.borrowerPhone}</span>
                      </td>
                      <td className="p-3">
                        <span className="text-slate-800 font-bold">{t.items.map(i => i.name).join(', ')}</span>
                      </td>
                      <td className="p-3 text-[11px] text-slate-500 font-normal">-</td>
                      <td className="p-3 text-right">
                        <span className="text-slate-400 italic font-normal text-[10px]">โปรดติดตาม</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 2. สถานะคลังอุปกรณ์ */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-rose-500 animate-pulse" />
                2. สถานะคลังอุปกรณ์
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                ระดับสินค้าคงคลังปัจจุบันเปรียบเทียบในศูนย์เครื่องมือ พร้อมใช้, ถูกยืม และซ่อมบำรุง
              </p>
            </div>
            <button
              onClick={() => onNavigateToTab('borrow-form')}
              className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-full font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" /> ลงทะเบียนจอง
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {equipment.slice((prEquipmentPage - 1) * 4, prEquipmentPage * 4).map(eq => {
              const availableCount = eq.items.filter(item => item.itemStatus === 'available').length;
              const borrowedCount = eq.items.filter(item => item.itemStatus === 'borrowed').length;
              const repairCount = eq.items.filter(item => item.itemStatus === 'repair' || item.itemStatus === 'damaged').length;

              return (
                <div
                  key={eq.id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group/card cursor-pointer hover:shadow-md hover:border-sky-200 transition-all relative"
                  onClick={() => onNavigateToTab('borrow-form')}
                >
                  {/* Product Image Banner */}
                  <div className="h-36 bg-slate-100 relative overflow-hidden">
                    {eq.imageUrl ? (
                      <img
                        src={eq.imageUrl}
                        alt={eq.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as any).src = 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-50">
                        <span className="text-[10px] text-slate-400 font-bold">ไม่มีรูปภาพ</span>
                      </div>
                    )}

                    {/* Float Category Tag */}
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-white/90 backdrop-blur-sm text-sky-700 text-[10px] font-bold rounded-md shadow-xs border border-slate-100/50">
                      {eq.type}
                    </span>
                  </div>

                  {/* Card Details */}
                  <div className="p-3.5 flex flex-col flex-grow">
                    <h3 className="text-sm font-extrabold text-slate-900 leading-snug line-clamp-2">
                      {eq.name}
                    </h3>

                    <div className="mt-1 flex justify-between items-center text-[10px] text-slate-500 font-medium border-b border-slate-100 pb-2">
                      <span className="font-mono">{eq.id}</span>
                      <span>ทั้งหมด {eq.items.length} เครื่อง</span>
                    </div>

                    <div className="mt-auto pt-2">
                      <div className="grid grid-cols-3 gap-1.5">
                        <div className="bg-emerald-50 rounded-lg p-1 text-center border border-emerald-100/50">
                          <p className="text-[9px] text-emerald-600 font-bold mb-0.5">พร้อมใช้</p>
                          <p className="font-black text-emerald-700 text-xs">{availableCount}</p>
                        </div>
                        <div className="bg-amber-50 rounded-lg p-1 text-center border border-amber-100/50">
                          <p className="text-[9px] text-amber-600 font-bold mb-0.5">ถูกยืม</p>
                          <p className="font-black text-amber-700 text-xs">{borrowedCount}</p>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-1 text-center border border-slate-200/50">
                          <p className="text-[9px] text-slate-500 font-bold mb-0.5">ซ่อมบำรุง</p>
                          <p className="font-black text-slate-700 text-xs">{repairCount}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {equipment.length > 4 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-2 text-[10px] text-slate-400">
              <span>หน้า {prEquipmentPage} จาก {Math.ceil(equipment.length / 4)} (รวม {equipment.length} รายการ)</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setPrEquipmentPage(p => Math.max(1, p - 1))}
                  disabled={prEquipmentPage === 1}
                  className="px-3 py-1 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 border border-slate-200 rounded text-slate-600 font-bold transition-colors cursor-pointer"
                >
                  &larr; ก่อนหน้า
                </button>
                <button
                  onClick={() => setPrEquipmentPage(p => Math.min(Math.ceil(equipment.length / 4), p + 1))}
                  disabled={prEquipmentPage === Math.ceil(equipment.length / 4)}
                  className="px-3 py-1 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 border border-slate-200 rounded text-slate-600 font-bold transition-colors cursor-pointer"
                >
                  ถัดไป &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Active Return Bookings for Staff, Admin to view
  return (
    <div className="space-y-6">

      {/* 1. คิวจองคืนคลังอุปกรณ์ */}
      {['staff', 'admin'].includes(currentUser.role) && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600 animate-pulse" />
                1. คิวจองคืนคลังอุปกรณ์
              </h3>
            </div>
            <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full font-bold text-xs font-mono">
              มี {returnBookings.length} คิวค้างนัด
            </span>
          </div>

          {returnBookings.length === 0 ? (
            <div className="p-10 border border-dashed border-slate-150 rounded-xl text-center text-slate-400 text-xs italic font-semibold">
              ไม่มีคิวจองคืนคลังอุปกรณ์ในขณะนี้
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-150 rounded-xl">
              <table className="w-full text-left text-xs mb-0">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-150 font-bold">
                    <th className="p-3">เลขสัญญา</th>
                    <th className="p-3">วันขอนัดส่งคืน</th>
                    <th className="p-3">ผู้ยืม / คนไข้</th>
                    <th className="p-3">อุปกรณ์ค้ำประกัน</th>
                    <th className="p-3">หมายเหตุคนไข้</th>
                    <th className="p-3 text-right">ดำเนินการเคาเตอร์</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                  {returnBookings.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-bold text-sky-700">{t.id}</td>
                      <td className="p-3 font-mono text-emerald-700 font-extrabold">{t.returnAppointmentDate}</td>
                      <td className="p-3">
                        <strong>{t.borrowerName}</strong>
                        <span className="text-[10px] text-slate-400 font-normal block">{t.borrowerPhone}</span>
                      </td>
                      <td className="p-3">
                        <span className="text-slate-800 font-bold">{t.items.map(i => i.name).join(', ')}</span>
                      </td>
                      <td className="p-3 text-[11px] text-slate-500 font-normal">{t.returnAppointmentNotes || '-'}</td>
                      <td className="p-3 text-right">
                        {currentUser.role === 'staff' || currentUser.role === 'admin' ? (
                          <button
                            onClick={() => onNavigateToTab('return-form')}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] transition-colors cursor-pointer"
                          >
                            ประเมินคืนคลัง
                          </button>
                        ) : (
                          <span className="text-slate-400 italic font-normal text-[10px]">โปรดส่งต่อให้ฝ่ายศูนย์ฯ</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Grid Stats */}
      {true && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Widget 1: All equipment */}
          <div className="card-m card-m-total">
            <div className="card-m-container">
              <div className="geom-heart"></div>
            </div>
            <div className="card-m-header">
              <span>อุปกรณ์ทั้งหมด</span>
              <span>ในระบบยืม-คืน</span>
            </div>
            <span className="card-m-temp">{stats.totalEquipment}</span>
            <div className="card-m-scale">
              <span>รายการ</span>
            </div>
          </div>

          {/* Widget 2: Ready for Borrow */}
          <div className="card-m card-m-ready">
            <div className="card-m-container">
              <div className="geom-check"></div>
            </div>
            <div className="card-m-header">
              <span>พร้อมใช้</span>
              <span>อุปกรณ์ที่ว่าง</span>
            </div>
            <span className="card-m-temp">{stats.availableEquipment}</span>
            <div className="card-m-scale">
              <span>รายการ</span>
            </div>
          </div>

          {/* Widget 3: Active borrowings */}
          <div className="card-m card-m-inuse">
            <div className="card-m-container">
              <div className="geom-pulse"></div>
            </div>
            <div className="card-m-header">
              <span>ยืมใช้งาน</span>
              <span>ถูกยืมไปแล้ว</span>
            </div>
            <span className="card-m-temp">{stats.borrowedEquipment}</span>
            <div className="card-m-scale">
              <span>รายการ</span>
            </div>
          </div>

          {/* Widget 4: Repairing */}
          <div className="card-m card-m-repair">
            <div className="card-m-container">
              <div className="geom-ban"></div>
            </div>
            <div className="card-m-header">
              <span>ซ่อมบำรุง</span>
              <span>ส่งซ่อม</span>
            </div>
            <span className="card-m-temp">{stats.repairEquipment}</span>
            <div className="card-m-scale">
              <span>รายการ</span>
            </div>
          </div>

        </div>
      )}

      {/* Second Row: Additional Quick KPIs */}
      {true && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          {/* KPI 1: Wait Paid */}
          <div className="card-m card-m-wait cursor-pointer" onClick={() => onNavigateToTab('finance')}>
            <div className="card-m-container">
              <div className="geom-clock">
                <div className="geom-clock-inner">
                  <div className="geom-clock-hand-1"></div>
                  <div className="geom-clock-hand-2"></div>
                </div>
              </div>
            </div>
            <div className="card-m-header">
              <span>รอชำระค่าประกัน</span>
              <span>รายการค้างชำระทั้งหมด</span>
            </div>
            <span className="card-m-temp">{stats.pendingPaymentCount}</span>
            <div className="card-m-scale">
              <span>สัญญายืม &rarr;</span>
            </div>
          </div>

          {/* KPI 2: Held Deposits */}
          <div className="card-m card-m-deposit">
            <div className="card-m-container">
              <div className="geom-shield">
                <div className="geom-shield-inner">
                  <div className="geom-coin"></div>
                </div>
              </div>
            </div>
            <div className="card-m-header">
              <span>เงินประกันของเสียหาย</span>
              <span>พร้อมคืนเมื่อส่งมอบ</span>
            </div>
            <span className="card-m-temp">{stats.revenueDeposit.toLocaleString()}</span>
            <div className="card-m-scale">
              <span>บาท</span>
            </div>
          </div>

          {/* KPI 3: Fines Collected */}
          <div className="card-m card-m-fines">
            <div className="card-m-container">
              <div className="geom-ticket">
                <div className="geom-ticket-line"></div>
                <div className="geom-ticket-line short"></div>
                <div className="geom-ticket-badge"></div>
              </div>
            </div>
            <div className="card-m-header">
              <span>ค่าปรับ</span>
              <span>นำเข้าส่วนทุนพัฒนา</span>
            </div>
            <span className="card-m-temp">{stats.revenueFines.toLocaleString()}</span>
            <div className="card-m-scale">
              <span>บาท</span>
            </div>
          </div>

        </div>
      )}

      {/* Main Grid: Data trends and Pie chart */}
      {true && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Visual borrowing trend chart using elegant SVG layout */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs lg:col-span-7 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-md font-bold text-slate-800">แนวโน้มสถิติการยืมอุปกรณ์ทางการแพทย์</h3>
                <p className="text-xs text-slate-400">สแกนยอดความต้องการยืมคืนอุปกรณ์สะสม รอบ 6 เดือนล่าสุด</p>
              </div>
              <div className="flex gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-3 h-3 rounded-full bg-sky-500"></span> ยืม (ชุด)
                </span>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span> คืน (ชุด)
                </span>
              </div>
            </div>

            <div className="flex-1 min-h-[220px] flex items-end justify-between px-2 pt-4">
              {monthlyData.map((data, idx) => {
                const bHeight = `${(data.borrows / maxVal) * 100}%`;
                const rHeight = `${(data.returns / maxVal) * 100}%`;
                return (
                  <div key={idx} className="flex flex-col items-center gap-2 w-12 flex-1 group">
                    <div className="w-full h-36 flex items-end justify-center gap-1.5 pb-1">
                      {/* Borrow bar */}
                      <div
                        style={{ height: bHeight }}
                        className="w-3 bg-sky-500 rounded-t-sm hover:bg-sky-600 transition-all duration-300 relative"
                        title={`ยืม ${data.borrows}`}
                      >
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white rounded text-[10px] px-1.5 py-0.5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10">
                          ยืม {data.borrows}
                        </div>
                      </div>
                      {/* Return bar */}
                      <div
                        style={{ height: rHeight }}
                        className="w-3 bg-emerald-500 rounded-t-sm hover:bg-emerald-600 transition-all duration-300 relative"
                        title={`คืน ${data.returns}`}
                      >
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white rounded text-[10px] px-1.5 py-0.5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10">
                          คืน {data.returns}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-500">{data.month}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 flex justify-between">
              <span>* พฤษภาคมเป็นสถิติเรียลไทม์บันทึกโดยเจ้าหน้าที่</span>
              <span className="text-sky-600 font-bold hover:underline cursor-pointer" onClick={() => onNavigateToTab('reports')}>
                เปิดรายงานสรุปทั้งหมด &rarr;
              </span>
            </div>
          </div>

          {/* Equipment Status Pie Chart */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs lg:col-span-5 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-md font-bold text-slate-800">สัดส่วนสถานะอุปกรณ์</h3>
              <div className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">ทั้งหมด {stats.totalEquipment} ชิ้น</div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center pt-2">
              <div className="relative w-full flex items-center justify-center bg-[#e0f2fe] rounded-3xl py-8 mb-6 overflow-visible border border-sky-100 shadow-inner">
                {(() => {
                  const cx = 150;
                  const cy = 150;
                  const maxR = 100;
                  const total = stats.totalEquipment || 1;
                  
                  const getR = (val) => {
                    if (val === 0) return 0;
                    const ratio = val / total;
                    return 50 + (maxR - 50) * Math.sqrt(ratio); // min radius 50
                  };

                  const wedges = [
                    { val: stats.availableEquipment, color: '#2563eb', angle: 150, label: 'พร้อมใช้', id: 'ready' }, // Blue
                    { val: stats.repairEquipment, color: '#dc2626', angle: 270, label: 'ส่งซ่อม', id: 'repair' }, // Red
                    { val: stats.borrowedEquipment, color: '#f59e0b', angle: 30, label: 'ถูกยืม', id: 'borrowed' } // Yellow
                  ];

                  return (
                    <svg viewBox="0 0 300 300" className="w-full max-w-[280px] drop-shadow-sm overflow-visible">
                      {/* Background concentric circles for depth */}
                      <circle cx={cx} cy={cy} r={maxR} fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
                      <circle cx={cx} cy={cy} r={maxR * 0.6} fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
                      <circle cx={cx} cy={cy} r={maxR * 0.25} fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
                      
                      {wedges.map((w) => {
                        if (w.val === 0) return null;
                        const R = getR(w.val);
                        const r = R / 2;
                        const C = 2 * Math.PI * r;
                        const dash = C / 3 - 2; // slight gap
                        
                        // Indicator line
                        const midAngle = w.angle + 60;
                        const rad = midAngle * (Math.PI / 180);
                        const labelR = 135;
                        const lineStartX = cx + R * Math.cos(rad);
                        const lineStartY = cy + R * Math.sin(rad);
                        const lineEndX = cx + labelR * Math.cos(rad);
                        const lineEndY = cy + labelR * Math.sin(rad);
                        const percent = Math.round((w.val / total) * 100);

                        return (
                          <g key={w.id}>
                            <circle 
                              cx={cx} cy={cy} r={r} 
                              stroke={w.color} 
                              strokeWidth={R} 
                              fill="none" 
                              strokeDasharray={`${dash} ${C}`} 
                              transform={`rotate(${w.angle} ${cx} ${cy})`}
                              style={{ filter: 'drop-shadow(2px 5px 8px rgba(0,0,0,0.25))' }}
                              className="transition-all duration-700"
                            />
                            
                            {/* Line & Label */}
                            <line x1={lineStartX} y1={lineStartY} x2={lineEndX} y2={lineEndY} stroke="#64748b" strokeWidth="1" />
                            <circle cx={lineEndX} cy={lineEndY} r="2.5" fill="#64748b" />
                            <text 
                              x={lineEndX + (midAngle > 90 && midAngle < 270 ? -8 : 8)} 
                              y={lineEndY + 6} 
                              fontSize="14" 
                              fill="#334155" 
                              fontWeight="900" 
                              textAnchor={midAngle > 90 && midAngle < 270 ? "end" : "start"}
                            >
                              {percent}%
                            </text>
                            <text 
                              x={lineEndX + (midAngle > 90 && midAngle < 270 ? -8 : 8)} 
                              y={lineEndY - 10} 
                              fontSize="13" 
                              fill="#64748b" 
                              fontWeight="bold"
                              textAnchor={midAngle > 90 && midAngle < 270 ? "end" : "start"}
                            >
                              {w.label}
                            </text>
                          </g>
                        );
                      })}

                      {/* Central Dark Circle */}
                      <circle cx={cx} cy={cy} r="36" fill="#1e293b" style={{ filter: 'drop-shadow(0px 8px 12px rgba(0,0,0,0.4))' }} />
                      
                      {/* Total Number */}
                      <text x={cx} y={cy + 1} fill="#ffffff" fontSize="26" fontWeight="900" textAnchor="middle" dominantBaseline="central">
                        {total}
                      </text>
                    </svg>
                  );
                })()}
              </div>

              <div className="w-full grid grid-cols-3 gap-2 px-2 mt-2">
                <div className="flex flex-col items-center text-center p-2 rounded-lg bg-blue-50 border border-blue-100 shadow-xs">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                    <span className="text-xs font-bold text-slate-600">พร้อมใช้</span>
                  </div>
                  <span className="text-sm font-bold text-blue-700">{stats.availableEquipment}</span>
                </div>
                <div className="flex flex-col items-center text-center p-2 rounded-lg bg-amber-50 border border-amber-100 shadow-xs">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <span className="text-xs font-bold text-slate-600">ถูกยืม</span>
                  </div>
                  <span className="text-sm font-bold text-amber-600">{stats.borrowedEquipment}</span>
                </div>
                <div className="flex flex-col items-center text-center p-2 rounded-lg bg-red-50 border border-red-100 shadow-xs">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                    <span className="text-xs font-bold text-slate-600">ส่งซ่อม</span>
                  </div>
                  <span className="text-sm font-bold text-red-700">{stats.repairEquipment}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Recent logs - moved to bottom */}
      <div className="mb-8 mt-2 bg-white rounded-xl border border-slate-100 shadow-xs flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800">รายการยืมล่าสุด</h3>
            <p className="text-xs text-slate-400 mt-1">จัดการและติดตามสถานะการยืมอุปกรณ์ทางการแพทย์</p>
          </div>
          <button
            onClick={() => onNavigateToTab('borrow-form')}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" /> สัญญายืมใหม่
          </button>
        </div>

        {/* Filters and Search */}
        <div className="p-4 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50 border-b border-slate-100">
          <div className="flex bg-white rounded-full p-1 border border-slate-200 overflow-x-auto w-full md:w-auto">
            <button 
              onClick={() => { setRecentTxTab('all'); setRecentTxPage(1); }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 ${recentTxTab === 'all' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            >ทั้งหมด</button>
            <button 
              onClick={() => { setRecentTxTab('borrowed'); setRecentTxPage(1); }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 ${recentTxTab === 'borrowed' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            >กำลังใช้งาน</button>
            <button 
              onClick={() => { setRecentTxTab('overdue'); setRecentTxPage(1); }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 ${recentTxTab === 'overdue' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            >เกินกำหนด</button>
            <button 
              onClick={() => { setRecentTxTab('returned'); setRecentTxPage(1); }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 ${recentTxTab === 'returned' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            >คืนแล้ว</button>
          </div>
          <div className="relative w-full md:w-64">
            <input 
              type="text" 
              placeholder="ค้นหาในตาราง..." 
              value={recentTxSearch}
              onChange={(e) => { setRecentTxSearch(e.target.value); setRecentTxPage(1); }}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all text-slate-700 bg-white"
            />
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs mb-0 whitespace-nowrap">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <th className="px-6 py-4">รหัสสัญญา</th>
                <th className="px-6 py-4">ชื่อผู้ยืม</th>
                <th className="px-6 py-4">วันที่ยืม</th>
                <th className="px-6 py-4">กำหนดคืน</th>
                <th className="px-6 py-4">อุปกรณ์</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {(() => {
                const today = new Date();
                today.setHours(0,0,0,0);
                
                let filtered = transactions.slice().reverse().filter(tx => {
                  const isOverdue = tx.status === 'borrowed' && new Date(tx.dueDate) < today;
                  
                  if (recentTxTab === 'borrowed' && (tx.status !== 'borrowed' || isOverdue)) return false;
                  if (recentTxTab === 'overdue' && !isOverdue) return false;
                  if (recentTxTab === 'returned' && tx.status !== 'returned') return false;
                  
                  if (recentTxSearch) {
                    const searchLower = recentTxSearch.toLowerCase();
                    return tx.id.toLowerCase().includes(searchLower) || 
                           tx.borrowerName.toLowerCase().includes(searchLower) ||
                           (tx.borrowerPhone && tx.borrowerPhone.includes(searchLower)) ||
                           tx.items.some(it => it.name.toLowerCase().includes(searchLower));
                  }
                  return true;
                });

                const itemsPerPage = 5;
                const totalPages = Math.ceil(filtered.length / itemsPerPage);
                const paginated = filtered.slice((recentTxPage - 1) * itemsPerPage, recentTxPage * itemsPerPage);

                if (filtered.length === 0) {
                  return (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-semibold italic">ไม่พบข้อมูลที่ค้นหา</td>
                    </tr>
                  );
                }

                return paginated.map(tx => {
                  const isOverdue = tx.status === 'borrowed' && new Date(tx.dueDate) < today;
                  
                  let badgeClass = 'bg-slate-100 text-slate-600';
                  let badgeLabel = tx.status;
                  if (tx.status === 'pending_payment') {
                    badgeClass = 'bg-rose-100 text-rose-700';
                    badgeLabel = 'รอชำระมัดจำ';
                  } else if (tx.status === 'borrowed') {
                    badgeClass = 'bg-emerald-100 text-emerald-700';
                    badgeLabel = 'กำลังใช้งาน';
                    if (isOverdue) {
                       badgeClass = 'bg-rose-100 text-rose-700';
                       badgeLabel = 'เกินกำหนด';
                    }
                  } else if (tx.status === 'returned') {
                    badgeClass = 'bg-slate-100 text-slate-600';
                    badgeLabel = 'คืนแล้ว';
                  } else if (tx.status === 'canceled') {
                    badgeClass = 'bg-slate-100 text-slate-400';
                    badgeLabel = 'ยกเลิก';
                  }

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 font-mono font-bold text-slate-800">{tx.id}</td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{tx.borrowerTitle || ''}{tx.borrowerName} {tx.borrowerLastName || ''}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{tx.borrowerPhone || '-'}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{formatThaiDate(tx.borrowDate)}</td>
                      <td className="px-6 py-4 font-medium">
                        {tx.status === 'returned' && tx.returnDate ? (
                          <span className="text-slate-500">{formatThaiDate(tx.returnDate)}</span>
                        ) : (
                          <span className={isOverdue ? 'text-rose-500' : 'text-slate-500'}>{formatThaiDate(tx.dueDate)}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          {tx.items.map((item: any, i: number) => (
                            <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-semibold w-max truncate max-w-[120px]">
                              {item.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeClass}`}>{badgeLabel}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button 
                          onClick={() => onSelectTx(tx, tx.status === 'returned' ? 'return_receipt' : 'borrow_agreement')}
                          className="text-blue-600 hover:text-blue-800 font-bold transition-colors cursor-pointer"
                        >
                          ดูรายละเอียด
                        </button>
                      </td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/30 rounded-b-xl">
          {(() => {
            const today = new Date();
            today.setHours(0,0,0,0);
            const filtered = transactions.slice().reverse().filter(tx => {
              const isOverdue = tx.status === 'borrowed' && new Date(tx.dueDate) < today;
              if (recentTxTab === 'borrowed' && (tx.status !== 'borrowed' || isOverdue)) return false;
              if (recentTxTab === 'overdue' && !isOverdue) return false;
              if (recentTxTab === 'returned' && tx.status !== 'returned') return false;
              if (recentTxSearch) {
                const searchLower = recentTxSearch.toLowerCase();
                return tx.id.toLowerCase().includes(searchLower) || 
                       tx.borrowerName.toLowerCase().includes(searchLower) ||
                       (tx.borrowerPhone && tx.borrowerPhone.includes(searchLower)) ||
                       tx.items.some(it => it.name.toLowerCase().includes(searchLower));
              }
              return true;
            });
            const itemsPerPage = 5;
            const totalPages = Math.ceil(filtered.length / itemsPerPage);
            const startItem = (recentTxPage - 1) * itemsPerPage + 1;
            const endItem = Math.min(recentTxPage * itemsPerPage, filtered.length);

            if (filtered.length === 0) return null;

            return (
              <>
                <div className="text-xs text-slate-500 font-medium">
                  แสดง {startItem} ถึง {endItem} จาก {filtered.length} รายการ
                </div>
                <div className="flex gap-1.5">
                  <button 
                    onClick={() => setRecentTxPage(p => Math.max(1, p - 1))}
                    disabled={recentTxPage === 1}
                    className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    &lt;
                  </button>
                  <button 
                    onClick={() => setRecentTxPage(p => Math.min(totalPages, p + 1))}
                    disabled={recentTxPage === totalPages}
                    className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    &gt;
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* 5. แผนที่พิกัดแสดงตำแหน่งที่ยืมอุปกรณ์การแพทย์ไปใช้สำหรับเจ้าหน้าที่ */}
      {['staff'].includes(currentUser.role) && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-450 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-sky-500"></span>
              </span>
              <h3 className="text-md font-extrabold text-slate-800">แผนที่พิกัดแสดงตำแหน่งที่ยืมอุปกรณ์ทางการแพทย์ (Leaflet Coords Map)</h3>
            </div>
            <p className="text-xs text-slate-400 font-semibold font-sans">
              แสดงพิกัดจริงของเตียงผู้ป่วย ถังออกซิเจน และเครื่องผลิตออกซิเจนที่กระจายบริการตามบ้านพักผู้ป่วยติดเตียงใน อ.ด่านซ้าย จ.เลย
            </p>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-50">
            {/* The Map Canvas Target */}
            <div
              ref={mapContainerRef}
              style={{ height: '400px', width: '100%' }}
              className="w-full h-[400px] z-10"
            />

            {/* Map Legend Floating Box */}
            <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-md z-45 text-[10px] font-bold space-y-1.5 min-w-[140px] font-sans">
              <p className="text-slate-800 border-b border-slate-100 pb-1 flex items-center gap-1">🗺️ คำอธิบายตำแหน่ง</p>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-rose-600 rounded-md border border-white flex items-center justify-center text-[7px] text-white">🏥</span>
                <span className="text-slate-600">รพ.สมเด็จพระยุพราชด่านซ้าย</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-sky-600 rounded-full border border-white flex items-center justify-center text-[6px] text-white">📍</span>
                <span className="text-slate-600">พิกัดเครื่องใช้สอยตามบ้าน ({mappedPins.length} ตร.)</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-2 text-[11px] font-medium text-slate-500 font-sans">
            <span className="font-bold text-slate-600 font-sans">💡 คำค้นแนะนำ:</span>
            <span>ท่านสามารถคลิกที่ปุ่มหมุด 📍 ในชุมชนแผนที่ เพื่อดูชื่อผู้รับบริการ เลขสัญญา และชื่อผู้ถือสิทธิตามพิกัดจีพีเอสจริง</span>
          </div>
        </div>
      )}

    </div>
  );
}

