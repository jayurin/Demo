/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Coins, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Check, 
  Search, 
  Clock, 
  Wallet,
  Receipt,
  Printer,
  Calendar,
  User as UserIcon,
  Package,
  CheckCircle2
} from 'lucide-react';
import { BorrowTransaction, PaymentTransaction } from '../types';
import { formatThaiDate } from '../utils/date';

interface FinanceWindowProps {
  transactions: BorrowTransaction[];
  payments: PaymentTransaction[];
  onPayDeposit: (borrowId: string, paymentMethod: 'cash' | 'transfer', customAmount?: number) => Promise<void>;
  onSelectTx: (tx: BorrowTransaction, docType: 'borrow_agreement' | 'return_receipt' | 'deposit_receipt') => void;
  staffName: string;
}

export default function FinanceWindow({ 
  transactions, 
  payments, 
  onPayDeposit,
  onSelectTx,
  staffName
}: FinanceWindowProps) {

  const [activeSubTab, setActiveSubTab] = useState<'pending' | 'history'>('pending');
  const [searchHistoryQuery, setSearchHistoryQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterMethod, setFilterMethod] = useState<string>('all');
  
  // States for handling checkout payment action
  const [processingTxId, setProcessingTxId] = useState('');
  const [payMethod, setPayMethod] = useState<'cash' | 'transfer'>('transfer');
  const [customDepositAmount, setCustomDepositAmount] = useState<number | ''>('');

  const pendingPaymentsList = transactions.filter(t => t.status === 'pending_payment');

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!processingTxId) return;

    await onPayDeposit(processingTxId, payMethod, customDepositAmount !== '' ? Number(customDepositAmount) : undefined);
    setProcessingTxId('');
    setCustomDepositAmount('');
  };

  const filteredHistoryPayments = payments.filter(p => {
    const isMatched = p.id.toLowerCase().includes(searchHistoryQuery.toLowerCase()) || 
                      p.borrowId.toLowerCase().includes(searchHistoryQuery.toLowerCase()) || 
                      p.borrowerName.toLowerCase().includes(searchHistoryQuery.toLowerCase());
    
    if (!isMatched) return false;
    if (filterType !== 'all' && p.type !== filterType) return false;
    if (filterMethod !== 'all' && p.paymentMethod !== filterMethod) return false;
    
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Sub Tabs switcher */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveSubTab('pending')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'pending'
              ? 'border-sky-500 text-sky-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Clock className="w-4 h-4" />
          รอชำระค่าประกัน ({pendingPaymentsList.length} รายการ)
        </button>
        <button
          onClick={() => setActiveSubTab('history')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'history'
              ? 'border-sky-500 text-sky-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Receipt className="w-4 h-4" />
          ประวัติการเงิน & ใบสำคัญส่งคืน
        </button>
      </div>

      {activeSubTab === 'pending' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* List of Pending checkout transactions */}
          <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider pb-1 flex items-center gap-2">
              <Coins className="w-4 h-4 text-sky-600" />
              คิวรอชำระเงิน
            </h3>

            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {pendingPaymentsList.length === 0 ? (
                <div className="text-center py-20 text-slate-400 space-y-2">
                  <Wallet className="w-12 h-12 text-slate-300 stroke-1 mx-auto" />
                  <p className="font-bold text-xs text-slate-500">ยินดีด้วย! ไม่มีรายการค้างเงินค่ามัดจำ</p>
                  <p className="text-[10px] text-slate-400">เมื่อเจ้าหน้าที่ศูนย์ยื่นสัญญากับญาติ รายการจะเข้ามาในแผงนี้อัตโนมัติ</p>
                </div>
              ) : (
                pendingPaymentsList.map((tx) => {
                  const depositSum = tx.items.reduce((count, i) => count + i.deposit, 0);
                  return (
                    <div 
                      key={tx.id} 
                      className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white ${
                        processingTxId === tx.id 
                          ? 'border-indigo-400 shadow-md ring-1 ring-indigo-400/20' 
                          : 'border-slate-100 shadow-sm hover:shadow-md'
                      }`}
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="font-mono font-bold text-slate-800 text-sm">{tx.id}</span>
                          <span className="text-slate-200">|</span>
                          <span className="font-bold text-slate-900 text-sm">{tx.borrowerName} {tx.borrowerLastName || ''}</span>
                          <span className="px-2.5 py-0.5 bg-teal-50 text-teal-600 rounded-full text-[10px] font-bold ml-1 border border-teal-100">
                            รอดำเนินการ
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5 mb-2.5">
                          <Package className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <p className="text-slate-600 text-xs line-clamp-2">
                            <span className="font-bold text-teal-700">อุปกรณ์: </span>
                            {tx.items.map(i => i.name).join(', ')}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-[10px] text-slate-500 font-medium">
                          <div className="flex items-center gap-1.5">
                            <UserIcon className="w-3 h-3 text-slate-400" />
                            <span>บันทึกเบิกโดย: {tx.staffName}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>{formatThaiDate(tx.borrowDate)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right sm:pl-5 sm:border-l sm:border-slate-100 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex sm:flex-col justify-between sm:justify-center items-center sm:items-end">
                        <div className="text-left sm:text-right mb-0 sm:mb-2 flex flex-col sm:block">
                          <p className="text-[10px] text-slate-400 font-medium hidden sm:block">ยอดชำระมัดจำ</p>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl font-bold text-teal-700 tracking-tight">{depositSum.toLocaleString()}</span>
                            <span className="text-xs text-slate-500 font-medium">บาท</span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => {
                            setProcessingTxId(tx.id);
                            setPayMethod('transfer');
                            setCustomDepositAmount(depositSum);
                          }}
                          className="px-4 py-2 bg-[#ca9e36] hover:bg-[#b0882e] text-xs font-bold text-white rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
                        >
                          รับชำระมัดจำ <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Cashier Payment Processing Panel */}
          <div className="lg:col-span-5">
            {processingTxId ? (
              (() => {
                const activeTx = pendingPaymentsList.find(t => t.id === processingTxId);
                if (!activeTx) return null;
                const depositAmountTotal = activeTx.items.reduce((count, i) => count + i.deposit, 0);

                return (
                  <form onSubmit={handleCheckoutSubmit} className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-5 animate-in slide-in-from-right-3 duration-200">
                    <h3 className="font-bold text-xs text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-2">
                      ลิ้นชักรับชำระค่ามัดจำอุปกรณ์
                    </h3>

                    <div className="text-xs space-y-1.5 font-semibold text-slate-700">
                      <p>สัญญายืมอ้างอิง: <strong className="font-mono text-slate-900">{activeTx.id}</strong></p>
                      <p>ผู้ชำระหลัก: <strong>{activeTx.borrowerName} {activeTx.borrowerLastName || ''}</strong></p>
                      <p className="text-slate-500">คนไข้: {activeTx.patientName} {activeTx.patientLastName || ''} ({activeTx.patientRelation})</p>
                      <div className="py-2 px-3 bg-indigo-50 border border-indigo-100 text-indigo-950 font-bold text-sm tracking-wide rounded-lg flex justify-between items-center font-mono">
                        <span>ยอดชำระตามใบสั่ง:</span>
                        <div className="flex items-center gap-2 text-right">
                          <input 
                            type="number"
                            value={customDepositAmount}
                            onChange={(e) => setCustomDepositAmount(e.target.value ? Number(e.target.value) : '')}
                            placeholder={depositAmountTotal.toString()}
                            className="w-24 text-right bg-white border border-indigo-200 px-2 py-1 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          />
                          <span>บาท</span>
                        </div>
                      </div>
                    </div>

                    {/* Choose Payment Method buttons */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        ระบุช่องทางชำระเงินคลัง:
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPayMethod('transfer')}
                          className={`p-2.5 rounded-lg border text-xs font-bold transition-all text-center cursor-pointer ${
                            payMethod === 'transfer'
                              ? 'border-indigo-500 bg-indigo-50/30 text-indigo-700 font-bold ring-2 ring-indigo-500/10'
                              : 'border-slate-200 focus:outline-hidden hover:bg-slate-50'
                          }`}
                        >
                          🏦 โอนผ่านธนาคาร (QR)
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayMethod('cash')}
                          className={`p-2.5 rounded-lg border text-xs font-bold transition-all text-center cursor-pointer ${
                            payMethod === 'cash'
                              ? 'border-indigo-500 bg-indigo-50/30 text-indigo-700 font-bold ring-2 ring-indigo-500/10'
                              : 'border-slate-200 focus:outline-hidden hover:bg-slate-50'
                          }`}
                        >
                          💵 ชำระเงินสดที่เคาน์เตอร์
                        </button>
                      </div>
                    </div>

                    {/* Cashier footer details */}
                    <div className="p-3 bg-slate-50 rounded-lg text-[10px] text-slate-400 flex items-start gap-1">
                      <Check className="w-3.5 h-3.5 text-sky-500 mt-0.5" />
                      <p>
                        เมื่อกดยืนยัน ระบบจะพิมพ์ **ใบมัดจำเสร็จสมบูรณ์** และเปลี่ยนสถานะอุปกรณ์ให้ยืม (Borrowed) ทันที ส่งออกสิทธิ์นำเครื่องกลับบ้านได้สมบูรณ์ตามขั้นตอนรพ.
                      </p>
                    </div>

                    <div className="flex gap-2 justify-end pt-3">
                      <button
                        type="button"
                        onClick={() => setProcessingTxId('')}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                      >
                        ปิดหน้าต่าง
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        ยืนยันการรับเงินมัดจำ
                      </button>
                    </div>
                  </form>
                );
              })()
            ) : (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200/60 rounded-xl p-16 text-center space-y-3">
                <Wallet className="w-12 h-12 text-slate-300 stroke-1 mx-auto" />
                <h4 className="font-bold text-slate-600 text-sm">ลิ้นชักการเงินว่าง</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  เลือกใบสั่งอุปกรณ์ค้างชำระค่ามัดจำด้านซ้ายเพื่อทำการเปิดขั้นตอนจ่ายมัดจำและออกเอกสารใบเสร็จทางสตรีมมิ่ง
                </p>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* History of payments received & refunds compiled of all systems */
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4">
          
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-sky-600" />
                ประวัติรายการรับเงิน & บันทึกคืนมัดจำโรงพยาบาล
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">สมุดรายวันรับจ่ายเงินมัดจำในระบบสะสม</p>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col md:flex-row gap-3 items-center bg-slate-50 p-3 rounded-lg border border-slate-200/60">
              <div className="relative w-full md:w-auto md:flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="ค้นประวัติด้วยใบเสร็จ มัดจำ หรือชื่อ..."
                  value={searchHistoryQuery}
                  onChange={(e) => setSearchHistoryQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-sky-500 rounded-lg text-xs font-medium"
                />
              </div>

              <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-3 py-2 focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-medium min-w-[140px] cursor-pointer"
                >
                  <option value="all">ทุกหมวดหมู่รายการ</option>
                  <option value="deposit_payment">มัดจำรับเข้า</option>
                  <option value="deposit_refund">คืนเงินมัดจำ</option>
                  <option value="fine_payment">ปรับอุปกรณ์ชำรุด</option>
                  <option value="compound">คืนหักค่าปรับ (คลัง)</option>
                </select>

                <select
                  value={filterMethod}
                  onChange={(e) => setFilterMethod(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-3 py-2 focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-medium min-w-[120px] cursor-pointer"
                >
                  <option value="all">ทุกช่องทาง</option>
                  <option value="cash">คลังเงินสด</option>
                  <option value="transfer">โอนผ่านธนาคาร</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <th className="p-3">เลขที่เอกสาร</th>
                  <th className="p-3">เลขอ้างอิงสัญญา</th>
                  <th className="p-3">ชื่อสัญญารับ</th>
                  <th className="p-3">หมวดหมู่รายการ</th>
                  <th className="p-3">สถานะช่องทาง</th>
                  <th className="p-3 text-right">จำนวนเงิน (บาท)</th>
                  <th className="p-3">แคชเชียร์ผู้ทำรายการ</th>
                  <th className="p-3 text-right">เอกสาร</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistoryPayments.map((py, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/40">
                    <td className="p-3 font-mono font-bold text-slate-900">{py.id || py.receiptNo}</td>
                    <td className="p-3 font-mono text-slate-500">{py.borrowId}</td>
                    <td className="p-3 font-bold text-slate-800">
                      {py.borrowerName} {transactions.find(t => t.id === py.borrowId)?.borrowerLastName || ''}
                    </td>
                    <td className="p-3 font-semibold">
                      {py.type === 'deposit_payment' && (
                        <span className="flex items-center gap-1 text-sky-600">
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" /> มัดจำรับเข้า
                        </span>
                      )}
                      {py.type === 'deposit_refund' && (
                        <span className="flex items-center gap-1 text-blue-600">
                          <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" /> คืนเงินมัดจำ
                        </span>
                      )}
                      {py.type === 'fine_payment' && (
                        <span className="flex items-center gap-1 text-rose-600">
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" /> ปรับอุปกรณ์ชำรุด
                        </span>
                      )}
                      {py.type === 'compound' && (
                        <span className="flex items-center gap-1 text-orange-600">
                          <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" /> คืนหักค่าปรับ (คลัง)
                        </span>
                      )}
                    </td>
                    <td className="p-3 capitalize font-semibold text-slate-500">
                      {py.paymentMethod === 'cash' ? '💵 คลังเงินสด' : '🏦 โอนผ่านธนาคาร'}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-slate-800">
                      {py.amount.toLocaleString()}
                    </td>
                    <td className="p-3 text-slate-500 font-medium">{py.staffName}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          const refTx = transactions.find(t => t.id === py.borrowId);
                          if (refTx) {
                            if (py.type === 'deposit_payment') {
                              onSelectTx(refTx, 'deposit_receipt');
                            } else if (py.type === 'deposit_refund' || py.type === 'fine_payment' || py.type === 'compound') {
                              onSelectTx(refTx, 'return_receipt');
                            }
                          } else {
                            alert('ไม่พบเอกสารสัญญายืมหลักคลาวด์');
                          }
                        }}
                        className="px-2 py-1 bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 rounded flex items-center gap-1 ml-auto text-[10px] font-bold"
                      >
                        <Printer className="w-3 h-3" /> เปิดพิมพ์
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

    </div>
  );
}
