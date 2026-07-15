import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  SlidersHorizontal,
  Printer, 
  Eye, 
  CheckCircle,
  HelpCircle,
  PlusCircle,
  ArrowRightLeft,
  X,
  ChevronLeft,
  Trash2,
  Plus,
  Archive,
  Download
} from 'lucide-react';
import { BorrowTransaction, Equipment } from '../types';

interface BorrowLedgerProps {
  transactions: BorrowTransaction[];
  equipment?: Equipment[];
  onSelectTx: (tx: BorrowTransaction, type: 'borrow_agreement' | 'return_receipt' | 'deposit_receipt') => void;
  onBorrowClick?: () => void;
  onReturnClick?: () => void;
  onEditWizard?: (tx: BorrowTransaction) => void;
  currentUserRole?: string;
  onRefreshData?: () => void;
}

import { formatThaiDate } from '../utils/date';

export default function BorrowLedger({ 
  transactions, 
  equipment = [],
  onSelectTx,
  onBorrowClick,
  onReturnClick,
  onEditWizard,
  currentUserRole,
  onRefreshData
}: BorrowLedgerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<'borrowDate' | 'dueDate' | 'id'>('borrowDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Edit / View Modal States
  const [selectedEditTx, setSelectedEditTx] = useState<BorrowTransaction | null>(null);
  const [borrowerTitle, setBorrowerTitle] = useState('นาย');
  const [borrowerName, setBorrowerName] = useState('');
  const [borrowerLastName, setBorrowerLastName] = useState('');
  const [borrowerPhone, setBorrowerPhone] = useState('');
  const [borrowerCitizenId, setBorrowerCitizenId] = useState('');
  const [borrowerAddress, setBorrowerAddress] = useState('');
  
  const [patientTitle, setPatientTitle] = useState('นาย');
  const [patientName, setPatientName] = useState('');
  const [patientLastName, setPatientLastName] = useState('');
  const [patientAge, setPatientAge] = useState<number | string>('');
  const [patientCitizenId, setPatientCitizenId] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAddress, setPatientAddress] = useState('');
  const [patientHealthScheme, setPatientHealthScheme] = useState('');
  const [patientProblemStance, setPatientProblemStance] = useState('');
  const [patientRequesterType, setPatientRequesterType] = useState('ผู้ป่วย');
  const [patientLatitude, setPatientLatitude] = useState('');
  const [patientLongitude, setPatientLongitude] = useState('');
  const [patientRelation, setPatientRelation] = useState('');
  
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [receiverDate, setReceiverDate] = useState('');
  const [lendingStaffName, setLendingStaffName] = useState('');
  
  const [adviceEquipStatus, setAdviceEquipStatus] = useState(false);
  const [adviceUsage, setAdviceUsage] = useState(false);
  const [adviceTroubleshoot, setAdviceTroubleshoot] = useState(false);
  const [adviceReturn, setAdviceReturn] = useState(false);

  const [borrowDate, setBorrowDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  
  const [returnAppointmentDate, setReturnAppointmentDate] = useState('');
  const [returnAppointmentNotes, setReturnAppointmentNotes] = useState('');
  const [txNotes, setTxNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Editable equipment items for the selected transaction
  const [editedItems, setEditedItems] = useState<{ equipmentId: string; itemId: string; name: string; serialNumber: string; deposit: number }[]>([]);

  // Swap Equipment State
  const [swapModalState, setSwapModalState] = useState<{
    isOpen: boolean;
    tx: BorrowTransaction | null;
    itemIndex: number | null;
    originalItem: any | null;
    view: 'same_type' | 'other_types';
    selectedEqId: string | null;
  }>({ isOpen: false, tx: null, itemIndex: null, originalItem: null, view: 'same_type', selectedEqId: null });
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(true);
  const [swapSearch, setSwapSearch] = useState('');
  const [swapping, setSwapping] = useState(false);

  const handleOpenEdit = (tx: BorrowTransaction) => {
    setSelectedEditTx(tx);
    setBorrowerTitle(tx.borrowerTitle || 'นาย');
    setBorrowerName(tx.borrowerName || '');
    setBorrowerLastName(tx.borrowerLastName || '');
    setBorrowerPhone(tx.borrowerPhone || '');
    setBorrowerCitizenId(tx.borrowerCitizenId || '');
    setBorrowerAddress(tx.borrowerAddress || '');
    
    setPatientTitle(tx.patientTitle || 'นาย');
    setPatientName(tx.patientName || '');
    setPatientLastName(tx.patientLastName || '');
    setPatientAge(tx.patientAge !== undefined ? tx.patientAge : '');
    setPatientCitizenId(tx.patientCitizenId || '');
    setPatientPhone(tx.patientPhone || '');
    setPatientAddress(tx.patientAddress || '');
    setPatientHealthScheme(tx.patientHealthScheme || '');
    setPatientProblemStance(tx.patientProblemStance || '');
    setPatientRequesterType(tx.patientRequesterType || 'ผู้ป่วย');
    setPatientLatitude(tx.patientLatitude || '');
    setPatientLongitude(tx.patientLongitude || '');
    setPatientRelation(tx.patientRelation || '');
    
    setReceiverName(tx.receiverName || '');
    setReceiverPhone(tx.receiverPhone || '');
    setReceiverDate(tx.receiverDate || '');
    setLendingStaffName(tx.lendingStaffName || '');
    
    setAdviceEquipStatus(!!tx.adviceEquipStatus);
    setAdviceUsage(!!tx.adviceUsage);
    setAdviceTroubleshoot(!!tx.adviceTroubleshoot);
    setAdviceReturn(!!tx.adviceReturn);

    setBorrowDate(tx.borrowDate || '');
    setDueDate(tx.dueDate || '');
    setReturnAppointmentDate(tx.returnAppointmentDate || '');
    setReturnAppointmentNotes(tx.returnAppointmentNotes || '');
    setTxNotes(tx.notes || '');
    setEditedItems([...tx.items]);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleOpenSwap = (tx: BorrowTransaction, itemIndex: number, originalItem: any) => {
    setSwapModalState({ 
      isOpen: true, 
      tx, 
      itemIndex, 
      originalItem,
      view: 'same_type',
      selectedEqId: originalItem.equipmentId 
    });
    setSwapSearch('');
    setShowOnlyAvailable(true);
  };

  const handleConfirmSwap = async (newEqId: string, newItemId: string, newEqName: string, newSn: string, newDeposit: number) => {
    const { tx, itemIndex, originalItem } = swapModalState;
    if (!tx || itemIndex === null || !originalItem) return;

    setSwapping(true);
    try {
      const newItems = [...tx.items];
      newItems[itemIndex] = {
        equipmentId: newEqId,
        itemId: newItemId,
        name: newEqName,
        serialNumber: newSn,
        deposit: newDeposit
      };

      const res = await fetch(`/api/transactions/${tx.id}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...tx,
          items: newItems
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ไม่สามารถสลับเปลี่ยนเครื่องได้');

      setSwapModalState({ isOpen: false, tx: null, itemIndex: null, originalItem: null });
      if (onRefreshData) onRefreshData();
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาดในการเปลี่ยนเครื่อง');
    } finally {
      setSwapping(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditTx) return;
    
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    
    try {
      const res = await fetch(`/api/transactions/${selectedEditTx.id}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          borrowerTitle, borrowerName, borrowerLastName, borrowerPhone, borrowerCitizenId, borrowerAddress, 
          patientTitle, patientName, patientLastName, patientAge, patientCitizenId, patientPhone, patientAddress, 
          patientHealthScheme, patientProblemStance, patientRequesterType, patientLatitude, patientLongitude, patientRelation, 
          receiverName, receiverPhone, receiverDate, lendingStaffName, 
          adviceEquipStatus, adviceUsage, adviceTroubleshoot, adviceReturn,
          borrowDate, dueDate, notes: txNotes, returnAppointmentDate, returnAppointmentNotes, items: editedItems
        })
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถแก้ไขข้อมูลสัญญายืมได้');
      }
      
      setSuccessMsg('💾 บันทึกการแก้ไขข้อมูลทะเบียนสัญญายืมสำเร็จ!');
      setTimeout(() => {
        setSelectedEditTx(null);
        if (onRefreshData) {
          onRefreshData();
        }
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  // Filter & Search
  const filteredTransactions = transactions.filter(tx => {
    // Status Filter
    if (statusFilter !== 'all' && tx.status !== statusFilter) {
      if (statusFilter === 'appointment' && !tx.returnAppointmentDate) {
        return false;
      }
      if (statusFilter !== 'appointment' && tx.status !== statusFilter) {
        return false;
      }
    }

    // Keyword Search
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    return (
      tx.id.toLowerCase().includes(q) ||
      tx.borrowerName.toLowerCase().includes(q) ||
      tx.borrowerPhone.includes(q) ||
      tx.patientName.toLowerCase().includes(q) ||
      tx.items.some(item => 
        item.name.toLowerCase().includes(q) || 
        item.serialNumber.toLowerCase().includes(q)
      )
    );
  });

  // Sorting
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let fieldA = a[sortField] || '';
    let fieldB = b[sortField] || '';

    if (sortField === 'id') {
      fieldA = a.id;
      fieldB = b.id;
    }

    if (fieldA < fieldB) return sortDirection === 'asc' ? -1 : 1;
    if (fieldA > fieldB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSort = (field: 'borrowDate' | 'dueDate' | 'id') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_payment':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-indigo-50 text-indigo-700 border border-indigo-100 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" /> รอชำระมัดจำ
          </span>
        );
      case 'borrowed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-sky-50 text-sky-700 border border-sky-100 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 animate-pulse" /> กำลังยืม
          </span>
        );
      case 'returned':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-sky-50 text-sky-700 border border-sky-100 whitespace-nowrap">
            <CheckCircle className="w-3.5 h-3.5 text-sky-500" /> คืนแล้ว
          </span>
        );
      case 'canceled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap">
            <AlertCircle className="w-3.5 h-3.5" /> ยกเลิก
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-600 whitespace-nowrap">
            {status}
          </span>
        );
    }
  };

  const handleExportExcel = () => {
    const headers = ['เลขสัญญา', 'ผู้ยืม', 'ผู้ป่วย', 'ความสัมพันธ์', 'อุปกรณ์', 'วันที่ยืม', 'กำหนดคืน', 'วันที่คืน', 'สถานะ'];
    const rows = sortedTransactions.map(tx => [
      tx.id,
      `${tx.borrowerTitle || ''}${tx.borrowerName} ${tx.borrowerLastName || ''}`,
      `${tx.patientTitle || ''}${tx.patientName} ${tx.patientLastName || ''}`,
      tx.patientRelation || '',
      tx.items.map(i => i.name).join(' + '),
      formatThaiDate(tx.borrowDate),
      formatThaiDate(tx.dueDate),
      tx.returnDate ? formatThaiDate(tx.returnDate) : '-',
      tx.status
    ]);
    
    const csvContent = '\uFEFF' + [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `รายงานทะเบียนยืมคืน_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header Segment */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">ทะเบียนยืม-คืน</h2>
          <p className="text-sm text-slate-500 font-medium mt-1">ศูนย์ยืม-คืนอุปกรณ์ทางการแพทย์</p>
        </div>
        
        {(currentUserRole === 'staff' || currentUserRole === 'admin') && (
          <div className="flex items-center gap-3">
            <button
              onClick={onBorrowClick}
              className="group flex items-center gap-2 px-5 py-2.5 bg-[#0f52ba] hover:bg-[#0b3d8c] text-white text-sm font-bold rounded-xl shadow-xs transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
              <span>ยืมอุปกรณ์</span>
            </button>
            <button
              onClick={onReturnClick}
              className="group flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-slate-50 text-[#0f52ba] border-2 border-slate-200 hover:border-[#0f52ba] text-sm font-bold rounded-xl shadow-xs transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4 transition-transform group-hover:-rotate-12" />
              <span>คืนอุปกรณ์</span>
            </button>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Card 1: Active Loans */}
        <div className="card-m card-m-inuse">
          <div className="card-m-container">
            <div className="geom-pulse"></div>
          </div>
          <div className="card-m-header">
            <span>กำลังยืมทั้งหมด</span>
            <span>สัญญายืมที่ดำเนินการอยู่</span>
          </div>
          <span className="card-m-temp">{transactions.filter(t => t.status === 'borrowed').length.toLocaleString()}</span>
        </div>

        {/* Card 2: Overdue Returns */}
        {(() => {
          const overdueCount = transactions.filter(t => t.status === 'borrowed' && new Date(t.dueDate) < new Date()).length;
          return (
            <div className="card-m card-m-repair">
              <div className="card-m-container">
                <div className="geom-ban"></div>
              </div>
              <div className="card-m-header">
                <span>เกินกำหนดส่งคืน</span>
                <span>ต้องติดตามด่วน</span>
              </div>
              <span className="card-m-temp">{overdueCount.toLocaleString()}</span>
            </div>
          );
        })()}

        {/* Card 3: Total Transactions / Capacity */}
        <div className="card-m card-m-total">
          <div className="card-m-container">
            <div className="geom-heart"></div>
          </div>
          <div className="card-m-header">
            <span>อัตราใช้งานคลัง</span>
            <span>สัดส่วนอุปกรณ์ที่ถูกยืม</span>
          </div>
          <span className="card-m-temp">
            {equipment && equipment.length > 0 ? Math.round((transactions.filter(t => t.status === 'borrowed').reduce((acc, curr) => acc + curr.items.length, 0) / equipment.length) * 100) : 85}
          </span>
        </div>

        {/* Card 4: Quick Export */}
        <div className="card-m card-m-ready cursor-pointer" onClick={handleExportExcel} title="คลิกเพื่อดาวน์โหลด Excel">
          <div className="card-m-container">
            <div className="geom-check"></div>
          </div>
          <div className="card-m-header">
            <span>ส่งออกข้อมูลด่วน</span>
            <span>ดาวน์โหลดรายงานสรุป</span>
          </div>
          <span className="card-m-temp" style={{ fontSize: '1.25rem', paddingTop: '10px' }}>ดาวน์โหลด Excel</span>
        </div>
      </div>

      {/* Control Tools Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-3xs space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="ค้นหาด้วย เลขสัญญา, ชื่อผู้ยืม, ชื่อผู้ป่วย, เบอร์โทรศัพท์ หรือยูนิตเครื่องมือแพทย์..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 text-[10px] font-bold"
              >
                ล้างคำค้น
              </button>
            )}
          </div>

          {/* Filtering Status */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 pr-1 text-xs font-bold text-slate-500">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>กรองสถานะ:</span>
            </div>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-sky-50 border-sky-400/30 text-sky-700 font-extrabold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              ทั้งหมด
            </button>
            <button
              onClick={() => setStatusFilter('borrowed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === 'borrowed'
                  ? 'bg-sky-50 border-sky-300 text-sky-700 font-extrabold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              กำลังยืม
            </button>
            <button
              onClick={() => setStatusFilter('pending_payment')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === 'pending_payment'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-extrabold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              รอชำระมัดจำ
            </button>
            <button
              onClick={() => setStatusFilter('returned')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === 'returned'
                  ? 'bg-sky-50 border-sky-250 text-sky-700 font-extrabold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              คืนแล้ว
            </button>
            <button
              onClick={() => setStatusFilter('appointment')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === 'appointment'
                  ? 'bg-rose-50 border-rose-250 text-rose-700 font-extrabold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              🗓️ มีนัดส่งคืน
            </button>
          </div>
        </div>
      </div>

      {/* Main Table Segment */}
      <div className="bg-white rounded-2xl border border-slate-150 shadow-3xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs mb-0">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-150 font-extrabold selection:bg-transparent">
                <th className="p-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => toggleSort('id')}>
                  <div className="flex items-center gap-1">
                    <span>เลขสัญญา</span>
                    {sortField === 'id' && (sortDirection === 'asc' ? ' 🔼' : ' 🔽')}
                  </div>
                </th>
                <th className="p-4">ผู้ป่วย</th>
                <th className="p-4">อุปกรณ์แพทย์ยืม</th>
                <th className="p-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => toggleSort('borrowDate')}>
                  <div className="flex items-center gap-1">
                    <span>วดป.ที่ยืม</span>
                    {sortField === 'borrowDate' && (sortDirection === 'asc' ? ' 🔼' : ' 🔽')}
                  </div>
                </th>
                <th className="p-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => toggleSort('dueDate')}>
                  <div className="flex items-center gap-1">
                    <span>กำหนดส่งคืน</span>
                    {sortField === 'dueDate' && (sortDirection === 'asc' ? ' 🔼' : ' 🔽')}
                  </div>
                </th>
                <th className="p-4">สถานะ</th>
                <th className="p-4">นัดจองคืน</th>
                <th className="p-4 text-center">จัดการ / เอกสาร</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
              {sortedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-400 italic font-medium">
                    ไม่พบข้อมูลประวัติสัญญายืมที่ตรงกับการตั้งค่าการค้นหาและตัวกรองดังกล่าว
                  </td>
                </tr>
              ) : (
                sortedTransactions.map(tx => {
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/40 transition-colors">
                      {/* เลขสัญญา */}
                      <td className="p-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-sky-700 block text-xs">{tx.id}</span>
                        <span className="text-slate-500 font-medium text-[11px] block mt-1">โดย: {tx.borrowerName}</span>
                      </td>

                      {/* ผู้ป่วย */}
                      <td className="p-4 whitespace-nowrap">
                        <span className="text-slate-900 font-bold block text-xs">
                          {tx.patientTitle || ''}{tx.patientName} {tx.patientLastName || ''}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium block mt-1">
                          อายุ: {tx.patientAge || '-'} ปี / สัมพันธ์: {tx.patientRelation}
                        </span>
                      </td>

                      {/* อุปกรณ์แพทย์ */}
                      <td className="p-4">
                        <div className="flex flex-col gap-1.5 min-w-[180px] max-w-[280px]">
                          {tx.items.map((it, i) => (
                            <div 
                              key={i} 
                              className="relative group bg-sky-50/70 p-2.5 rounded-lg border border-sky-100/50 shadow-3xs"
                            >
                              <span className="text-indigo-900 font-bold text-xs block pr-6 leading-tight line-clamp-2">📦 {it.name}</span>
                              <span className="font-mono text-[11px] font-medium text-slate-600 mt-1.5 block">
                                เลขเครื่อง: <span className="text-indigo-700 font-bold">{it.serialNumber}</span>
                              </span>
                              
                              {/* Edit / Swap button (visible on hover) */}
                              {tx.status === 'pending_payment' && (
                                <button
                                  onClick={() => handleOpenSwap(tx, i, it)}
                                  className="absolute top-1.5 right-1.5 p-1.5 bg-white border border-sky-200 hover:bg-sky-100 hover:border-sky-300 text-sky-600 rounded-md shadow-xs opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                                  title="เปลี่ยนเครื่อง"
                                >
                                  <ArrowRightLeft className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>

                      {/* วดป.ที่ยืม */}
                      <td className="p-4 font-mono text-slate-600 text-xs whitespace-nowrap">
                        {formatThaiDate(tx.borrowDate)}
                      </td>

                      {/* กำหนดส่งคืน */}
                      <td className="p-4 whitespace-nowrap">
                        <span className="font-mono block text-slate-900 font-bold text-xs">{formatThaiDate(tx.dueDate)}</span>
                      </td>

                      {/* สถานะ */}
                      <td className="p-4 whitespace-nowrap">
                        {getStatusBadge(tx.status)}
                      </td>

                      {/* นัดจองคืน */}
                      <td className="p-4 whitespace-nowrap">
                        {tx.returnAppointmentDate ? (
                          <div className="space-y-1 font-sans">
                            <span className="inline-flex items-center gap-1 font-mono text-sky-750 font-extrabold text-xs">
                              🗓️ {formatThaiDate(tx.returnAppointmentDate)}
                            </span>
                            {tx.returnAppointmentNotes && (
                              <span className="text-[11px] text-slate-500 font-medium block max-w-[140px] truncate" title={tx.returnAppointmentNotes}>
                                {tx.returnAppointmentNotes}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px] font-medium italic">ไม่มีนัดหมายคืน</span>
                        )}
                      </td>

                      {/* จัดการ / เอกสารสัญญา */}
                      <td className="p-4 text-center whitespace-nowrap">
                        <div className="relative group inline-block text-left">
                          <button className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition-colors cursor-pointer border border-slate-200 shadow-3xs">
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>จัดการ</span>
                          </button>
                          
                          {/* Dropdown Menu */}
                          <div className="absolute right-2 top-full mt-1 w-36 bg-white rounded-xl shadow-xl border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[60] flex flex-col overflow-hidden origin-top-right">
                            <button
                              onClick={() => handleOpenEdit(tx)}
                              className="flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold text-sky-700 hover:bg-sky-50 transition-colors text-left w-full cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>ดูรายละเอียด</span>
                            </button>
                            
                            {(tx.status === 'pending_payment' || tx.status === 'borrowed') && (
                              <button
                                onClick={() => onEditWizard?.(tx)}
                                className="flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold text-sky-700 hover:bg-sky-50 transition-colors text-left w-full border-t border-slate-100 cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>แก้ไขสัญญา</span>
                              </button>
                            )}

                            <button
                              onClick={() => onSelectTx(tx, 'borrow_agreement')}
                              className="flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50 transition-colors text-left w-full border-t border-slate-100 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>พิมพ์สัญญายืม</span>
                            </button>

                            {tx.status === 'returned' && (
                              <button
                                onClick={() => onSelectTx(tx, 'return_receipt')}
                                className="flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50 transition-colors text-left w-full border-t border-slate-100 cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>พิมพ์ใบรับคืน</span>
                              </button>
                            )}

                            {currentUserRole === 'admin' && (tx.status === 'pending_payment' || tx.status === 'borrowed') && (
                              <button
                                onClick={async () => {
                                  if (confirm('คุณต้องการยกเลิกสัญญานี้และคืนอุปกรณ์กลับสต๊อกหรือไม่?')) {
                                    try {
                                      const res = await fetch('/api/transactions/cancel', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ id: tx.id })
                                      });
                                      if (res.ok) {
                                        onRefreshData?.();
                                      } else {
                                        alert('เกิดข้อผิดพลาดในการยกเลิกสัญญา');
                                      }
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }
                                }}
                                className="flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50 transition-colors text-left w-full border-t border-slate-100 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>ยกเลิกสัญญา</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View & Edit modal */}
      {selectedEditTx && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50 overflow-y-auto" style={{backgroundColor:'rgba(53,40,32,0.65)', backdropFilter:'blur(4px)'}}>
          <div className="rounded-2xl shadow-xl max-w-5xl w-full p-6 relative border flex flex-col my-8" style={{backgroundColor:'#fffdf9', borderColor:'#dfd0be', maxHeight:'90vh', overflowY:'auto'}}>
            <button 
              type="button"
              onClick={() => setSelectedEditTx(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer p-1 rounded-lg hover:bg-slate-100 transition-colors animate-pulse"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
                <FileText className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-slate-800">
                  ดูและแก้ไขข้อมูลทะเบียนรายชื่อยืมอุปกรณ์ (เลขสัญญา: {selectedEditTx.id})
                </h3>
                <p className="text-xs text-slate-400 font-semibold">
                  แก้ไขข้อมูลสัญญายืม ประวัติผู้ส่งคำขอยอดมัดจำ และกำหนดเวลาชำระหรือส่งคืน
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-5 mt-4">
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-250 text-rose-700 rounded-xl text-xs font-bold">
                  ⚠️ {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-250 text-emerald-800 rounded-xl text-xs font-bold">
                  {successMsg}
                </div>
              )}

              <div className="grid grid-cols-1 gap-6">
                {/* Borrower details */}
                <div className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-700 border-b border-slate-200 pb-2 flex items-center gap-2">
                    👤 ข้อมูลส่วนตัวผู้ยืม (Borrower)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">คำนำหน้า *</label>
                      <select value={borrowerTitle} onChange={(e) => setBorrowerTitle(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden">
                        <option value="นาย">นาย</option>
                        <option value="นาง">นาง</option>
                        <option value="นางสาว">นางสาว</option>
                        <option value="อื่น ๆ">อื่น ๆ</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ชื่อผู้ยืม *</label>
                      <input type="text" required value={borrowerName} onChange={(e) => setBorrowerName(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">นามสกุล</label>
                      <input type="text" value={borrowerLastName} onChange={(e) => setBorrowerLastName(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">เบอร์โทรศัพท์ผู้ยืม *</label>
                      <input type="text" required value={borrowerPhone} onChange={(e) => setBorrowerPhone(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">เลขประจำตัวผู้ยืม (บัตรประชาชน) *</label>
                      <input type="text" required value={borrowerCitizenId} onChange={(e) => setBorrowerCitizenId(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ที่อยู่ตามทะเบียนบ้าน</label>
                      <textarea rows={2} value={borrowerAddress} onChange={(e) => setBorrowerAddress(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden resize-none" />
                    </div>
                  </div>
                </div>

                {/* Patient details */}
                <div className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-700 border-b border-slate-200 pb-2 flex items-center gap-2">
                    🏥 ข้อมูลผู้ป่วย (Patient)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">คำนำหน้า *</label>
                      <select value={patientTitle} onChange={(e) => setPatientTitle(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden">
                        <option value="นาย">นาย</option>
                        <option value="นาง">นาง</option>
                        <option value="นางสาว">นางสาว</option>
                        <option value="ด.ช.">ด.ช.</option>
                        <option value="ด.ญ.">ด.ญ.</option>
                        <option value="อื่น ๆ">อื่น ๆ</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ชื่อผู้ป่วย *</label>
                      <input type="text" required value={patientName} onChange={(e) => setPatientName(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">นามสกุล</label>
                      <input type="text" value={patientLastName} onChange={(e) => setPatientLastName(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">อายุ (ปี) *</label>
                      <input type="number" required value={patientAge} onChange={(e) => setPatientAge(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ความสัมพันธ์กับผู้ยืม *</label>
                      <select required value={patientRelation} onChange={(e) => setPatientRelation(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden">
                        <option value="ตนเอง">ตนเอง</option>
                        <option value="บิดา">บิดา</option>
                        <option value="มารดา">มารดา</option>
                        <option value="สามี">สามี</option>
                        <option value="ภรรยา">ภรรยา</option>
                        <option value="บุตร">บุตร</option>
                        <option value="ญาติ">ญาติ</option>
                        <option value="เจ้าหน้าที่">เจ้าหน้าที่</option>
                        <option value="อื่นๆ">อื่นๆ</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">เลขบัตรประชาชนผู้ป่วย</label>
                      <input type="text" value={patientCitizenId} onChange={(e) => setPatientCitizenId(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">เบอร์โทรศัพท์ผู้ป่วย</label>
                      <input type="text" value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">สิทธิการรักษา</label>
                      <input type="text" value={patientHealthScheme} onChange={(e) => setPatientHealthScheme(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ประเภทผู้ป่วย</label>
                      <select value={patientRequesterType} onChange={(e) => setPatientRequesterType(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden">
                        <option value="ผู้ป่วย">ผู้ป่วยทั่วไป</option>
                        <option value="ผู้สูงอายุ">ผู้สูงอายุ</option>
                        <option value="ผู้พิการ">ผู้พิการ</option>
                        <option value="ผู้มีภาวะพึ่งพิง">ผู้มีภาวะพึ่งพิง</option>
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">สภาพปัญหา</label>
                      <input type="text" value={patientProblemStance} onChange={(e) => setPatientProblemStance(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ที่อยู่ปัจจุบันของผู้ป่วย (สำหรับจัดส่ง/เยี่ยมบ้าน)</label>
                      <textarea rows={2} value={patientAddress} onChange={(e) => setPatientAddress(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden resize-none" />
                    </div>
                    <div className="md:col-span-1">
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ละติจูด (Latitude)</label>
                      <input type="text" value={patientLatitude} onChange={(e) => setPatientLatitude(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div className="md:col-span-1">
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ลองจิจูด (Longitude)</label>
                      <input type="text" value={patientLongitude} onChange={(e) => setPatientLongitude(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                  </div>
                </div>

                {/* Receiver & Other Info */}
                <div className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-700 border-b border-slate-200 pb-2 flex items-center gap-2">
                    📦 ข้อมูลผู้รับอุปกรณ์และการให้คำแนะนำ
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ชื่อผู้รับอุปกรณ์ (ถ้ามี)</label>
                      <input type="text" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">เบอร์โทรศัพท์ผู้รับ</label>
                      <input type="text" value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">ชื่อเจ้าหน้าที่ผู้ให้ยืม</label>
                      <input type="text" value={lendingStaffName} onChange={(e) => setLendingStaffName(e.target.value)} className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden" />
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t border-slate-200">
                    <label className="block text-xs font-bold text-slate-600 mb-3">การให้คำแนะนำอุปกรณ์ (Checklist)</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={adviceEquipStatus} onChange={(e) => setAdviceEquipStatus(e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                        อุปกรณ์อยู่ในสภาพพร้อมใช้งาน
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={adviceUsage} onChange={(e) => setAdviceUsage(e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                        ได้รับคำแนะนำวิธีการใช้งาน
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={adviceTroubleshoot} onChange={(e) => setAdviceTroubleshoot(e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                        ได้รับคำแนะนำกรณีเกิดปัญหาขัดข้อง
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={adviceReturn} onChange={(e) => setAdviceReturn(e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                        ได้รับคำแนะนำการทำความสะอาดและส่งคืน
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dates and scheduling updates */}
              <div className="p-3 bg-sky-50/30 rounded-xl border border-sky-100 space-y-3">
                <h4 className="text-xs font-bold text-sky-800 uppercase tracking-wider flex items-center gap-1.5">
                  🗓️ วันกำหนดเวลาและนัดหมายในสัญญา
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                      วันที่เริ่มยืม *
                    </label>
                    <input 
                      type="date" 
                      required
                      value={borrowDate} 
                      onChange={(e) => setBorrowDate(e.target.value)}
                      className="w-full p-2 text-[11px] font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                      กำหนดส่งคืนสัญญา *
                    </label>
                    <input 
                      type="date" 
                      required
                      value={dueDate} 
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full p-2 text-[11px] font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                      วันนัดส่งคืนล่วงหน้า
                    </label>
                    <input 
                      type="date" 
                      value={returnAppointmentDate} 
                      onChange={(e) => setReturnAppointmentDate(e.target.value)}
                      className="w-full p-2 text-[11px] font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                      หมายเหตุนัดจองส่งคืน
                    </label>
                    <input 
                      type="text" 
                      placeholder="เช่น สะดวกคืนตอนบ่าย"
                      value={returnAppointmentNotes} 
                      onChange={(e) => setReturnAppointmentNotes(e.target.value)}
                      className="w-full p-2 text-[11px] font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                    บันทึกย่อเพิ่มเติมของเจ้าหน้าที่
                  </label>
                  <textarea 
                    rows={1}
                    placeholder="รายละเอียดเพิ่มเติมอื่นๆ..."
                    value={txNotes} 
                    onChange={(e) => setTxNotes(e.target.value)}
                    className="w-full p-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-hidden resize-none"
                  />
                </div>
              </div>

              {/* Items associated */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-700">
                <span className="font-bold text-slate-600 block mb-2">📦 รายการอุปกรณ์ที่เลือกและหมายเลขเครื่อง/S/N: </span>
                <div className="space-y-2 mb-3">
                  {editedItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200">
                      <div className="font-semibold text-indigo-700 flex-1">{item.name}</div>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-500 font-bold hidden sm:inline">Serial Number (S/N):</span>
                        <select
                          value={item.itemId}
                          onChange={(e) => {
                            const newItems = [...editedItems];
                            const selectedEq = equipment.find(eq => eq.id === item.equipmentId);
                            const selectedItem = selectedEq?.items.find(i => i.itemId === e.target.value);
                            if (selectedItem) {
                              newItems[idx].itemId = selectedItem.itemId;
                              newItems[idx].serialNumber = selectedItem.serialNumber;
                              setEditedItems(newItems);
                            }
                          }}
                          className="border border-slate-300 rounded p-1 text-[11px] bg-slate-50 focus:ring-1 focus:ring-indigo-500 w-32 sm:w-48 font-mono"
                        >
                          {equipment.find(eq => eq.id === item.equipmentId)?.items.filter(i => i.itemStatus === 'available' || i.itemId === item.itemId).map(i => (
                            <option key={i.itemId} value={i.itemId}>
                              {i.itemId} (S/N: {i.serialNumber})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            setEditedItems(editedItems.filter((_, i) => i !== idx));
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors ml-1"
                          title="ลบรายการ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  {/* Add New Item Row */}
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-dashed border-slate-300 mt-2">
                    <div className="flex-1">
                      <select
                        className="w-full border border-slate-300 rounded p-1.5 text-[11px] font-medium bg-slate-50 focus:ring-1 focus:ring-indigo-500 text-slate-600"
                        onChange={(e) => {
                          const eqId = e.target.value;
                          if (!eqId) return;
                          const eq = equipment.find(q => q.id === eqId);
                          if (!eq) return;
                          
                          const availableItem = eq.items.find(i => i.itemStatus === 'available');
                          if (!availableItem) {
                            alert('อุปกรณ์นี้ไม่มีของว่างในสต๊อก');
                            e.target.value = '';
                            return;
                          }
                          
                          // Check if already reached max items (Optional, but here we just add)
                          setEditedItems([...editedItems, {
                            equipmentId: eq.id,
                            itemId: availableItem.itemId,
                            name: eq.name,
                            serialNumber: availableItem.serialNumber,
                            deposit: eq.depositAmount
                          }]);
                          e.target.value = '';
                        }}
                      >
                        <option value="">+ เพิ่มอุปกรณ์...</option>
                        {equipment.filter(eq => eq.status === 'active' && eq.items.some(i => i.itemStatus === 'available')).map(eq => (
                          <option key={eq.id} value={eq.id}>
                            {eq.name} (ว่าง {eq.items.filter(i => i.itemStatus === 'available').length} เครื่อง)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 text-slate-500 flex justify-between items-center">
                  <div>
                    ยอดเงินมัดจำรวม: <strong className="text-green-700 font-mono text-sm">{editedItems.reduce((acc, current) => acc + current.deposit,  0).toLocaleString()} บาท</strong> ({selectedEditTx.depositStatus === 'paid' ? 'ชำระแล้ว' : 'ยังไม่ชำระ'})
                  </div>
                </div>
              </div>

              {/* Actions footer */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedEditTx(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs cursor-pointer transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-xl font-black text-xs cursor-pointer transition-colors"
                >
                  {saving ? 'กำลังบันทึก...' : '💾 บันทึกการแก้ไขข้อมูล'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Swap Modal */}
      {swapModalState.isOpen && swapModalState.tx && swapModalState.originalItem && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-[60] overflow-y-auto" style={{backgroundColor:'rgba(15,23,42,0.6)', backdropFilter:'blur(4px)'}}>
          <div className="bg-white rounded-3xl shadow-xl max-w-5xl w-full p-8 relative border border-slate-200 flex flex-col min-h-[500px] max-h-[90vh]">
            <button 
              onClick={() => setSwapModalState({ isOpen: false, tx: null, itemIndex: null, originalItem: null, view: 'same_type', selectedEqId: null })}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
              <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
                <ArrowRightLeft className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-slate-800">เปลี่ยนเครื่องมือแพทย์</h3>
                <p className="text-sm text-slate-500 font-semibold mt-1">
                  สลับอุปกรณ์ของ <span className="text-indigo-600 font-bold">{swapModalState.tx.patientName}</span>
                </p>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">เครื่องเดิมที่เลือกไว้</h4>
                <div className="font-bold text-slate-800 text-base">{swapModalState.originalItem.name}</div>
                <div className="font-mono text-sm text-slate-500 mt-1">เลขเครื่อง: <span className="text-indigo-600 font-bold">{swapModalState.originalItem.serialNumber}</span></div>
              </div>
              
              {swapModalState.view === 'same_type' && (
                <button
                  onClick={() => {
                    setSwapSearch('');
                    setSwapModalState(prev => ({ ...prev, view: 'other_types' }));
                  }}
                  className="px-4 py-2.5 bg-white border-2 border-indigo-100 text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 rounded-xl font-bold text-sm transition-colors shadow-xs cursor-pointer"
                >
                  เปลี่ยนไปใช้อุปกรณ์ประเภทอื่น
                </button>
              )}
            </div>

            {swapModalState.view === 'same_type' ? (
              <>
                <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {swapModalState.selectedEqId !== swapModalState.originalItem.equipmentId && (
                      <button 
                        onClick={() => {
                          setSwapSearch('');
                          setSwapModalState(prev => ({ ...prev, view: 'other_types' }));
                        }}
                        className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                    )}
                    <h4 className="text-lg font-bold text-slate-800">
                      เลือกรหัสเครื่องใหม่
                      {(() => {
                        const eq = equipment.find(e => e.id === swapModalState.selectedEqId);
                        return eq && eq.id !== swapModalState.originalItem.equipmentId ? ` (${eq.name})` : '';
                      })()}
                    </h4>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-600 bg-emerald-50 px-4 py-2.5 rounded-xl border border-emerald-100 whitespace-nowrap">
                      <input 
                        type="checkbox" 
                        checked={showOnlyAvailable} 
                        onChange={e => setShowOnlyAvailable(e.target.checked)} 
                        className="w-4 h-4 text-emerald-600 rounded border-emerald-300"
                      />
                      เฉพาะที่พร้อมใช้งาน
                    </label>
                    <div className="relative flex-1 sm:w-72">
                      <Search className="w-5 h-5 absolute left-3.5 top-2.5 text-slate-400" />
                      <input 
                        type="text"
                        placeholder="ค้นหาเลขเครื่อง..."
                        value={swapSearch}
                        onChange={e => setSwapSearch(e.target.value)}
                        className="w-full pl-11 pr-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-semibold focus:border-sky-500 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex-1 overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {equipment
                      .find(eq => eq.id === swapModalState.selectedEqId)
                      ?.items
                      .filter(item => !showOnlyAvailable || item.itemStatus === 'available')
                      .filter(item => !swapSearch || item.serialNumber.toLowerCase().includes(swapSearch.toLowerCase()))
                      .map((item, idx) => {
                        const eq = equipment.find(e => e.id === swapModalState.selectedEqId)!;
                        const isOriginal = item.itemId === swapModalState.originalItem?.itemId;
                        return (
                          <div 
                            key={item.itemId} 
                            className={`p-5 rounded-2xl border-2 transition-all ${
                              isOriginal 
                                ? 'bg-slate-50 border-slate-300 opacity-60'
                                : item.itemStatus === 'available'
                                  ? 'bg-white border-slate-200 hover:border-sky-400 hover:shadow-lg'
                                  : 'bg-slate-50 border-slate-100 opacity-70'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-3">
                              <span className="font-mono text-lg font-black text-indigo-700">{item.serialNumber}</span>
                              {item.itemStatus === 'available' ? (
                                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-black border border-emerald-200">พร้อมใช้</span>
                              ) : (
                                <span className="px-2.5 py-1 bg-slate-200 text-slate-600 rounded-lg text-xs font-black border border-slate-300">
                                  {item.itemStatus === 'borrowed' ? 'ถูกยืม' : 'ไม่พร้อม'}
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-bold text-slate-600 mb-4">{eq.name}</div>
                            <button
                              disabled={swapping || item.itemStatus !== 'available' || isOriginal}
                              onClick={() => handleConfirmSwap(eq.id, item.itemId, eq.name, item.serialNumber, Number(eq.depositAmount))}
                              className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-bold transition-colors cursor-pointer"
                            >
                              {swapping ? 'กำลังสลับ...' : isOriginal ? 'เครื่องเดิม' : 'เลือกเครื่องนี้'}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <h4 className="text-lg font-bold text-slate-800">เลือกประเภทอุปกรณ์ใหม่</h4>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-5 h-5 absolute left-3.5 top-2.5 text-slate-400" />
                    <input 
                      type="text"
                      placeholder="ค้นหาประเภทอุปกรณ์..."
                      value={swapSearch}
                      onChange={e => setSwapSearch(e.target.value)}
                      className="w-full pl-11 pr-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-semibold focus:border-sky-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="mt-6 flex-1 overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {equipment
                      .filter(eq => eq.status === 'active' && (!swapSearch || eq.name.toLowerCase().includes(swapSearch.toLowerCase())))
                      .map((eq) => {
                        const availableCount = eq.items.filter(i => i.itemStatus === 'available').length;
                        return (
                          <div 
                            key={eq.id}
                            onClick={() => {
                              if (availableCount > 0) {
                                setSwapModalState(prev => ({ ...prev, view: 'same_type', selectedEqId: eq.id }));
                                setSwapSearch('');
                              }
                            }}
                            className={`p-5 rounded-2xl border-2 transition-all ${
                              availableCount > 0
                                ? 'bg-white border-slate-200 hover:border-indigo-400 hover:shadow-lg cursor-pointer'
                                : 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <h5 className="font-bold text-slate-800 text-base leading-tight pr-4">{eq.name}</h5>
                              <div className={`px-2.5 py-1 rounded-lg text-xs font-black whitespace-nowrap border ${availableCount > 0 ? 'bg-sky-100 text-sky-700 border-sky-200' : 'bg-red-50 text-red-600 border-red-100'}`}>
                                ว่าง {availableCount}
                              </div>
                            </div>
                            <div className="text-xs text-slate-500 mt-3 line-clamp-2">{eq.description}</div>
                          </div>
                        );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
