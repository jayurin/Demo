/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BorrowTransaction } from '../types';
import { HeartPulse, CheckSquare, ShieldCheck, Printer, X } from 'lucide-react';
import { formatThaiDate } from '../utils/date';

interface PrintDocumentProps {
  tx: BorrowTransaction;
  type: 'borrow_agreement' | 'return_receipt' | 'deposit_receipt';
  onClose: () => void;
  contractTerms?: string;
  paperSize?: string;
  orgAddress?: string;
  systemName?: string;
  systemSubName?: string;
  printTemplateConfig?: any;
}

function convertNumberToThaiText(num: number): string {
  if (num === 0 || isNaN(num) || !num) return 'ศูนย์บาทถ้วน';

  const THAI_NUMBERS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const THAI_UNITS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];

  let numberString = Math.floor(num).toString();
  let text = '';
  const len = numberString.length;

  for (let i = 0; i < len; i++) {
    const digit = parseInt(numberString[i]);
    const position = len - i - 1;

    if (digit !== 0) {
      if (position % 6 === 1 && digit === 1) {
        text += 'สิบ';
      } else if (position % 6 === 1 && digit === 2) {
        text += 'ยี่สิบ';
      } else if (position % 6 === 0 && digit === 1 && i > 0) {
        text += 'เอ็ด';
      } else {
        text += THAI_NUMBERS[digit] + THAI_UNITS[position % 6];
      }
    }

    if (position > 0 && position % 6 === 0) {
      text += 'ล้าน';
    }
  }

  return text + 'บาทถ้วน';
}
export default function PrintDocument({ tx, type, onClose, contractTerms, paperSize = 'A4', orgAddress = 'เลขที่ 99 ม.1 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120 | โทร 042-891-234', systemName = 'ศูนย์ยืมคืนอุปกรณ์ทางการแพทย์เพื่อการดูแลต่อเนื่องที่บ้าน', systemSubName = 'โรงพยาบาลสมเด็จพระยุพราชด่านซ้าย จ.เลย', printTemplateConfig }: PrintDocumentProps) {
  const handlePrint = () => {
    const printArea = document.getElementById('print-area-content');
    if (!printArea) return;

    const pageSize = paperSize === 'A5' ? 'A5 landscape' : paperSize === 'Letter' ? 'letter' : 'A4';
    const margin = paperSize === 'A5' ? '1.0cm' : '1.5cm';

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) { window.print(); return; }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>พิมพ์เอกสาร</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap');
            @page { size: ${pageSize}; margin: ${margin}; }
            * { font-family: 'Sarabun', sans-serif; box-sizing: border-box; }
            body { margin: 0; padding: 0; font-size: 13px; color: #1e293b; line-height: 1.6; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; font-size: 12px; }
            th { background: #f8fafc; font-weight: 600; }
            .text-center { text-align: center; }
            .font-bold { font-weight: 600; }
            .font-extrabold { font-weight: 700; }
            h1 { font-size: 16px; margin: 0; }
            h2 { font-size: 14px; margin: 0; }
            h3 { font-size: 13px; margin: 0; }
            p { margin: 2px 0; }
            
            /* Print Layout Classes */
            .grid { display: grid; }
            .grid-cols-1 { grid-template-columns: 1fr; }
            .grid-cols-2 { grid-template-columns: 1fr 1fr; }
            .md\\:grid-cols-2 { grid-template-columns: 1fr 1fr; }
            .print\\:grid-cols-2 { grid-template-columns: 1fr 1fr; }
            .print\\:grid-cols-1 { grid-template-columns: 1fr; }
            .gap-6 { gap: 1.5rem; }
            .gap-8 { gap: 2rem; }
            .flex { display: flex; }
            .flex-col { flex-direction: column; }
            .justify-between { justify-content: space-between; }
            .items-start { align-items: flex-start; }
            .items-center { align-items: center; }
            .w-16 { width: 4rem; }
            .h-16 { height: 4rem; }
            .mb-2 { margin-bottom: 0.5rem; }
            .mb-6 { margin-bottom: 1.5rem; }
            .mt-8 { margin-top: 2rem; }
            .pb-6 { padding-bottom: 1.5rem; }
            .pt-8 { padding-top: 2rem; }
            .pt-16 { padding-top: 4rem; }
            .p-4 { padding: 1rem; }
            .border-b-2 { border-bottom: 2px solid #cbd5e1; }
            .border-b { border-bottom: 1px solid #cbd5e1; }
            .border-t { border-top: 1px solid #e2e8f0; }
            .rounded-full { border-radius: 9999px; }
            .rounded-lg { border-radius: 0.5rem; }
            .bg-slate-50 { background-color: #f8fafc; }
            .bg-slate-50\\/40 { background-color: rgba(248, 250, 252, 0.4); }
            .text-sky-600 { color: #0284c7; }
            .border-slate-100 { border-color: #f1f5f9; }
            .border-slate-300 { border-color: #cbd5e1; }
            .border-slate-400 { border-color: #94a3b8; }
            .border { border-width: 1px; border-style: solid; }
            .w-full { width: 100%; }
            .w-4\\/5 { width: 80%; }
            .whitespace-pre-wrap { white-space: pre-wrap; }
          </style>
        </head>
        <body>
          ${printArea.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
  };

  const todayStr = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full p-8 relative border border-slate-100 flex flex-col my-8">

        {/* Absolute Close Icon Button on Top-Right */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors print:hidden cursor-pointer z-10"
          title="ปิดหน้าต่าง (Close)"
          id="close-modal-top-right-x"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Document Actions - Hidden on print */}
        <div className="flex justify-between items-center pb-4 mb-6 border-b border-dashed border-slate-200 print:hidden">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-sky-50 text-sky-600 rounded-md">
              <Printer className="w-5 h-5" />
            </span>
            <span className="font-semibold text-slate-800">
              {type === 'borrow_agreement' && 'สัญญายืมอุปกรณ์และข้อตกลง'}
              {type === 'return_receipt' && 'หลักฐานคำร้องการส่งคืนอุปกรณ์'}
              {type === 'deposit_receipt' && 'ใบเสร็จรับเงินค่ามัดจำ'}
            </span>
          </div>
          <div className="flex gap-2 pr-8">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg flex items-center gap-1.5 text-sm font-medium transition-colors"
            >
              <Printer className="w-4 h-4" />
              พิมพ์เอกสาร (Print)
            </button>
          </div>
        </div>

        {/* Paper Document Layout */}
        <div id="print-area-content" className="bg-white text-slate-800 p-6 md:p-8 border border-slate-300 rounded font-sans leading-relaxed">
          {/* Header */}
          <div className="flex flex-col items-center text-center pb-4 border-b-2 border-slate-300 mb-4">
            <div className="w-16 h-16 text-sky-600 mb-2 flex items-center justify-center rounded-full bg-sky-50 border-2 border-sky-300">
              <HeartPulse className="w-10 h-10" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">{systemName}</h1>
            <h2 className="text-lg font-semibold text-slate-800">{systemSubName}</h2>
            <p className="text-xs text-slate-500 mt-1 whitespace-pre-wrap">{orgAddress}</p>
          </div>

          {/* Title & Badge */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-mono text-slate-500">
                เลขที่เอกสาร / Doc No: <strong className="text-slate-800">{tx.id}</strong>
              </p>
              <p className="text-sm text-slate-500 mt-0.5">
                วันที่ทำรายการ: <strong className="text-slate-800">{formatThaiDate(tx.borrowDate)}</strong>
              </p>
            </div>
            <div className="px-3 py-1 text-slate-800 font-bold text-sm tracking-wide">
              {type === 'borrow_agreement' && 'สัญญาการยืมอุปกรณ์'}
              {type === 'return_receipt' && 'ใบสำคัญรับคืน'}
              {type === 'deposit_receipt' && 'ใบเสร็จรับเงินมัดจำ'}
            </div>
          </div>

          {/* Patient Details & Equipment */}
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm ${printTemplateConfig?.layoutStyle === 'stacked' ? 'print:grid-cols-1' : 'print:grid-cols-2'}`}>
            {/* Borrower Stats */}
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 space-y-2">
              <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-1 flex items-center gap-1">
                {printTemplateConfig?.showIcons && <CheckSquare className="w-4 h-4 text-sky-600" />}
                {printTemplateConfig?.borrowerTitle || 'ข้อมูลผู้ยืม (Borrower Details)'}
              </h3>
              <p><span className="text-slate-500">ชื่อ-นามสกุลผู้ยืม:</span> <strong>{tx.borrowerTitle || ''}{tx.borrowerName} {tx.borrowerLastName || ''}</strong></p>
              <p><span className="text-slate-500">เลขประจำตัวประชาชน:</span> <strong>{tx.borrowerCitizenId || '-'}</strong></p>
              <p><span className="text-slate-500">เบอร์โทรศัพท์ติดต่อ:</span> <strong>{tx.borrowerPhone}</strong></p>
              <p><span className="text-slate-500">ความเกี่ยวข้องกับคนไข้:</span> <strong>{tx.patientRelation || 'ตนเอง'}</strong></p>
              <p><span className="text-slate-500">ที่อยู่ตามทะเบียนบ้าน:</span> <span className="text-xs font-semibold block bg-white border border-slate-100 rounded p-1.5 mt-1">{tx.borrowerAddress || tx.patientAddress || 'ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย'}</span></p>
            </div>

            {/* Patient Stats */}
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 space-y-2">
              <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-1 flex items-center gap-1">
                {printTemplateConfig?.showIcons && <ShieldCheck className="w-4 h-4 text-sky-600" />}
                {printTemplateConfig?.patientTitle || 'ข้อมูลผู้ป่วยที่ใช้งาน (Patient Status)'}
              </h3>
              <p><span className="text-slate-500">ชื่อ-นามสกุลผู้ป่วย:</span> <strong>{tx.patientTitle || ''}{tx.patientName} {tx.patientLastName || ''}</strong></p>
              <p>
                <span className="text-slate-500">อายุ:</span> <strong>{tx.patientAge ? `${tx.patientAge} ปี` : '-'}</strong> |
                <span className="text-slate-500 ml-2">ประเภท:</span> <strong className="text-teal-700 bg-teal-50 px-1 py-0.5 rounded text-[11px]">{tx.patientRequesterType || 'ผู้ป่วยทั่วไป'}</strong>
              </p>
              <p><span className="text-slate-500">สิทธิคุ้มครอง:</span> <strong className="text-sky-700">{tx.patientHealthScheme || 'บัตรทอง (UC)'}</strong></p>
              <p><span className="text-slate-500">วันครบส่งคืน:</span> <strong className="text-rose-600 underline bg-rose-50 px-1">{formatThaiDate(tx.dueDate)}</strong></p>
              <p><span className="text-slate-500">พิกัดบ้าน (GPS):</span> <strong className="text-slate-700 font-mono text-xs">{tx.patientLatitude && tx.patientLongitude ? `${tx.patientLatitude}, ${tx.patientLongitude}` : 'ไม่ได้ระบุ'}</strong></p>
              <p><span className="text-slate-500">ปัญหาสุขภาพ:</span> <span className="text-slate-600 text-xs block bg-white border border-slate-100 rounded p-1 mt-1">{tx.patientProblemStance || 'ไม่ระบุอาการโรค/อาการป่วยหลัก'}</span></p>
              <p><span className="text-slate-500">ที่อยู่ในปัจจุบันเพื่อติดตาม:</span> <span className="text-xs block bg-white border border-slate-100 rounded p-1.5 mt-1">{tx.patientAddress || 'ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย'}</span></p>
            </div>
          </div>

          {/* Table of items */}
          <div className="mb-6 border border-slate-200 rounded-lg overflow-hidden text-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="p-3 font-semibold">รายการอุปกรณ์</th>
                  <th className="p-3 font-semibold">เลขครุภัณฑ์</th>
                  <th className="p-3 font-semibold text-center">จำนวน</th>
                  <th className="p-3 font-semibold text-right">จำนวนเงิน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(tx.items || []).map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-3 font-medium text-slate-800">{item.name}</td>
                    <td className="p-3 font-mono text-slate-600 text-xs">{item.serialNumber}</td>
                    <td className="p-3 text-center text-slate-600">1</td>
                    <td className="p-3 text-right font-mono font-semibold">
                      {Number(item.deposit || 0).toLocaleString()} บาท
                    </td>
                  </tr>
                ))}

                {/* Mathematical calculations below the table */}
                <tr className="bg-slate-50/70 py-1 border-t border-slate-200">
                  <td colSpan={3} className="p-3 text-right text-slate-600 font-medium">รวมค่ามัดจำอุปกรณ์ทั้งหมด:</td>
                  <td className="p-3 text-right font-mono font-bold text-slate-800">
                    {(tx.items || []).reduce((total, i) => total + (Number(i.deposit) || 0), 0).toLocaleString()} บาท
                  </td>
                </tr>
                <tr className="bg-slate-50/40">
                  <td colSpan={4} className="p-3 text-right text-xs font-bold text-slate-500">
                    ตัวอักษร: ( {convertNumberToThaiText((tx.items || []).reduce((total, i) => total + (Number(i.deposit) || 0), 0))} )
                  </td>
                </tr>

                {type === 'deposit_receipt' && (
                  <>
                    <tr className="bg-sky-50/50 text-sky-850">
                      <td colSpan={3} className="p-3 text-right font-bold">ยอดเงินมัดจำที่จัดเก็บแล้ว (ชำระเสร็จสิ้น):</td>
                      <td className="p-3 text-right font-mono font-bold text-sky-700">
                        {tx.depositPaid.toLocaleString()} บาท
                      </td>
                    </tr>
                    <tr className="bg-sky-50/20">
                      <td colSpan={4} className="p-3 text-right text-xs font-bold text-slate-500">
                        ตัวอักษร: ( {convertNumberToThaiText(tx.depositPaid)} )
                      </td>
                    </tr>
                  </>
                )}

                {tx.status === 'returned' && (
                  <>
                    <tr className="bg-orange-50/30 text-orange-950 border-t border-slate-100">
                      <td colSpan={3} className="p-3 text-right font-medium">
                        สภาพอุปกรณ์เมื่อส่งคืน:
                      </td>
                      <td className="p-3 text-right font-bold text-slate-800">
                        {tx.conditionAtReturn === 'good' && '🟢 สมบูรณ์เรียบร้อยดี'}
                        {tx.conditionAtReturn === 'damaged_minor' && '🟡 ชำรุดเสียหายเล็กน้อย'}
                        {tx.conditionAtReturn === 'damaged_major' && '🔴 ชำรุดเสียหายหนัก'}
                      </td>
                    </tr>
                    {tx.fineAmount && tx.fineAmount > 0 ? (
                      <>
                        <tr className="bg-rose-50 text-rose-900 border-t border-slate-100">
                          <td colSpan={3} className="p-3 text-right font-medium text-rose-700">
                            ค่าปรับอุปกรณ์เสียหาย ({tx.fineDetails}):
                          </td>
                          <td className="p-3 text-right font-mono font-bold text-rose-600">
                            - {tx.fineAmount.toLocaleString()} บาท
                          </td>
                        </tr>
                        <tr className="bg-rose-50/30">
                          <td colSpan={4} className="p-3 text-right text-xs font-bold text-rose-500">
                            ตัวอักษร: ( {convertNumberToThaiText(tx.fineAmount)} )
                          </td>
                        </tr>
                      </>
                    ) : null}
                    <tr className="bg-sky-50 text-sky-950 font-semibold border-t-2 border-slate-200">
                      <td colSpan={3} className="p-3 text-right text-sky-800">ยอดเงินคืนแก่ผู้ยืม:</td>
                      <td className="p-3 text-right font-mono font-bold text-sky-700">
                        {(tx.refundAmount || 0).toLocaleString()} บาท
                      </td>
                    </tr>
                    <tr className="bg-sky-50/30">
                      <td colSpan={4} className="p-3 text-right text-xs font-bold text-sky-850">
                        ตัวอักษร: ( {convertNumberToThaiText(tx.refundAmount || 0)} )
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          {/* Signatures & Conditions */}
          <div className="space-y-4 mt-6">
            {type === 'borrow_agreement' && (
              <div className="p-4 rounded-lg bg-sky-50/40 border border-sky-100/70 text-xs text-sky-950/85 space-y-1.5 whitespace-pre-wrap">
                <p className="font-semibold text-slate-800 text-sm">เงื่อนไขสัญญายืมคืนอุปกรณ์โรงพยาบาลสมเด็จพระยุพราชด่านซ้าย:</p>
                <div className="leading-relaxed">{contractTerms || `1. ผู้ยืมต้องหมั่นดูแลทำความสะอาดอุปกรณ์ให้อยู่ในสภาพพร้อมใช้งานเสมอ และระวังรักษาความเสียหาย
2. กรณีส่งคืนหลังจากวันครบกำหนด หรืออุปกรณ์ชำรุดเสียหาย โรงพยาบาลจะพิจารณาหักค่าปรับตามสมควรจากเงินค่ามัดจำ
3. ห้ามผู้ยืมนำอุปกรณ์นี้ไปจำหน่าย ให้ผู้อื่นยืมต่อ หรือใช้ในเชิงพาณิชย์เป็นเด็ดขาด
4. เมื่อได้รับการแจ้งเตือนก่อนวันหมดความยืม 7 วัน ผู้ยืมสามารถแจ้งความประสงค์ขยายสัญญาที่ศูนย์ยืมคืนฯ`}</div>
              </div>
            )}

            {/* Official Stamps & Signatures Grid */}
            <div className="grid grid-cols-2 gap-8 text-center text-sm pt-16">
              <div className="flex flex-col justify-end items-center">
                <div className="w-4/5 border-b border-slate-400 mb-2"></div>
                <div className="text-slate-700 font-medium mb-1">
                  {tx.borrowerName}
                </div>
                <div>
                  <p className="font-semibold text-slate-700">ผู้ยืม / ผู้รับสิทธิ์</p>
                  <p className="text-xs text-slate-400">ลงชื่อกระดาษเมื่อดำเนินการจริง</p>
                </div>
              </div>

              <div className="flex flex-col justify-end items-center">
                <div className="w-4/5 border-b border-slate-400 mb-2"></div>
                <div className="text-slate-700 font-medium mb-1">
                  {type === 'deposit_receipt' || tx.status === 'returned'
                    ? (tx.financeStaffName || 'พิมพ์ทิพย์ เงินทอง')
                    : (tx.staffName || 'จุฑามาศ รักดี')}
                </div>
                <div>
                  <p className="font-semibold text-slate-700">
                    {type === 'deposit_receipt' || tx.status === 'returned' ? 'เจ้าหน้าที่การเงิน' : 'เจ้าหน้าที่ศูนย์ยืมคืนฯ'}
                  </p>
                  <p className="text-xs text-slate-400">โรงพยาบาลสมเด็จพระยุพราชด่านซ้าย</p>
                </div>
              </div>
            </div>

            {/* Print Footer */}
            <div className="text-center pt-4 border-t border-slate-200 mt-6 text-[10px] text-slate-400 font-mono flex justify-between items-center">
              <span>วันที่พิมพ์: {todayStr}</span>
              <span>รหัสพิมพ์เอกสาร: {tx.id}-{type.toUpperCase()}</span>
              <span>รพ.สมเด็จพระยุพราชด่านซ้าย จ.เลย</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
