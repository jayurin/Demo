/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit, 
  CheckCircle, 
  Info,
  ShieldAlert,
  Image as ImageIcon,
  Tag,
  DollarSign,
  Briefcase,
  Layers,
  Wrench,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock,
  XCircle,
  Save,
  X,
  Hash,
  GripVertical
} from 'lucide-react';
import { Equipment, EquipmentItem, EquipmentItemStatus, BorrowTransaction } from '../types';

interface InventoryProps {
  equipment: Equipment[];
  transactions?: BorrowTransaction[];
  onAddOrUpdateEquipment: (eq: any) => Promise<void>;
  onDeleteEquipment: (id: string) => Promise<void>;
  currentUserId: string;
}

const presetCategoryImages = [
  { name: 'ที่นอนลม', url: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=600&q=80' },
  { name: 'เครื่องผลิตออกซิเจน', url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80' },
  { name: 'เตียงผู้ป่วย', url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80' },
  { name: 'รถเข็นนั่ง', url: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=600&q=80' },
  { name: 'เครื่องดูดเสมหะ', url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80' },
  { name: 'จักรยานมินิ', url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80' }
];

export default function Inventory({ 
  equipment, 
  transactions = [],
  onAddOrUpdateEquipment, 
  onDeleteEquipment,
  currentUserId
}: InventoryProps) {

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEq, setEditingEq] = useState<Equipment | null>(null);
  const [selectedEqForSerials, setSelectedEqForSerials] = useState<Equipment | null>(null);
  const [historySerialView, setHistorySerialView] = useState<{ equipmentName: string; itemId: string; serialNumber: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedType]);

  // Form states for creating/editing
  const [name, setName] = useState('');
  const [type, setType] = useState('เตียงผู้ป่วย');
  const [description, setDescription] = useState('');
  const [depositAmount, setDepositAmount] = useState<number>(1000);
  const [imageUrl, setImageUrl] = useState('');
  const [itemsList, setItemsList] = useState<EquipmentItem[]>([]);

  // Open modal for editing
  const handleEditClick = (eq: Equipment) => {
    setEditingEq(eq);
    setName(eq.name);
    setType(eq.type);
    setDescription(eq.description);
    setDepositAmount(eq.depositAmount);
    setImageUrl(eq.imageUrl || '');
    setItemsList(eq.items.map(item => ({
      itemId: item.itemId,
      serialNumber: item.serialNumber,
      itemStatus: item.itemStatus,
      brand: item.brand || '',
      model: item.model || '',
      price: item.price !== undefined ? item.price : 0,
      notes: item.notes || ''
    })));
    setShowAddModal(true);
  };

  const handleOpenAdd = () => {
    setEditingEq(null);
    setName('');
    setType('เตียงผู้ป่วย');
    setDescription('');
    setDepositAmount(1000);
    setImageUrl('');
    setItemsList([{ itemId: '', serialNumber: '', itemStatus: 'available', brand: '', model: '', price: 0, notes: '' }]);
    setShowAddModal(true);
  };

  const handleAddItemRow = () => {
    setItemsList([...itemsList, { itemId: '', serialNumber: '', itemStatus: 'available', brand: '', model: '', price: 0, notes: '' }]);
  };

  const handleRemoveItemRow = (index: number) => {
    setItemsList(itemsList.filter((_, idx) => idx !== index));
  };

  const handleItemPropertyChange = (index: number, key: keyof EquipmentItem, value: any) => {
    const updated = [...itemsList];
    updated[index] = { ...updated[index], [key]: value };
    setItemsList(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Filter out rows and clean properties
    const configuredItems = itemsList.map((item, idx) => {
      const fallbackId = editingEq 
        ? `${editingEq.id}-${String(idx + 1).padStart(3, '0')}`
        : '';
      return {
        itemId: item.itemId?.trim() || fallbackId,
        serialNumber: item.serialNumber?.trim() || `SN-${Math.floor(1000 + Math.random() * 9000)}-${idx + 1}`,
        itemStatus: item.itemStatus || 'available',
        brand: item.brand?.trim() || '',
        model: item.model?.trim() || '',
        price: item.price ? Number(item.price) : 0,
        notes: item.notes?.trim() || ''
      };
    });

    const payload = {
      id: editingEq?.id,
      name,
      type,
      description,
      depositAmount: Number(depositAmount),
      imageUrl,
      items: configuredItems,
      status: 'active'
    };

    await onAddOrUpdateEquipment(payload);
    setShowAddModal(false);
  };

  // Find all category types for filtering
  const equipmentTypes = ['all', ...Array.from(new Set(equipment.map(e => e.type)))];

  // Filtering list
  const filteredEquipment = equipment.filter(eq => {
    const matchesSearch = eq.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          eq.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          eq.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedType === 'all' || eq.type === selectedType;
    return matchesSearch && matchesType;
  });

  const itemsPerPage = 4;
  const totalPages = Math.ceil(filteredEquipment.length / itemsPerPage);
  const validCurrentPage = Math.min(Math.max(currentPage, 1), totalPages || 1);
  const startIndex = (validCurrentPage - 1) * itemsPerPage;
  const paginatedEquipment = filteredEquipment.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-6">
      
      {/* Search and Action Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Search Input bar */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="ค้นหาชื่ออุปกรณ์ รหัส หรือรายละเอียด..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-sky-500 rounded-lg text-sm text-slate-700 font-medium transition-colors"
          />
        </div>

        {/* Filters and Add button */}
        <div className="flex w-full md:w-auto items-center justify-end gap-3 self-stretch md:self-auto">
          
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg text-xs font-semibold text-slate-600">
            <Filter className="w-3.5 h-3.5" />
            <span>ประเภท:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-transparent border-none outline-hidden cursor-pointer font-bold text-slate-800 focus:ring-0"
            >
              {equipmentTypes.map((t) => (
                <option key={t} value={t}>
                  {t === 'all' ? 'ทั้งหมด' : t}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs hover:shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มรายการ</span>
          </button>

        </div>

      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {paginatedEquipment.map((eq) => {
          
          // count internal status values
          const availableCount = eq.items.filter(item => item.itemStatus === 'available').length;
          const borrowedCount = eq.items.filter(item => item.itemStatus === 'borrowed').length;
          const repairCount = eq.items.filter(item => item.itemStatus === 'repair').length;
          const damagedCount = eq.items.filter(item => item.itemStatus === 'damaged').length;

          return (
            <div 
              key={eq.id} 
              onClick={() => setSelectedEqForSerials(eq)}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group/card cursor-pointer hover:shadow-md transition-all relative"
            >
              {/* Product Image Banner */}
              <div className="h-44 bg-slate-100 relative overflow-hidden">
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
                    <ImageIcon className="w-10 h-10 text-slate-300" />
                    <span className="text-[10px] text-slate-400 font-bold">ไม่มีรูปภาพ</span>
                  </div>
                )}
                
                {/* Float Category Tag */}
                <span className="absolute top-3 left-3 px-3 py-1 bg-white text-sky-700 text-xs font-bold rounded-lg shadow-xs border border-slate-100/50">
                  {eq.type}
                </span>

                {/* Hover Actions */}
                <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover/card:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditClick(eq);
                    }}
                    className="p-1.5 bg-white/90 backdrop-blur-xs hover:bg-white text-slate-600 rounded-lg shadow-sm transition-colors border border-slate-100"
                    title="แก้ไขข้อมูล"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`คุณแน่ใจหรือไม่ที่จะลบอุปกรณ์ ${eq.name}?`)) {
                        onDeleteEquipment(eq.id);
                      }
                    }}
                    className="p-1.5 bg-white/90 backdrop-blur-xs hover:bg-white text-rose-600 rounded-lg shadow-sm transition-colors border border-slate-100"
                    title="ลบอุปกรณ์"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-base font-extrabold text-slate-900 leading-snug line-clamp-2">
                  {eq.name}
                </h3>
                
                <div className="mt-1.5 text-xs text-slate-600 space-y-0.5 font-medium">
                  <p>รหัสอ้างอิง: {eq.id}</p>
                  <p>ทั้งหมด: {eq.items.length} ชิ้น</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 mt-4">
                  <div className="bg-green-100/70 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 border border-green-200/50">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-xs text-slate-700 font-medium">พร้อมใช้: <strong className="font-bold">{availableCount}</strong></span>
                  </div>
                  <div className="bg-orange-100/70 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 border border-orange-200/50">
                    <Clock className="w-4 h-4 text-orange-600" />
                    <span className="text-xs text-slate-700 font-medium">ถูกยืม: <strong className="font-bold">{borrowedCount}</strong></span>
                  </div>
                  <div className="bg-yellow-100/70 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 border border-yellow-200/50">
                    <Wrench className="w-4 h-4 text-yellow-600" />
                    <span className="text-xs text-slate-700 font-medium">ส่งซ่อม: <strong className="font-bold">{repairCount}</strong></span>
                  </div>
                  <div className="bg-red-100/70 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 border border-red-200/50">
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span className="text-xs text-slate-700 font-medium">ชำรุด: <strong className="font-bold">{damagedCount}</strong></span>
                  </div>
                </div>

                <div className="mt-4 border-[1.5px] border-sky-300 bg-sky-50 rounded-xl px-4 py-2.5 flex items-center justify-center gap-2">
                  <div className="bg-sky-600 rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                    <DollarSign className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 whitespace-nowrap">
                    ค่าประกัน: <strong className="text-sky-700">{eq.depositAmount.toLocaleString()} บาท / ชิ้น</strong>
                  </span>
                </div>
              </div>

              <div className="px-4 pb-4 pt-1">
                <button className="w-full bg-[#3b82f6] hover:bg-blue-600 text-white rounded-2xl py-2.5 text-sm font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-sm">
                  ดูรายละเอียด <span className="font-black text-lg leading-none -mt-0.5">&rsaquo;</span>
                </button>
              </div>

            </div>
          );
        })}

      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border border-slate-100 bg-white px-4 py-3 sm:px-6 rounded-xl mt-4 shadow-2xs">
          <div className="flex flex-1 justify-between sm:hidden">
            <button
              onClick={(e) => { e.stopPropagation(); setCurrentPage(prev => Math.max(prev - 1, 1)); }}
              disabled={validCurrentPage === 1}
              className="relative inline-flex items-center rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              ก่อนหน้า
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setCurrentPage(prev => Math.min(prev + 1, totalPages)); }}
              disabled={validCurrentPage === totalPages}
              className="relative ml-3 inline-flex items-center rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              ถัดไป
            </button>
          </div>
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-slate-500">
                แสดงรายการที่ <span className="font-bold text-slate-800">{startIndex + 1}</span> ถึง{' '}
                <span className="font-bold text-slate-800">
                  {Math.min(startIndex + itemsPerPage, filteredEquipment.length)}
                </span>{' '}
                จากทั้งหมด <span className="font-bold text-slate-800">{filteredEquipment.length}</span> รายการ
              </p>
            </div>
            <div>
              <nav className="isolate inline-flex -space-x-px rounded-md gap-1" aria-label="Pagination">
                <button
                  onClick={(e) => { e.stopPropagation(); setCurrentPage(prev => Math.max(prev - 1, 1)); }}
                  disabled={validCurrentPage === 1}
                  className="relative inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  ก่อนหน้า
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={(e) => { e.stopPropagation(); setCurrentPage(page); }}
                    className={`relative inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                      page === validCurrentPage
                        ? 'z-10 bg-sky-600 text-white border border-sky-600'
                        : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={(e) => { e.stopPropagation(); setCurrentPage(prev => Math.min(prev + 1, totalPages)); }}
                  disabled={validCurrentPage === totalPages}
                  className="relative inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  ถัดไป
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Serial Numbers Popup Modal */}
      {selectedEqForSerials && (
        <div 
          className="fixed inset-0 flex items-center justify-center p-4 z-50"
          style={{backgroundColor:'rgba(0,0,0,0.4)', backdropFilter:'blur(4px)'}}
          onClick={() => setSelectedEqForSerials(null)}
        >
          <div 
            className="rounded-2xl shadow-2xl max-w-2xl w-full relative flex flex-col bg-white overflow-hidden"
            style={{maxHeight:'90vh'}}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-200 p-8 pb-6">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-blue-600 px-3 py-1 bg-blue-50 rounded-md mb-4 inline-block">
                  EQUIPMENT DETAILS
                </span>
                <h3 className="text-2xl font-bold text-slate-900 leading-snug mb-2">
                  รายการซีเรียลสำหรับ: {selectedEqForSerials.name}
                </h3>
                <p className="text-base text-slate-600 font-medium">
                  รหัสอ้างอิงหลัก: {selectedEqForSerials.id}
                </p>
              </div>
              <button 
                onClick={() => setSelectedEqForSerials(null)}
                className="p-1 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            {/* List Body */}
            <div className="overflow-y-auto flex-grow space-y-4 p-8 max-h-[55vh]">
              {selectedEqForSerials.items.length === 0 ? (
                <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <span className="text-2xl mb-1 block">⚠️</span>
                  <p className="text-sm font-bold">ไม่มีรายการหมายเลขซีเรียลในระบบ</p>
                </div>
              ) : (
                selectedEqForSerials.items.map((item, idx) => {
                  let statusColor = "bg-slate-100 text-slate-700";
                  let dotColor = "bg-slate-500";
                  let statusText = "ไม่ทราบสถานะ";
                  
                  if (item.itemStatus === 'available') {
                    statusColor = "bg-green-100 text-green-700";
                    dotColor = "bg-green-500";
                    statusText = "พร้อมใช้";
                  } else if (item.itemStatus === 'borrowed') {
                    statusColor = "bg-[#fde68a] text-[#92400e]";
                    dotColor = "bg-[#b45309]";
                    statusText = "อยู่ระหว่างยืม";
                  } else if (item.itemStatus === 'repair') {
                    statusColor = "bg-sky-100 text-sky-700";
                    dotColor = "bg-sky-500";
                    statusText = "ซ่อมบำรุง";
                  } else if (item.itemStatus === 'damaged') {
                    statusColor = "bg-rose-100 text-rose-700";
                    dotColor = "bg-rose-500";
                    statusText = "ชำรุด";
                  }

                  return (
                    <div 
                      key={item.itemId || idx} 
                      className="border border-slate-200 rounded-xl bg-slate-50/30 overflow-hidden"
                    >
                      <div className="p-5 flex justify-between items-start gap-4">
                        {/* Name/Serial */}
                        <div>
                          <span className="text-xs text-slate-500 font-bold block mb-1">ลำดับที่ #{idx + 1}</span>
                          <h4 className="font-mono font-bold text-xl text-slate-800 flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${dotColor} inline-block`}></span>
                            #{item.serialNumber}
                          </h4>
                        </div>

                        {/* Status Tag */}
                        <div>
                          <span className={`text-sm px-4 py-1.5 rounded-full font-bold inline-flex items-center gap-2 ${statusColor}`}>
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
                            {statusText}
                          </span>
                        </div>
                      </div>

                      {/* Meta details if any */}
                      <div className="px-5 py-4 border-t border-slate-200 flex justify-between items-center">
                        <div>
                           <span className="text-xs text-slate-500 font-bold block mb-1">ราคาต่อหน่วย</span>
                           <div className="flex items-baseline gap-1">
                             <span className="text-xl font-bold text-blue-600">฿{item.price !== undefined ? Number(item.price).toLocaleString() : '0'}</span>
                             <span className="text-sm text-slate-500 font-medium">บาท</span>
                           </div>
                        </div>
                        <button 
                          onClick={() => setHistorySerialView({ equipmentName: selectedEqForSerials.name, itemId: item.itemId, serialNumber: item.serialNumber })}
                          className="px-4 py-2 border border-blue-200 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg text-sm font-bold transition-colors cursor-pointer"
                        >
                          VIEW HISTORY
                        </button>
                      </div>

                      {item.notes && (
                        <div className="px-5 pb-4">
                          <div className="text-xs italic bg-rose-50/30 text-rose-600 border border-rose-100/30 p-2 rounded-lg font-medium">
                            📝 หมายเหตุย่อ: {item.notes}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}

            </div>

            {/* Footer summary */}
            <div className="bg-slate-50 p-6 border-t border-slate-200 flex justify-between items-center">
              <div className="flex items-center gap-2 text-slate-800">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="text-base font-bold">จำนวนเครื่องย่อยทั้งหมด: {selectedEqForSerials.items.length} เครื่อง</span>
              </div>
              <button 
                onClick={() => setSelectedEqForSerials(null)}
                className="px-6 py-3 bg-[#0258b0] hover:bg-blue-700 text-white rounded-lg text-base font-bold transition-colors cursor-pointer"
              >
                เสร็จสิ้น / ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historySerialView && (
        <div 
          className="fixed inset-0 flex items-center justify-center p-4 z-[60]"
          style={{backgroundColor:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)'}}
          onClick={() => setHistorySerialView(null)}
        >
          <div 
            className="rounded-2xl shadow-2xl max-w-3xl w-full relative flex flex-col bg-white overflow-hidden"
            style={{maxHeight:'90vh'}}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-200 p-6 bg-slate-50/50">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-blue-600 px-3 py-1 bg-blue-50 rounded-md mb-2 inline-block">
                  SERIAL HISTORY
                </span>
                <h3 className="text-xl font-bold text-slate-900 leading-snug">
                  ประวัติการยืม-คืนหมายเลขซีเรียล
                </h3>
                <p className="text-sm text-slate-600 font-medium mt-1">
                  อุปกรณ์: {historySerialView.equipmentName} | ซีเรียล: <span className="font-mono text-slate-800 bg-slate-200 px-1.5 rounded">{historySerialView.serialNumber}</span>
                </p>
              </div>
              <button 
                onClick={() => setHistorySerialView(null)}
                className="p-1 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            {/* List Body */}
            <div className="overflow-y-auto flex-grow p-6 bg-slate-50/30">
              {(() => {
                const history = transactions.filter(tx => tx.items && tx.items.some(i => i.itemId === historySerialView.itemId))
                                            .sort((a, b) => new Date(b.borrowDate).getTime() - new Date(a.borrowDate).getTime());
                if (history.length === 0) {
                  return (
                    <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm">
                      <Clock className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                      <p className="text-lg font-bold text-slate-600">ไม่พบประวัติการยืม</p>
                      <p className="text-base mt-2 text-slate-500">เครื่องนี้ยังไม่เคยถูกยืมใช้งานในระบบ</p>
                    </div>
                  );
                }
                
                return (
                  <div className="space-y-4">
                    {history.map((tx, idx) => (
                      <div key={tx.id || idx} className="border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-blue-400 hover:shadow-md transition-all bg-white">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-sm font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                              TX: {tx.id}
                            </span>
                            <span className={`text-sm font-bold px-3 py-1 rounded-md border ${
                              tx.status === 'returned' ? 'bg-green-50 border-green-200 text-green-700' :
                              tx.status === 'active' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                              tx.status === 'overdue' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-slate-50 border-slate-200 text-slate-700'
                            }`}>
                              {tx.status === 'returned' ? 'คืนแล้ว' :
                               tx.status === 'active' ? 'กำลังยืม' :
                               tx.status === 'overdue' ? 'เลยกำหนด' : tx.status}
                            </span>
                          </div>
                          <p className="text-lg font-bold text-slate-800 mt-3 flex items-center gap-2">
                             <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-black shrink-0">
                               {history.length - idx}
                             </div>
                            ผู้ยืม: {[tx.borrowerName, tx.borrowerLastName].filter(Boolean).join(' ') || [tx.patientName, tx.patientLastName].filter(Boolean).join(' ') || 'ไม่ระบุชื่อ'}
                          </p>
                          <p className="text-sm text-slate-500 mt-3 flex flex-wrap items-center gap-2 font-medium">
                            <Clock className="w-4 h-4 text-blue-500 shrink-0" />
                            <span className="text-slate-700">ยืมเมื่อ:</span> {new Date(tx.borrowDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                            {tx.returnDate && (
                              <>
                                <span className="mx-1 text-slate-300">|</span>
                                <span className="text-slate-700">คืนเมื่อ:</span> {new Date(tx.returnDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                              </>
                            )}
                          </p>
                        </div>
                        <div className="text-right md:text-left bg-slate-50 p-4 rounded-xl border border-slate-100 min-w-[140px] flex flex-col justify-center">
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">ผู้ทำรายการ</p>
                          <p className="text-base font-bold text-slate-800">{tx.staffName}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
            
            <div className="bg-slate-50 p-5 border-t border-slate-200 flex justify-end">
              <button 
                onClick={() => setHistorySerialView(null)}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-base font-bold transition-colors cursor-pointer shadow-sm"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-[70]" style={{backgroundColor:'rgba(0,0,0,0.55)', backdropFilter:'blur(4px)'}}>
          <div className="rounded-2xl shadow-2xl max-w-5xl w-full p-8 relative flex flex-col bg-white overflow-hidden" style={{maxHeight:'92vh'}}>
            
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 border-b border-slate-200 pb-4 mb-6 px-1">
              <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-sm border border-sky-200">
                  <Plus className="w-5 h-5" />
                </div>
                {editingEq ? 'แก้ไขข้อมูลอุปกรณ์ทางการแพทย์' : 'ลงทะเบียนอุปกรณ์ทางการแพทย์ใหม่'}
              </h3>
              
              <div className="flex items-center gap-3 self-end md:self-auto">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-sm font-bold cursor-pointer transition-all hover:shadow-sm flex items-center gap-2"
                >
                  <X className="w-4 h-4" /> ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-black shadow-lg shadow-sky-600/30 cursor-pointer transition-all hover:-translate-y-0.5 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {editingEq ? 'บันทึกการแก้ไข' : 'บันทึกขึ้นสต็อก'}
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-grow px-2 pb-4">
              <form onSubmit={handleSubmit} className="space-y-8">
                
                {/* SECTION: Main Equipment Meta */}
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                  <span className="text-sm font-black text-sky-700 block uppercase tracking-widest mb-2 border-b border-slate-200/60 pb-2">
                    ส่วนที่ 1: รายละเอียดอุปกรณ์หลัก
                  </span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-600 mb-1.5">ชื่ออุปกรณ์ภาษาไทย:</label>
                      <input
                        type="text"
                        required
                        placeholder="เช่น เตียงผู้ป่วยไฮดรอลิก 3 ไก"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full text-sm font-bold px-4 py-2.5 bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 rounded-xl text-slate-800 shadow-sm transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-600 mb-1.5">หมวดหมู่:</label>
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full text-sm font-bold px-4 py-2.5 bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 rounded-xl text-slate-800 shadow-sm transition-all"
                      >
                        <option value="เตียงปรับระดับ">เตียงปรับระดับ / เตียงปรับไฟ้า</option>
                        <option value="เครื่องผลิตออกซิเจน">เครื่องผลิตออกซิเจน</option>
                        <option value="รถเข็นนั่ง">รถเข็นนั่ง / Wheelchair</option>
                        <option value="ที่นอนลม">ที่นอนลมป้องกันแผลกดทับ</option>
                        <option value="เครื่องดูดเสมหะ">เครื่องดูดเสมหะ / เครื่องช่วยหายใจ</option>
                        <option value="Presure Gauge">Presure Gauge เกจ์ออกซิเจน</option>
                        <option value="ถังออกซิเจนขนาดใหญ่">ถังออกซิเจนขนาดใหญ่ (40L)</option>
                        <option value="ถังออกซิเจนขนาดเล็ก">ถังออกซิเจนขนาดเล็ก (พกพา)</option>
                        <option value="ชุดพ่นยา">ชุดพ่นยาละอองฝอย</option>
                        <option value="จักรยานออกกำลังกายมินิ">จักรยานออกกำลังกายมินิ (บำบัด)</option>
                        <option value="อื่น ๆ">หมวดหมู่อื่น ๆ</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="md:col-span-2 space-y-5">
                      <div>
                        <label className="block text-sm font-bold text-slate-600 mb-1.5">รายละเอียด / สเปคเครื่อง:</label>
                        <textarea
                          placeholder="กรอกสเปกเครื่อง คุณสมบัติหลัก หรือขนาด..."
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="w-full text-sm font-medium px-4 py-3 bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 rounded-xl h-24 resize-none shadow-sm transition-all"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-bold text-slate-600 mb-1.5">อัพโหลดรูปภาพอุปกรณ์:</label>
                        <label className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-300 border-dashed rounded-xl hover:bg-slate-50 hover:border-sky-300 cursor-pointer transition-colors w-full shadow-sm">
                          <ImageIcon className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-bold text-slate-600">เลือกไฟล์รูปภาพ (PNG, JPG)</span>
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
                                    setImageUrl(ev.target.result as string);
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }} 
                          />
                        </label>
                      </div>
                    </div>

                    {/* Right side Photo display panel */}
                    <div className="flex flex-col gap-1.5">
                      <label className="block text-sm font-bold text-slate-600">รูปภาพตัวอย่าง:</label>
                      <div className="flex-1 flex flex-col items-center justify-center border-2 border-slate-200 border-dashed rounded-xl bg-white p-3 relative h-40 md:h-auto overflow-hidden shadow-inner">
                        {imageUrl ? (
                          <>
                            <img 
                              src={imageUrl} 
                              alt="Preview" 
                              referrerPolicy="no-referrer"
                              className="max-h-36 max-w-full object-contain rounded-lg"
                              onError={(e) => {
                                (e.target as any).src = 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=150&q=80';
                              }}
                            />
                            <span className="absolute bottom-2 bg-slate-900/70 backdrop-blur-md text-[10px] font-bold text-white tracking-widest uppercase text-center px-2 py-1 rounded">
                              รูปที่จะบันทึก
                            </span>
                          </>
                        ) : (
                          <div className="text-xs text-slate-400 font-bold flex flex-col items-center gap-2 text-center">
                            <ImageIcon className="w-8 h-8 text-slate-300" />
                            <span>ยังไม่มีรูปภาพ<br/>(ระบบจะใช้ภาพอัตโนมัติ)</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-600 mb-1.5">จำนวนวงเงินค้ำประกัน (บาท):</label>
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="เช่น 1000 หรือ 3000"
                      value={depositAmount || ''}
                      onChange={(e) => setDepositAmount(Number(e.target.value))}
                      className="w-full text-sm font-bold px-4 py-2.5 bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 rounded-xl text-slate-800 shadow-sm transition-all"
                    />
                  </div>
                </div>

                {/* SECTION: Sub Unit items Grid-list */}
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200/60 pb-3">
                    <span className="text-sm font-black text-sky-700 uppercase tracking-widest flex items-center gap-2">
                      <Layers className="w-5 h-5 text-sky-600" /> ส่วนที่ 2: ทะเบียนอุปกรณ์ย่อย (Serial Numbers)
                    </span>
                    
                    <button
                      type="button"
                      onClick={handleAddItemRow}
                      className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-xs font-black text-white rounded-lg flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> เพิ่มรายการ
                    </button>
                  </div>

                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {itemsList.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="bg-white hover:border-sky-300 border border-slate-200 p-5 rounded-xl space-y-4 relative transition-all shadow-sm group"
                      >
                        {/* Trash action */}
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          disabled={itemsList.length <= 1}
                          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 rounded-lg border border-transparent transition-all cursor-pointer"
                          title="ลบยูนิตย่อยนี้"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-slate-100 to-slate-50 border border-slate-200 rounded-lg text-slate-500 hover:text-sky-600 hover:border-sky-300 hover:shadow-sm transition-all cursor-move group/drag">
                            <GripVertical className="w-4 h-4 text-slate-400 group-hover/drag:text-sky-500 transition-colors" />
                            <span className="text-xs font-black tracking-widest uppercase">ยูนิตย่อยที่ {idx + 1}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                          {/* 1. ID / รหัส */}
                          <div>
                            <label className="block text-xs text-slate-500 font-extrabold mb-1.5">รหัสเครื่อง:</label>
                            <input
                              type="text"
                              placeholder="เว้นให้ระบบสุ่ม"
                              value={item.itemId}
                              onChange={(e) => handleItemPropertyChange(idx, 'itemId', e.target.value)}
                              className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 font-mono text-slate-700 transition-all"
                            />
                          </div>

                          {/* 2. รหัสซีเรียล */}
                          <div>
                            <label className="block text-xs text-slate-500 font-extrabold mb-1.5">เลขครุภัณฑ์/ซีเรียล: *</label>
                            <input
                              type="text"
                              required
                              placeholder="เช่น BED-102"
                              value={item.serialNumber}
                              onChange={(e) => handleItemPropertyChange(idx, 'serialNumber', e.target.value)}
                              className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 font-mono text-slate-800 font-bold transition-all"
                            />
                          </div>

                          {/* 3. ยี่ห้อ */}
                          <div>
                            <label className="block text-xs text-slate-500 font-extrabold mb-1.5">ยี่ห้อ (Brand):</label>
                            <input
                              type="text"
                              placeholder="เช่น Yuwell"
                              value={item.brand}
                              onChange={(e) => handleItemPropertyChange(idx, 'brand', e.target.value)}
                              className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 text-slate-800 font-bold transition-all"
                            />
                          </div>

                          {/* 4. รุ่น */}
                          <div>
                            <label className="block text-xs text-slate-500 font-extrabold mb-1.5">รุ่น (Model):</label>
                            <input
                              type="text"
                              placeholder="เช่น YU300"
                              value={item.model}
                              onChange={(e) => handleItemPropertyChange(idx, 'model', e.target.value)}
                              className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 text-slate-800 font-bold transition-all"
                            />
                          </div>

                          {/* 5. ราคา */}
                          <div>
                            <label className="block text-xs text-slate-500 font-extrabold mb-1.5">ราคา (บาท):</label>
                            <input
                              type="number"
                              min={0}
                              placeholder="0"
                              value={item.price || ''}
                              onChange={(e) => handleItemPropertyChange(idx, 'price', e.target.value === '' ? '' : Number(e.target.value))}
                              className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 font-mono text-slate-800 font-bold text-right transition-all"
                            />
                          </div>

                          {/* 6. สถานะ */}
                          <div>
                            <label className="block text-xs text-slate-500 font-extrabold mb-1.5">สถานะตั้งต้น:</label>
                            <select
                              value={item.itemStatus}
                              onChange={(e) => handleItemPropertyChange(idx, 'itemStatus', e.target.value)}
                              className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 font-bold text-slate-800 transition-all"
                            >
                              <option value="available">🟢 พร้อมใช้</option>
                              <option value="borrowed">🟡 อยู่ระหว่างยืม</option>
                              <option value="repair">🔵 ซ่อมบำรุง</option>
                              <option value="damaged">🔴 ชำรุด</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <input
                            type="text"
                            placeholder="📝 บันทึกย่อ / ตำหนิ / หมายเหตุสำหรับเครื่องนี้ (ถ้ามี)"
                            value={item.notes || ''}
                            onChange={(e) => handleItemPropertyChange(idx, 'notes', e.target.value)}
                            className="w-full text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 placeholder:italic text-slate-700 transition-all"
                          />
                        </div>

                      </div>
                    ))}
                  </div>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
