import fs from 'fs';

const filePath = 'c:/Users/sitha/HosxpProject/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// The original table, grid stats, and KPIs that were deleted:
const missingContent = `            <table className="w-full text-left text-xs mb-0">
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
                      <span className="text-slate-800 font-bold">{t.items.map(i=>i.name).join(', ')}</span>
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
        </div>
      )}

      {/* Grid Stats */}
      {true && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Widget 1: All equipment */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase">อุปกรณ์ทั้งหมด</p>
              <h3 className="text-2xl font-black text-slate-800 font-mono">
                {stats.totalEquipment} <span className="text-sm font-normal text-slate-400">รายการ</span>
              </h3>
            </div>
            <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
              <HeartPulse className="w-6 h-6" />
            </div>
          </div>

          {/* Widget 2: Ready for Borrow */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase">พร้อมใช้</p>
              <h3 className="text-2xl font-black text-emerald-600 font-mono">
                {stats.availableEquipment} <span className="text-sm font-normal text-slate-400">รายการ</span>
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>

          {/* Widget 3: Active borrowings */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase">ยืมใช้งาน</p>
              <h3 className="text-2xl font-black text-amber-500 font-mono">
                {stats.borrowedEquipment} <span className="text-sm font-normal text-slate-400">รายการ</span>
              </h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
              <Activity className="w-6 h-6" />
            </div>
          </div>

          {/* Widget 4: Repairing */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase">ซ่อมบำรุง</p>
              <h3 className="text-2xl font-black text-red-500 font-mono">
                {stats.repairEquipment} <span className="text-sm font-normal text-slate-400">รายการ</span>
              </h3>
            </div>
            <div className="p-3 bg-red-50 text-red-500 rounded-xl">
              <Ban className="w-6 h-6" />
            </div>
          </div>

        </div>
      )}

      {/* Second Row: Additional Quick KPIs */}
      {true && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* KPI 1: Wait Paid */}
          <div className="bg-gradient-to-br from-indigo-50 to-white/80 p-5 rounded-xl border border-indigo-100/50 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-indigo-100/60 text-indigo-700 rounded-lg shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 tracking-wide uppercase">รอชำระค่าประกัน</p>
              <h4 className="text-lg font-bold text-slate-800 font-mono mt-0.5">
                {stats.pendingPaymentCount} สัญญายืม
              </h4>
              <button 
                onClick={() => onNavigateToTab('finance')}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold underline transition-colors mt-1 pointer-events-auto"
              >
                {stats.pendingPaymentCount} รายการ &rarr;
              </button>
            </div>
          </div>

          {/* KPI 2: Held Deposits */}
          <div className="bg-gradient-to-br from-emerald-50 to-white/80 p-5 rounded-xl border border-emerald-100/50 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-emerald-100/60 text-emerald-700 rounded-lg shrink-0">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 tracking-wide uppercase">เงินประกันของเสียหาย</p>
              <h4 className="text-lg font-bold text-slate-800 font-mono mt-0.5">
                {stats.revenueDeposit.toLocaleString()} <span className="text-xs font-normal">บาท</span>
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">
                เงินค้ำประกันที่พร้อมคืนผู้ป่วยเมื่อส่งมอบเครื่องสมบูรณ์
              </p>
            </div>
          </div>

          {/* KPI 3: Fines Collected */}
          <div className="bg-gradient-to-br from-sky-50 to-white/80 p-5 rounded-xl border border-sky-100/50 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-sky-100/60 text-sky-700 rounded-lg shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 tracking-wide uppercase">ค่าปรับ</p>
              <h4 className="text-lg font-bold text-slate-800 font-mono mt-0.5">
                {stats.revenueFines.toLocaleString()} <span className="text-xs font-normal">บาท</span>
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">
                นำเข้าเป็นส่วนทุนพัฒนาระบบซ่อมและอะไหล่ทดแทน
              </p>
            </div>
          </div>

        </div>
      )}

      {/* Main Grid: Data trends and Recent borrowings */}
      {true && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Visual borrowing trend chart using elegant SVG layout */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs lg:col-span-7 flex flex-col">
            <div className="flex justify-between items-center mb-6">`;

const lines = content.split('\n');

// Find the start of the corruption
let startIndex = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('<div className="overflow-x-auto border border-slate-150 rounded-xl">')) {
    startIndex = i + 1; // we'll append missingContent right after this line
    break;
  }
}

// Find the end of the broken part (line 1914: </div>tify-between items-center mb-6">)
let endBrokenIndex = -1;
for (let i = startIndex; i < lines.length; i++) {
  if (lines[i].includes('tify-between items-center mb-6">')) {
    endBrokenIndex = i;
    break;
  }
}

if (startIndex !== -1 && endBrokenIndex !== -1) {
  // Remove the corrupted lines
  lines.splice(startIndex, endBrokenIndex - startIndex + 1, missingContent);
  
  // Write back
  fs.writeFileSync(filePath, lines.join('\n'));
  console.log("Dashboard.tsx repaired successfully.");
} else {
  console.log("Could not find indices", startIndex, endBrokenIndex);
}
