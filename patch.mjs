import fs from 'fs';
const file = 'src/components/Dashboard.tsx';
let content = fs.readFileSync(file, 'utf8');

const target1Start = content.indexOf('{/* Recent logs */}');
const endStr = 'ยังไม่มีรายการยืมล่าสุด\n                </div>\n              )}\n            </div>\n\n          </div>';
let target1End = content.indexOf(endStr);
if (target1End === -1) {
  // try \r\n
  const endStr2 = 'ยังไม่มีรายการยืมล่าสุด\r\n                </div>\r\n              )}\r\n            </div>\r\n\r\n          </div>';
  target1End = content.indexOf(endStr2);
  if (target1End !== -1) target1End += endStr2.length;
} else {
  target1End += endStr.length;
}

if (target1Start > -1 && target1End > -1) {
  const pieChart = `{/* Equipment Status Pie Chart */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs lg:col-span-5 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-md font-bold text-slate-800">สัดส่วนสถานะอุปกรณ์</h3>
              <div className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">ทั้งหมด {stats.totalEquipment} ชิ้น</div>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center pt-2">
              <div className="relative w-48 h-48 mb-8">
                {stats.totalEquipment > 0 ? (
                  <div 
                    className="w-full h-full rounded-full shadow-inner border-[6px] border-white"
                    style={{
                      background: \`conic-gradient(
                        #10b981 0deg \${(stats.availableEquipment / stats.totalEquipment) * 360}deg,
                        #0ea5e9 \${(stats.availableEquipment / stats.totalEquipment) * 360}deg \${((stats.availableEquipment + stats.borrowedEquipment) / stats.totalEquipment) * 360}deg,
                        #f43f5e \${((stats.availableEquipment + stats.borrowedEquipment) / stats.totalEquipment) * 360}deg 360deg
                      )\`
                    }}
                  ></div>
                ) : (
                  <div className="w-full h-full rounded-full bg-slate-100 border-[6px] border-white"></div>
                )}
                <div className="absolute inset-0 m-auto w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center flex-col">
                  <span className="text-2xl font-bold text-slate-700">{stats.availableEquipment}</span>
                  <span className="text-[10px] text-slate-400 font-semibold">พร้อมใช้</span>
                </div>
              </div>
              
              <div className="w-full grid grid-cols-3 gap-2 px-2">
                <div className="flex flex-col items-center text-center p-2 rounded-lg bg-emerald-50/50">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-bold text-slate-600">พร้อมใช้</span>
                  </div>
                  <span className="text-sm font-bold text-emerald-700">{stats.availableEquipment}</span>
                </div>
                <div className="flex flex-col items-center text-center p-2 rounded-lg bg-sky-50/50">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                    <span className="text-xs font-bold text-slate-600">ถูกยืม</span>
                  </div>
                  <span className="text-sm font-bold text-sky-700">{stats.borrowedEquipment}</span>
                </div>
                <div className="flex flex-col items-center text-center p-2 rounded-lg bg-rose-50/50">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    <span className="text-xs font-bold text-slate-600">ส่งซ่อม</span>
                  </div>
                  <span className="text-sm font-bold text-rose-700">{stats.repairEquipment}</span>
                </div>
              </div>
            </div>
          </div>`;

  const recentLogs = `      {/* Recent logs - moved to bottom */}
      <div className="mb-8 mt-2 bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <h3 className="text-md font-bold text-slate-800">รายการยืมล่าสุด</h3>
          <span className="text-xs text-sky-600 font-bold hover:underline cursor-pointer" onClick={() => onNavigateToTab('borrow-form')}>
            สัญญายืมใหม่ &rarr;
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {newestTransactions.map((tx) => {
            const isOverdue = tx.status === 'borrowed' && new Date(tx.dueDate) < new Date();
            
            let badgeClass = 'bg-slate-100 text-slate-600';
            let badgeLabel = tx.status;
            
            if (tx.status === 'pending_payment') {
              badgeClass = 'bg-rose-100 text-rose-700';
              badgeLabel = 'รอชำระมัดจำ';
            } else if (tx.status === 'borrowed') {
              badgeClass = 'bg-emerald-100 text-emerald-700';
              badgeLabel = 'กำลังใช้งาน';
            } else if (tx.status === 'returned') {
              badgeClass = 'bg-slate-100 text-slate-600';
              badgeLabel = 'คืนแล้ว';
            } else if (tx.status === 'canceled') {
              badgeClass = 'bg-slate-100 text-slate-400';
              badgeLabel = 'ยกเลิก';
            }

            return (
              <div key={tx.id} className="bg-white rounded-xl shadow-[0_1px_3px_0_rgba(0,0,0,0.05)] border border-slate-200 flex flex-col">
                <div className="p-4 flex flex-col gap-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="text-slate-800 font-bold text-[14px] leading-tight">
                      {tx.id} - {tx.borrowerName} {tx.borrowerLastName || ''}
                      <div className="text-[11px] text-slate-400 font-medium mt-0.5 font-mono">
                        {tx.borrowerPhone || '-'}
                      </div>
                    </div>
                    <div className={\`px-2 py-1 rounded-md text-[10px] font-bold shrink-0 \${badgeClass}\`}>
                      {badgeLabel}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <div className="text-[12px] text-slate-500 font-medium flex flex-wrap gap-x-3 gap-y-1">
                      <span className="whitespace-nowrap">ยืม: <span className="font-semibold text-slate-700">{tx.borrowDate}</span></span>
                      <span className="whitespace-nowrap">
                        {tx.status === 'returned' && tx.returnDate ? (
                          <>คืน: <span className="font-semibold text-slate-700">{tx.returnDate}</span></>
                        ) : (
                          <>คืน: <span className={\`font-semibold \${isOverdue ? 'text-rose-500' : 'text-slate-700'}\`}>{tx.dueDate}</span></>
                        )}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      {tx.status === 'pending_payment' && (
                        <button 
                          onClick={() => onPayDeposit(tx)}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm cursor-pointer whitespace-nowrap">
                          รับมัดจำ
                        </button>
                      )}
                      {tx.status === 'borrowed' && (
                        <button 
                          onClick={() => onSelectTx(tx, 'borrow_agreement')}
                          className="flex-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm cursor-pointer whitespace-nowrap">
                          ดูสัญญา
                        </button>
                      )}
                      {tx.status === 'returned' && (
                        <button 
                          onClick={() => onSelectTx(tx, 'return_receipt')}
                          className="flex-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm cursor-pointer whitespace-nowrap">
                          ดูใบเสร็จ
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {(tx.items && tx.items.length > 0) && (
                  <div className="px-4 py-3 border-t border-slate-100 flex gap-2 flex-wrap bg-white rounded-b-xl">
                    {tx.items.map((item) => (
                      <span key={item.id} className="bg-slate-100/80 text-slate-700 px-2 py-1 rounded text-[10px] font-semibold">
                        {item.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          
          {!(newestTransactions?.length > 0) && (
            <div className="col-span-full py-12 text-center text-slate-400 font-semibold text-sm bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
              ยังไม่มีรายการยืมล่าสุด
            </div>
          )}
        </div>
      </div>\n\n`;

  // Cut out the Recent Logs section and inject pie chart
  content = content.substring(0, target1Start) + pieChart + content.substring(target1End);
  
  // Inject recentLogs above the map
  const appendTarget = '{/* 5. แผนที่พิกัดแสดงตำแหน่งที่ยืมอุปกรณ์การแพทย์ไปใช้สำหรับเจ้าหน้าที่ */}';
  const appendIdx = content.indexOf(appendTarget);
  if (appendIdx > -1) {
    content = content.substring(0, appendIdx) + recentLogs + '      ' + content.substring(appendIdx);
    fs.writeFileSync(file, content, 'utf8');
    console.log('Successfully patched Dashboard.tsx');
  } else {
    console.log('append target not found');
  }
} else {
  console.log('Could not find start/end indices. start:', target1Start, 'end:', target1End);
}
