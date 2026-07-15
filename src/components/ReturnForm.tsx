/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  CheckSquare, 
  Search, 
  AlertTriangle, 
  Printer, 
  Coins, 
  Settings,
  ShieldCheck,
  History,
  FileCheck,
  User as UserIcon,
  FileText
} from 'lucide-react';
import { BorrowTransaction } from '../types';

interface ReturnFormProps {
  transactions: BorrowTransaction[];
  onReturnSubmit: (txId: string, payload: any) => Promise<void>;
  onSelectTx: (tx: BorrowTransaction, docType: 'borrow_agreement' | 'return_receipt' | 'deposit_receipt') => void;
  staffName: string;
}

import { formatThaiDate } from '../utils/date';
import './ConditionCards.css';

export default function ReturnForm({ 
  transactions, 
  onReturnSubmit, 
  onSelectTx,
  staffName
}: ReturnFormProps) {

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTxId, setSelectedTxId] = useState('');
  
  // Return inspection wizard states
  const [condition, setCondition] = useState<'good' | 'damaged_minor' | 'damaged_major'>('good');
  const [fineAmount, setFineAmount] = useState<number>(0);
  const [fineDetails, setFineDetails] = useState('');

  // active borrowed items lists
  const borrowedTxList = transactions.filter(t => t.status === 'borrowed');

  const selectedTx = borrowedTxList.find(t => t.id === selectedTxId);

  // Auto adjust recommendation fine
  const handleConditionChange = (cond: 'good' | 'damaged_minor' | 'damaged_major') => {
    setCondition(cond);
    if (cond === 'good') {
      setFineAmount(0);
      setFineDetails('');
    } else if (cond === 'damaged_minor') {
      setFineAmount(500);
      setFineDetails('ชำรุดเสียหายเล็กน้อย');
    } else if (cond === 'damaged_major') {
      setFineAmount(1500);
      setFineDetails('ชำรุดเสียหายหนัก ส่งซ่อมศูนย์บำรุง');
    }
  };

  const handleSearchSelect = (txId: string) => {
    setSelectedTxId(txId);
    setCondition('good');
    setFineAmount(0);
    setFineDetails('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTxId) return;

    const payload = {
      condition,
      fineAmount,
      fineDetails,
      staffId: 'u-2',
      staffName
    };

    await onReturnSubmit(selectedTxId, payload);
    
    // Quick prompt to open return receipt
    const completedTx = transactions.find(t => t.id === selectedTxId);
    if (completedTx) {
      onSelectTx({
        ...completedTx,
        status: 'returned',
        conditionAtReturn: condition,
        fineAmount,
        fineDetails,
        refundAmount: Math.max(0, completedTx.depositPaid - fineAmount)
      }, 'return_receipt');
    }

    // Reset wizard
    setSelectedTxId('');
  };

  // Filter transactions searching by name or id
  const filteredActiveBorrows = borrowedTxList.filter(tx => {
    const fullName = `${tx.borrowerName} ${tx.borrowerLastName || ''}`.trim().toLowerCase();
    const isMatched = tx.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      fullName.includes(searchQuery.toLowerCase()) || 
                      tx.borrowerPhone.includes(searchQuery);
    return isMatched;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Search & Transaction Selector Panel */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs lg:col-span-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <History className="w-5 h-5 text-sky-600" />
          <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">ค้นหาสัญญายืม</h3>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="รักษาสัญญายืม เช่น เลข BR / ชื่อผู้ยืม..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-sky-500 rounded-lg text-xs"
          />
        </div>

        {/* Selected List */}
        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {filteredActiveBorrows.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs">
              <ShieldCheck className="w-8 h-8 stroke-1 mx-auto text-slate-300" />
              <p className="font-semibold text-slate-400 mt-2">ไม่มีข้อมูลสัญญากำลังค้างยืม</p>
              <p className="text-[10px] text-slate-300">ทุกเครื่องมือถูกตรวจส่งสมบูรณ์เรียบร้อย</p>
            </div>
          ) : (
            filteredActiveBorrows.map((tx) => (
              <button
                key={tx.id}
                onClick={() => handleSearchSelect(tx.id)}
                className={`w-full text-left p-3 rounded-lg border text-xs transition-all flex justify-between items-center ${
                  selectedTxId === tx.id 
                    ? 'bg-sky-50 border-sky-400 shadow-sm' 
                    : 'bg-slate-50 border-slate-200/50 hover:bg-slate-100/50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-slate-900">{tx.id}</span>
                    <span className="text-slate-300">|</span>
                    <span className="font-semibold text-slate-800">{tx.borrowerTitle || ''}{tx.borrowerName} {tx.borrowerLastName}</span>
                  </div>
                  <p className="text-slate-500 font-medium text-[11px] truncate max-w-[180px]">
                    {tx.items.map(i => i.name).join(', ')}
                  </p>
                  <p className="text-[10px] text-rose-500">กำหนดคืน: {formatThaiDate(tx.dueDate)}</p>
                </div>
                
                <div className="text-right space-y-1">
                  <span className="bg-sky-100 text-sky-800 rounded px-1.5 py-0.5 text-[10px] font-bold">
                    มัดจำ {tx.depositPaid.toLocaleString()}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Inspection Wizard Panel */}
      <div className="lg:col-span-7">
        
        {selectedTx ? (
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-6">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-sky-800 text-white flex items-center justify-center font-bold shadow-sm text-sm shrink-0">
                  1
                </div>
                <h3 className="font-extrabold text-base text-slate-800">ขั้นตอนตรวจรับคืนสินค้า</h3>
              </div>
              <span className="font-mono text-xs text-sky-700 bg-sky-50 py-1 px-2.5 font-bold rounded">
                REF: {selectedTx.id}
              </span>
            </div>

            {/* Quick Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {/* Box 1 */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="px-5 py-3 flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-sky-600" />
                  <h4 className="font-bold text-sm text-sky-700">ข้อมูลผู้ทำรายการยืม</h4>
                </div>
                <div className="p-5 space-y-5 text-xs border-t border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">ผู้ยืม:</span>
                    <strong className="font-bold text-slate-800 text-sm">{selectedTx.borrowerTitle || ''}{selectedTx.borrowerName} {selectedTx.borrowerLastName}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">คนไข้:</span>
                    <strong className="font-bold text-slate-800 text-sm">{selectedTx.patientTitle || ''}{selectedTx.patientName} {selectedTx.patientLastName} <span className="text-slate-400 text-xs font-normal">({selectedTx.patientRelation})</span></strong>
                  </div>
                  <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-50">
                    <span className="text-slate-500">บาร์โค้ดสัญญา:</span>
                    <span className="font-mono text-slate-700">{selectedTx.id}</span>
                  </div>
                </div>
              </div>

              {/* Box 2 */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="px-5 py-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-sky-600" />
                  <h4 className="font-bold text-sm text-sky-700">ข้อมูลวันกำหนดเวลา</h4>
                </div>
                <div className="p-5 space-y-5 text-xs border-t border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">วันที่เบิกยืม:</span>
                    <span className="font-bold text-slate-800 text-sm">{formatThaiDate(selectedTx.borrowDate)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">วันที่กำหนดคืน:</span>
                    <span className="font-bold text-slate-800 text-sm">{formatThaiDate(selectedTx.dueDate)}</span>
                  </div>
                  <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-50">
                    <span className="text-slate-500">เงินมัดจำปัจจุบัน:</span>
                    <span className="font-bold text-sky-600 text-sm">{selectedTx.depositPaid.toLocaleString()} บาท</span>
                  </div>
                </div>
              </div>
            </div>

            {selectedTx.returnAppointmentDate && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex flex-wrap items-center gap-1">
                <span>📅 ตารางนัดหมายส่งคืนล่วงหน้า: </span>
                <strong className="font-mono font-bold text-emerald-950 px-1.5 py-0.5 bg-white border border-emerald-200 rounded">{formatThaiDate(selectedTx.returnAppointmentDate)}</strong>
                {selectedTx.returnAppointmentNotes && <span className="text-slate-600 font-normal">({selectedTx.returnAppointmentNotes})</span>}
              </div>
            )}

            {/* Visual Condition Inspection Buttons */}
            <div className="space-y-4 mt-8">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-sky-800 text-white flex items-center justify-center font-bold shadow-sm text-sm">
                  2
                </div>
                <h4 className="text-sm font-bold text-slate-700">
                  ตรวจสอบสภาพรวมเครื่องส่งคืน <span className="text-slate-500 font-normal uppercase">(Condition Audit)</span>
                </h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                
                {/* Regular Good Condition */}
                <button
                  type="button"
                  onClick={() => handleConditionChange('good')}
                  className={`cond-card p-5 rounded-xl border text-center flex flex-col items-center gap-2 bg-white cursor-pointer w-full ${
                    condition === 'good' 
                      ? 'border-emerald-500 ring-2 ring-emerald-500/10 bg-emerald-50/30' 
                      : 'cond-inactive'
                  }`}
                >
                  <div className="cond-icon-wrapper">
                    <div className="geom-cond-good"></div>
                  </div>
                  <span className="font-bold text-sm text-slate-800">อุปกรณ์สภาพสมบูรณ์</span>
                  <p className="text-xs text-slate-500 leading-tight">สะอาด ปลอดภัย ไม่มีรอยชำรุด</p>
                </button>

                {/* Mild Damage */}
                <button
                  type="button"
                  onClick={() => handleConditionChange('damaged_minor')}
                  className={`cond-card p-5 rounded-xl border text-center flex flex-col items-center gap-2 bg-white cursor-pointer w-full ${
                    condition === 'damaged_minor' 
                      ? 'border-amber-500 ring-2 ring-amber-500/10 bg-amber-50/30' 
                      : 'cond-inactive'
                  }`}
                >
                  <div className="cond-icon-wrapper">
                    <div className="geom-cond-minor"></div>
                  </div>
                  <span className="font-bold text-sm text-slate-800">ชำรุดเสียหายเล็กน้อย</span>
                  <p className="text-xs text-slate-500 leading-tight">มีรอยถลอก อุปกรณ์ย่อยหายเล็กน้อย</p>
                </button>

                {/* Major Damage */}
                <button
                  type="button"
                  onClick={() => handleConditionChange('damaged_major')}
                  className={`cond-card p-5 rounded-xl border text-center flex flex-col items-center gap-2 bg-white cursor-pointer w-full ${
                    condition === 'damaged_major' 
                      ? 'border-red-500 ring-2 ring-red-500/10 bg-red-50/30' 
                      : 'cond-inactive'
                  }`}
                >
                  <div className="cond-icon-wrapper">
                    <div className="geom-cond-major"></div>
                  </div>
                  <span className="font-bold text-sm text-slate-800">ชำรุดเสียหายหนัก</span>
                  <p className="text-xs text-slate-500 leading-tight">เครื่องใช้งานไม่ได้ ต้องส่งโรงงาน</p>
                </button>

              </div>
            </div>

            {/* If damaged, show adjusting fields */}
            {condition !== 'good' && (
              <div className="p-4 bg-sky-50/60 rounded-xl border border-sky-200/60 space-y-4 animate-in slide-in-from-top-3 duration-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-ambient-900 border-b border-sky-200 pb-1.5">
                  <AlertTriangle className="w-4 h-4 text-sky-600" />
                  <span>จัดการอัตราส่วนค่าปรับและบันทึกหลักฐาน</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">เงินค่าปรับตามจริง (ปรับเพิ่ม/ลดได้) (บาท):</label>
                    <input
                      type="number"
                      required
                      value={fineAmount}
                      max={selectedTx.depositPaid}
                      onChange={(e) => setFineAmount(Math.min(selectedTx.depositPaid, Number(e.target.value)))}
                      className="w-full text-xs font-mono font-bold px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">คำอธิบายสาเหตุชำรุดเสียหาย:</label>
                    <input
                      type="text"
                      required
                      placeholder="เช่น คราบหน้าจอเปื้อนน้ำยา, ราวกั้นกระแทกบุบงอ..."
                      value={fineDetails}
                      onChange={(e) => setFineDetails(e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Calculations summaries */}
            <div className="space-y-4 mt-8">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-sky-800 text-white flex items-center justify-center font-bold shadow-sm text-sm">
                  3
                </div>
                <h4 className="text-sm font-bold text-slate-700">สรุปคำนวณเงินคืน</h4>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-600 font-medium">วงมัดจำทั้งหมดที่ถือครองอยู่:</span>
                  <span className="font-bold text-slate-900">{selectedTx.depositPaid.toLocaleString()} บาท</span>
                </div>
                {fineAmount > 0 && (
                  <div className="flex justify-between items-center text-sm text-rose-600">
                    <span className="font-medium">หักยอดค่าปรับความเสียหาย:</span>
                    <span className="font-bold">- {fineAmount.toLocaleString()} บาท</span>
                  </div>
                )}
                
                <div className="border-t-2 border-dashed border-slate-200"></div>

                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <p className="text-sky-700 font-bold text-sm">ยอดเงินที่การเงินพร้อมคืนผู้ยืม:</p>
                    <p className="text-slate-500 text-xs">รวมค่าธรรมเนียมและหักค่าปรับ (ถ้ามี)</p>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-sky-600">
                      {Math.max(0, selectedTx.depositPaid - fineAmount).toLocaleString()}
                    </span>
                    <span className="text-sky-600 font-bold text-sm">บาท</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Submitter */}
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">บันทึกคืนโดย: {staffName}</span>
              <button type="submit" className="btn-return-container">
                <div className="btn-return-left-side">
                  <div className="btn-return-card">
                    <div className="btn-return-card-line"></div>
                    <div className="btn-return-buttons"></div>
                  </div>
                  <div className="btn-return-post">
                    <div className="btn-return-post-line"></div>
                    <div className="btn-return-screen">
                      <div className="btn-return-icon">฿</div>
                    </div>
                    <div className="btn-return-numbers"></div>
                    <div className="btn-return-numbers-line2"></div>
                  </div>
                </div>
                <div className="btn-return-right-side">
                  <div className="btn-return-new">ยืนยันรับคืน & ส่งเคลม</div>
                  <svg
                    className="btn-return-arrow"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 451.846 451.847"
                  >
                    <path
                      d="M345.441 248.292L151.154 442.573c-12.359 12.365-32.397 12.365-44.75 0-12.354-12.354-12.354-32.391 0-44.744L278.318 225.92 106.409 54.017c-12.354-12.359-12.354-32.394 0-44.748 12.354-12.359 32.391-12.359 44.75 0l194.287 194.284c6.177 6.18 9.262 14.271 9.262 22.366 0 8.099-3.091 16.196-9.267 22.373z"
                      fill="#e0f7fa"
                    ></path>
                  </svg>
                </div>
              </button>
            </div>

          </form>
        ) : (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200/60 rounded-xl p-16 text-center space-y-3">
            <CheckSquare className="w-12 h-12 text-slate-300 stroke-1 mx-auto" />
            <h4 className="font-bold text-slate-600 text-sm">กรุณาเลือกสัญญายืมอ้างอิง</h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              กรุณาค้นหาและคลิกเลือกสัญญายืมด้านซ้ายมือเพื่อเปิดหน้าจอตรวจสอบสภาพและรับคืนอุปกรณ์โรงพยาบาล
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
