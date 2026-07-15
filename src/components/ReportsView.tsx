/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  BarChart, 
  Settings, 
  AlertTriangle, 
  ArrowUpRight, 
  CloudDownload,
  Printer,
  TrendingUp,
  Award
} from 'lucide-react';
import { BorrowTransaction, PaymentTransaction, Equipment } from '../types';

interface ReportsProps {
  transactions: BorrowTransaction[];
  payments: PaymentTransaction[];
  equipment: Equipment[];
}

export default function ReportsView({ transactions, payments, equipment }: ReportsProps) {
  const [reportSubTab, setReportSubTab] = useState<'utilization' | 'damages' | 'financials'>('utilization');

  // 1. Calculations for utilization rate
  const equipmentStats = equipment.map(eq => {
    const total = eq.items.length;
    const borrowed = eq.items.filter(i => i.itemStatus === 'borrowed').length;
    const repair = eq.items.filter(i => i.itemStatus === 'repair').length;
    const available = total - borrowed - repair;
    const utilizationRate = total > 0 ? Math.round((borrowed / total) * 100) : 0;

    return {
      id: eq.id,
      name: eq.name,
      type: eq.type,
      total,
      borrowed,
      repair,
      available,
      utilizationRate
    };
  });

  // 2. Calculations for damage reports
  const damagedTransactions = transactions.filter(t => t.status === 'returned' && t.conditionAtReturn !== 'good');

  // 3. Financial summaries calculations
  const totalFines = payments.filter(p => p.type === 'fine_payment').reduce((s, p) => s + p.amount, 0);
  const totalDepositsHeld = transactions.filter(t => t.status === 'borrowed').reduce((s, t) => s + t.depositPaid, 0);
  const totalRefundsDone = payments.filter(p => p.type === 'deposit_refund' || p.type === 'compound').reduce((s, p) => s + p.amount, 0);

  const handleExportCSV = () => {
    alert('ส่งออกรายงานสรุปสถิติในรูปแบบ Excel / CSV ของโรงพยาบาลสมเด็จพระยุพราชด่านซ้ายเรียบร้อยแล้ว');
  };

  return (
    <div className="space-y-6">
      
      {/* Mini tabs inside reports dashboard */}
      <div className="flex gap-2 p-1.5 bg-slate-50 border border-slate-200 shadow-3xs rounded-xl max-w-lg">
        <button
          onClick={() => setReportSubTab('utilization')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            reportSubTab === 'utilization'
              ? 'bg-sky-600 text-white shadow-xs font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          📊 ข้อมูลการยืม
        </button>
        <button
          onClick={() => setReportSubTab('damages')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            reportSubTab === 'damages'
              ? 'bg-sky-600 text-white shadow-xs font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          ⚠️ อุปกรณ์ชำรุด
        </button>
        <button
          onClick={() => setReportSubTab('financials')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            reportSubTab === 'financials'
              ? 'bg-sky-600 text-white shadow-xs font-extrabold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          💰 สรุปบัญชีมัดจำ
        </button>
      </div>

      {reportSubTab === 'utilization' && (
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                <BarChart className="w-4 h-4 text-sky-600" />
                อัตราเรียกยืมเครื่องมือสำนักงาน / อัตราครองชีพอุปกรณ์
              </h3>
              <p className="text-xs text-slate-400">เปรียบเทียบร้อยละอุปกรณ์ว่างเทียบกับความประสงค์ประชาชน</p>
            </div>
            
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100/50 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
            >
              <CloudDownload className="w-3.5 h-3.5" />
              ดาวน์โหลดรายงาน CSV
            </button>
          </div>

          <div className="space-y-4">
            
            <div className="overflow-x-auto border border-slate-150 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 border-b border-slate-155">
                    <th className="p-3">ประเภทอุปกรณ์แพทย์</th>
                    <th className="p-3 text-center">ทั้งหมด</th>
                    <th className="p-3 text-center">กำลังยืม</th>
                    <th className="p-3 text-center">ชำรุด</th>
                    <th className="p-3 text-right">อัตราการใช้งาน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                  {equipmentStats.map((stat, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/40">
                      <td className="p-3">{stat.name}</td>
                      <td className="p-3 text-center font-mono">{stat.total}</td>
                      <td className="p-3 text-center font-mono text-amber-600">{stat.borrowed}</td>
                      <td className="p-3 text-center font-mono text-red-500">{stat.repair}</td>
                      <td className="p-3 text-right font-mono font-bold text-sky-600">
                        {stat.utilizationRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {reportSubTab === 'damages' && (
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                รายงานตรวจสอบและบันทึกความรับผิดชอบอุปกรณ์แพทย์เสียหาย
              </h3>
              <p className="text-xs text-slate-400">ประวัติการดำเนินการตรวจสภาพเครื่องมือตอนส่งมอบรับคืนและยอดปรับคลัง</p>
            </div>
            
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100/50 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
            >
              <CloudDownload className="w-3.5 h-3.5" />
              รายงานส่งซ่อมบำรุง
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-150 rounded-xl">
            {damagedTransactions.length === 0 ? (
              <div className="text-center py-20 text-slate-400 text-xs font-semibold">
                ไม่มีรายงานอุปกรณ์ได้รับการประเมินว่าชำรุดตอนส่งมอบรับคืนในช่วงเวลานี้
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-700">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-150">
                    <th className="p-3">เลขสัญญา</th>
                    <th className="p-3">ชื่อสัญญารับคืน</th>
                    <th className="p-3">อุปกรณ์ที่เสียหาย</th>
                    <th className="p-3">สลักซีเรียลนัมเบอร์</th>
                    <th className="p-3">ระดับสภาพชำรุด</th>
                    <th className="p-3">คำชี้แจงความชำรุด</th>
                    <th className="p-3 text-right">ค่าปรับบำรุง (บาท)</th>
                    <th className="p-3">พนักงานผู้เซ็นประเมิน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                  {damagedTransactions.map((tx, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-bold text-slate-900">{tx.id}</td>
                      <td className="p-3">{tx.borrowerName}</td>
                      <td className="p-3">{tx.items.map(i => i.name).join(', ')}</td>
                      <td className="p-3 font-mono text-slate-500">{tx.items.map(i => i.serialNumber).join(', ')}</td>
                      <td className="p-3">
                        {tx.conditionAtReturn === 'damaged_minor' ? (
                          <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.5 rounded">ชำรุดน้อย</span>
                        ) : (
                          <span className="bg-rose-100 text-rose-800 text-[10px] px-1.5 py-0.5 rounded">ชำรุดหนักส่งช่าง</span>
                        )}
                      </td>
                      <td className="p-3 text-slate-600 font-medium">{tx.fineDetails}</td>
                      <td className="p-3 text-right font-mono text-rose-600">
                        {tx.fineAmount?.toLocaleString()}
                      </td>
                      <td className="p-3 text-slate-500 font-medium">{tx.returnStaffName || tx.staffName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      )}

      {reportSubTab === 'financials' && (
        <div className="space-y-6">
          
          {/* Quick numbers summaries grids */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="bg-gradient-to-br from-sky-50 to-white/60 p-5 rounded-xl border border-sky-100/50 shadow-3xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">ยอดเงินคลังมัดจำกำลังถือครอง:</span>
              <h4 className="text-xl font-black text-slate-800 font-mono mt-1">
                {totalDepositsHeld.toLocaleString()} <span className="text-xs font-normal">บาท</span>
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">เป็นเงินส่วนบุคคลผู้ป่วยที่มีพันธสัญญาการใช้งานปัจจุบัน</p>
            </div>

            <div className="bg-gradient-to-br from-rose-50 to-white/60 p-5 rounded-xl border border-rose-100/50 shadow-3xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">สะสมยอดหักค่ารับเงินปรับคลัง:</span>
              <h4 className="text-xl font-black text-rose-600 font-mono mt-1">
                {totalFines.toLocaleString()} <span className="text-xs font-normal">บาท</span>
              </h4>
              <p className="text-[10px] text-rose-400/80 mt-1">เงินบำรุงชำระค่าอะไหล่และอุปกรณ์สนับสนุนช่างโรงงาน</p>
            </div>

            <div className="bg-gradient-to-br from-sky-50 to-white/60 p-5 rounded-xl border border-sky-100/50 shadow-3xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">สะสมเงินคืนมัดจำผู้ยืมสำเร็จ:</span>
              <h4 className="text-xl font-black text-sky-600 font-mono mt-1">
                {totalRefundsDone.toLocaleString()} <span className="text-xs font-normal">บาท</span>
              </h4>
              <p className="text-[10px] text-sky-500 mt-1">เงินมัดจำส่งคืนญาติ/ผู้บริจาคครบถ้วนเรียบร้อยสมบูรณ์</p>
            </div>

          </div>

          {/* Audit listing of cash movements */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4">
            <h4 className="font-extrabold text-xs text-slate-700 uppercase tracking-wide border-b border-slate-50 pb-2">
              ประวัติสมุดเคลื่อนไหวเสร็จสิ้นบัญชีศูนย์ยืมคืน
            </h4>

            <div className="overflow-x-auto border border-slate-150 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150">
                    <th className="p-3">วันที่ตัดบัญชี</th>
                    <th className="p-3">ใบเสร็จเสร็จรับเงิน No.</th>
                    <th className="p-3">เลขสัญญา</th>
                    <th className="p-3">ชื่อบัญชีผู้เสียสวดมนต์</th>
                    <th className="p-3">ประเภทธุรกรรมการคลัง</th>
                    <th className="p-3 text-right">จำนวนคดีเงินไทย</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                  {payments.map((py, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-3">{py.date}</td>
                      <td className="p-3 font-mono font-bold text-slate-900">{py.receiptNo}</td>
                      <td className="p-3 font-mono text-slate-500">{py.borrowId}</td>
                      <td className="p-3">{py.borrowerName}</td>
                      <td className="p-3">
                        {py.type === 'deposit_payment' && <span className="text-sky-600">🔵 มัดจำคลัง</span>}
                        {py.type === 'deposit_refund' && <span className="text-blue-700">🔵 ส่งคืนมัดจำ</span>}
                        {py.type === 'fine_payment' && <span className="text-rose-600">🔴 ปรับคลัง</span>}
                        {py.type === 'compound' && <span className="text-orange-600">🟡 คืนเงินหักปรับ</span>}
                      </td>
                      <td className="p-3 text-right font-mono font-bold">
                        {py.amount.toLocaleString()} บาท
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
