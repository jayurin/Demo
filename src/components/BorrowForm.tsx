/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Calendar, 
  User as UserIcon, 
  FileText, 
  ShoppingCart, 
  AlertCircle,
  Clock,
  CheckCircle2,
  MapPin,
  Search,
  BookOpen
} from 'lucide-react';
import { Equipment, BorrowTransaction, User } from '../types';

interface BorrowFormProps {
  equipment: Equipment[];
  transactions?: BorrowTransaction[];
  onBorrowSubmit: (payload: any) => Promise<BorrowTransaction | null>;
  onNavigateToTab: (tab: string) => void;
  staffName: string;
  currentUser: User;
  orgLatitude?: number;
  orgLongitude?: number;
  initialData?: BorrowTransaction | null;
}

export default function BorrowForm({ 
  equipment, 
  transactions = [],
  onBorrowSubmit, 
  onNavigateToTab,
  staffName,
  currentUser,
  orgLatitude,
  orgLongitude,
  initialData
}: BorrowFormProps) {

  // Borrower / Relative State Variables
  const [borrowerTitle, setBorrowerTitle] = useState('นาย');
  const [borrowerName, setBorrowerName] = useState('');
  const [borrowerLastName, setBorrowerLastName] = useState('');
  const [borrowerCitizenId, setBorrowerCitizenId] = useState('');
  const [borrowerPhone, setBorrowerPhone] = useState('');
  const [borrowerAddress, setBorrowerAddress] = useState('');

  // New States: Receiver Info (วันที่รับ ชื่อ สกุล เบอร์โทรผู้รับ)
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [receiverDate, setReceiverDate] = useState(() => {
    return new Date().toISOString().split('T')[0]; // Default to today
  });

  // Lending Staff
  const [lendingStaffName, setLendingStaffName] = useState(staffName || 'จุฑามาศ รักดี');

  useEffect(() => {
    if (staffName) {
      setLendingStaffName(staffName);
    }
  }, [staffName]);

  // Checklist for training
  const [adviceEquipStatus, setAdviceEquipStatus] = useState(false);
  const [adviceUsage, setAdviceUsage] = useState(false);
  const [adviceTroubleshoot, setAdviceTroubleshoot] = useState(false);
  const [adviceReturn, setAdviceReturn] = useState(false);

  // Success Modal state
  const [successModalData, setSuccessModalData] = useState<{ isOpen: boolean; txId: string; deposit: number } | null>(null);

  // Map Picker Modal state
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [mapSearchText, setMapSearchText] = useState('');

  // Custom Alert / Confirm Modal State
  const [alertData, setAlertData] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'error' | 'success' | 'info' | 'confirm';
    onConfirm?: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  const showAlert = (title: string, message: string, type: 'error' | 'success' | 'info' | 'confirm' = 'error', onConfirm?: () => void) => {
    setAlertData({ isOpen: true, title, message, type, onConfirm });
  };

  const [isSendingDocument, setIsSendingDocument] = useState(false);

  const mapRef = React.useRef<any>(null);
  const markerRef = React.useRef<any>(null);

  // Patient State Variables
  const [patientTitle, setPatientTitle] = useState('นาย');
  const [patientName, setPatientName] = useState('');
  const [patientLastName, setPatientLastName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientCitizenId, setPatientCitizenId] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAddress, setPatientAddress] = useState('');
  const [patientHealthScheme, setPatientHealthScheme] = useState('สิทธิบัตรทอง (UC)');
  const [patientProblemStance, setPatientProblemStance] = useState('');
  const [patientRequesterType, setPatientRequesterType] = useState('ผู้ป่วย');
  const [patientLatitude, setPatientLatitude] = useState('');
  const [patientLongitude, setPatientLongitude] = useState('');
  const [patientRelation, setPatientRelation] = useState('ตนเอง');

  const [geoLoading, setGeoLoading] = useState(false);

  // Auto-fill for borrower role
  useEffect(() => {
    if (currentUser && currentUser.role === 'borrower') {
      const parts = currentUser.name.split(' ');
      let title = 'นาย';
      let firstName = parts[0] || '';
      const lastName = parts.slice(1).join(' ');

      if (firstName.startsWith('นาย')) { title = 'นาย'; firstName = firstName.substring(3); }
      else if (firstName.startsWith('นางสาว')) { title = 'นางสาว'; firstName = firstName.substring(6); }
      else if (firstName.startsWith('นาง')) { title = 'นาง'; firstName = firstName.substring(3); }
      else if (firstName.startsWith('น.ส.')) { title = 'นางสาว'; firstName = firstName.substring(4); }
      else if (firstName.startsWith('เด็กชาย')) { title = 'เด็กชาย'; firstName = firstName.substring(7); }
      else if (firstName.startsWith('เด็กหญิง')) { title = 'เด็กหญิง'; firstName = firstName.substring(8); }
      else if (firstName.startsWith('พระ')) { title = 'พระภิกษุ'; firstName = firstName.substring(3); }

      setBorrowerTitle(title);
      setBorrowerName(firstName);
      setBorrowerLastName(lastName);
      setBorrowerPhone(currentUser.phone || '');
      setBorrowerCitizenId(currentUser.citizenId || '');
      setBorrowerAddress(currentUser.address || '');

      // Since relation is Self, auto populate patient too
      setPatientTitle(title);
      setPatientName(firstName);
      setPatientLastName(lastName);
      setPatientPhone(currentUser.phone || '');
      setPatientCitizenId(currentUser.citizenId || '');
      setPatientAddress(currentUser.address || '');
    }
  }, [currentUser]);

  // Handle editing mode mapping
  useEffect(() => {
    if (initialData) {
      setImportedTxId(initialData.id);
      setBorrowerTitle(initialData.borrowerTitle || 'นาย');
      setBorrowerName(initialData.borrowerName || '');
      setBorrowerLastName(initialData.borrowerLastName || '');
      setBorrowerCitizenId(initialData.borrowerCitizenId || '');
      setBorrowerPhone(initialData.borrowerPhone || '');
      setBorrowerAddress(initialData.borrowerAddress || '');

      setPatientTitle(initialData.patientTitle || 'นาย');
      setPatientName(initialData.patientName || '');
      setPatientLastName(initialData.patientLastName || '');
      setPatientAge(initialData.patientAge ? String(initialData.patientAge) : '');
      setPatientCitizenId(initialData.patientCitizenId || '');
      setPatientPhone(initialData.patientPhone || '');
      setPatientAddress(initialData.patientAddress || '');
      setPatientHealthScheme(initialData.patientHealthScheme || 'สิทธิบัตรทอง (UC)');
      setPatientProblemStance(initialData.patientProblemStance || '');
      setPatientRequesterType(initialData.patientRequesterType || 'ผู้ป่วย');
      setPatientLatitude(initialData.patientLatitude || '');
      setPatientLongitude(initialData.patientLongitude || '');
      setPatientRelation(initialData.patientRelation || 'ตนเอง');

      setReceiverName(initialData.receiverName || '');
      setReceiverPhone(initialData.receiverPhone || '');
      if (initialData.receiverDate) setReceiverDate(initialData.receiverDate);
      if (initialData.dueDate) setDueDate(initialData.dueDate);

      setAdviceEquipStatus(!!initialData.adviceEquipStatus);
      setAdviceUsage(!!initialData.adviceUsage);
      setAdviceTroubleshoot(!!initialData.adviceTroubleshoot);
      setAdviceReturn(!!initialData.adviceReturn);

      if (initialData.items) {
        setCart(initialData.items.map(item => ({
          equipmentId: item.equipmentId,
          itemId: item.itemId,
          name: item.name,
          serialNumber: item.serialNumber,
          deposit: Number(item.deposit)
        })));
      }
    } else {
      // Clear form when initialData becomes null
      setImportedTxId(null);
      setCart([]);
      setBorrowerName('');
      setBorrowerLastName('');
      setBorrowerCitizenId('');
      setBorrowerPhone('');
      setBorrowerAddress('');
      setPatientName('');
      setPatientLastName('');
      setPatientAge('');
      setPatientCitizenId('');
      setPatientPhone('');
      setPatientAddress('');
      setPatientProblemStance('');
      setReceiverName('');
      setReceiverPhone('');
      setAdviceEquipStatus(false);
      setAdviceUsage(false);
      setAdviceTroubleshoot(false);
      setAdviceReturn(false);
    }
  }, [initialData]);

  // Copy helpers
  const handleCopyPatientToBorrower = () => {
    setBorrowerTitle(patientTitle);
    setBorrowerName(patientName);
    setBorrowerLastName(patientLastName);
    setBorrowerCitizenId(patientCitizenId);
    setBorrowerPhone(patientPhone);
    setBorrowerAddress(patientAddress);
  };

  const handleCopyBorrowerToPatient = () => {
    setPatientTitle(borrowerTitle);
    setPatientName(borrowerName);
    setPatientLastName(borrowerLastName);
    setPatientCitizenId(borrowerCitizenId);
    setPatientPhone(borrowerPhone);
    setPatientAddress(borrowerAddress);
  };

  const handleCopyBorrowerToReceiver = () => {
    setReceiverName(`${borrowerTitle === 'อื่น ๆ' ? '' : borrowerTitle}${borrowerName} ${borrowerLastName || ''}`.trim());
    setReceiverPhone(borrowerPhone);
  };

  // Handler to pull GPS Location
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      showAlert('ข้อผิดพลาด', 'ขออภัย เบราว์เซอร์ของคุณไม่รองรับการระบุพิกัด GPS', 'error');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPatientLatitude(pos.coords.latitude.toFixed(6));
        setPatientLongitude(pos.coords.longitude.toFixed(6));
        setGeoLoading(false);
      },
      (err) => {
        console.error(err);
        showAlert('ข้อผิดพลาด', `ไม่สามารถดึงตำแหน่งพิกัดได้: ${err.message}`, 'error');
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Multi-item cart list
  const [cart, setCart] = useState<{ equipmentId: string; itemId: string; name: string; serialNumber: string; deposit: number }[]>([]);
  const [importedTxId, setImportedTxId] = useState<string | null>(null);
  const [equipmentSearchText, setEquipmentSearchText] = useState('');
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);

  
  // Return target date settings (default to 6 months later as standard medical return window for palliative care)
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3); // Default 3 months
    return d.toISOString().split('T')[0];
  });

  const handleSetQuickPeriod = (months: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    setDueDate(d.toISOString().split('T')[0]);
  };

  // Add selected item to the cart
  const handleAddToCart = (eqId: string) => {
    if (!eqId) return;
    const parent = equipment.find(e => e.id === eqId);
    if (!parent) return;

    // Pick first available sub item in inventory
    const nextAvailable = parent.items.find(i => i.itemStatus === 'available' && !cart.some(c => c.itemId === i.itemId));
    if (!nextAvailable) {
      showAlert('ของหมดสต๊อก', 'ขออภัย อุปกรณ์ยี่ห้อนี้รุ่นนี้ถูกจองหรือไม่มีเครื่องว่างคงคลังให้เบิกแล้ว', 'error');
      return;
    }

    setCart([...cart, {
      equipmentId: parent.id,
      itemId: nextAvailable.itemId,
      name: parent.name,
      deposit: parent.depositAmount,
      serialNumber: nextAvailable.serialNumber
    }]);
  };

  const handleRemoveFromCart = (idx: number) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  const handleRemoveOneFromCart = (eqId: string) => {
    const idx = cart.findIndex(c => c.equipmentId === eqId);
    if (idx !== -1) {
      setCart(prev => prev.filter((_, i) => i !== idx));
    }
  };

  const totalCalculatedDeposit = cart.reduce((sum, item) => sum + item.deposit, 0);

  // Map Leaflet interaction
  useEffect(() => {
    if (!isMapModalOpen) return;

    let mapInstance: any = null;
    let markerInstance: any = null;

    const initMap = async () => {
      // Load Leaflet dynamically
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
      if (!L) return;

      const container = document.getElementById('map-picker-canvas');
      if (!container) return;
      if ((container as any)._leaflet_id) {
        (container as any)._leaflet_id = null;
      }

      const initialLat = parseFloat(patientLatitude) || orgLatitude || 17.272183;
      const initialLng = parseFloat(patientLongitude) || orgLongitude || 101.127814;

      mapInstance = L.map('map-picker-canvas').setView([initialLat, initialLng], 14);
      mapRef.current = mapInstance;

      // Google satellite hybrid imagery (Satellite view with street names & labels)
      L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
        attribution: '&copy; Google Maps'
      }).addTo(mapInstance);

      // Creative animated pulsate marker to avoid broken asset URL images in local bundles
      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-8 h-8 bg-sky-500/30 rounded-full animate-ping"></div>
            <div class="relative w-5 h-5 bg-sky-600 border-2 border-white rounded-full flex items-center justify-center shadow-xs">
              <div class="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      markerInstance = L.marker([initialLat, initialLng], { draggable: true, icon: customIcon }).addTo(mapInstance);
      markerRef.current = markerInstance;

      mapInstance.on('click', (e: any) => {
        const { lat, lng } = e.latlng;
        markerInstance.setLatLng([lat, lng]);
        setPatientLatitude(lat.toFixed(6));
        setPatientLongitude(lng.toFixed(6));
      });

      markerInstance.on('dragend', () => {
        const { lat, lng } = markerInstance.getLatLng();
        setPatientLatitude(lat.toFixed(6));
        setPatientLongitude(lng.toFixed(6));
      });
    };

    const timer = setTimeout(() => {
      initMap();
    }, 150);

    return () => {
      clearTimeout(timer);
      if (mapInstance) {
        mapInstance.remove();
      }
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [isMapModalOpen]);

  const handleMapSearch = async () => {
    if (!mapSearchText) return;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(mapSearchText + " เลย")}&format=json&limit=1`);
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setPatientLatitude(lat.toFixed(6));
        setPatientLongitude(lon.toFixed(6));

        if (mapRef.current && markerRef.current) {
          const L = (window as any).L;
          const pos = new L.LatLng(lat, lon);
          mapRef.current.setView(pos, 15);
          markerRef.current.setLatLng(pos);
        }
      } else {
        showAlert('ไม่พบข้อมูล', 'ไม่พบสถานที่ดังกล่าวในพื้นที่เลย กรุณากวาดคีย์เวิร์ดให้กว้างขึ้น เช่น "ด่านซ้าย" หรือ "ภูเรือ"', 'info');
      }
    } catch {
      showAlert('ข้อผิดพลาด', 'ระบบดาวน์โหลดพิกัดออนไลน์ขัดข้องชั่วคราว ลองป้อนพิกัดแมนนวลหรือเลื่อนแผนที่ช่วยเหลือ', 'error');
    }
  };

  // Fill all details from an existing pending reservation
  const handleImportReservation = (tx: BorrowTransaction) => {
    setImportedTxId(tx.id);
    setBorrowerTitle(tx.borrowerTitle || 'นาย');
    setBorrowerName(tx.borrowerName);
    setBorrowerLastName(tx.borrowerLastName || '');
    setBorrowerCitizenId(tx.borrowerCitizenId || '');
    setBorrowerPhone(tx.borrowerPhone);
    setBorrowerAddress(tx.borrowerAddress || '');

    setPatientTitle(tx.patientTitle || 'นาย');
    setPatientName(tx.patientName);
    setPatientLastName(tx.patientLastName || '');
    setPatientAge(tx.patientAge ? String(tx.patientAge) : '');
    setPatientCitizenId(tx.patientCitizenId || '');
    setPatientPhone(tx.patientPhone || '');
    setPatientAddress(tx.patientAddress || '');
    setPatientHealthScheme(tx.patientHealthScheme || 'สิทธิบัตรทอง (UC)');
    setPatientProblemStance(tx.patientProblemStance || '');
    setPatientRequesterType(tx.patientRequesterType || 'ผู้ป่วย');
    setPatientLatitude(tx.patientLatitude || '');
    setPatientLongitude(tx.patientLongitude || '');
    setPatientRelation(tx.patientRelation || 'ตนเอง');

    // Import items into cart list
    if (tx.items && tx.items.length > 0) {
      const newCart = tx.items.map(item => ({
        equipmentId: item.equipmentId,
        itemId: item.itemId,
        name: item.name,
        deposit: item.deposit,
        serialNumber: item.serialNumber
      }));
      setCart(newCart);
    }

    if (tx.dueDate) {
      setDueDate(tx.dueDate);
    }

    // Set other receiver defaults
    setReceiverName(`${tx.borrowerTitle || 'นาย'}${tx.borrowerName} ${tx.borrowerLastName || ''}`.trim());
    setReceiverPhone(tx.borrowerPhone);

    showAlert('สำเร็จ', `นำเข้าข้อมูลการจองหลักของคิว: "${tx.borrowerName}" เรียบร้อยแล้ว! อนุมัติดึงระบบประวัติและรายการอุปกรณ์ด่วนทันที`, 'success');
  };

  const executeSubmit = async () => {
    if (cart.length === 0) {
      showAlert('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกอุปกรณ์ทางการแพทย์ที่จะทำเรื่องขอยืมอย่างน้อย 1 รายการ', 'error');
      return;
    }

    const isPr = currentUser.role === 'pr';

    const payload = {
      borrowerTitle,
      borrowerName,
      borrowerLastName,
      borrowerPhone,
      borrowerCitizenId,
      borrowerAddress,
      
      patientTitle,
      patientName,
      patientLastName,
      patientAge,
      patientCitizenId,
      patientPhone,
      patientAddress,
      patientHealthScheme,
      patientProblemStance,
      patientRequesterType,
      patientLatitude,
      patientLongitude,
      patientRelation,

      receiverName: isPr ? `${borrowerTitle !== 'อื่น ๆ' ? borrowerTitle : ''}${borrowerName} ${borrowerLastName}`.trim() : receiverName,
      receiverPhone: isPr ? borrowerPhone : receiverPhone,
      receiverDate: isPr ? new Date().toISOString().split('T')[0] : receiverDate,
      lendingStaffName,
      adviceEquipStatus: isPr ? true : adviceEquipStatus,
      adviceUsage: isPr ? true : adviceUsage,
      adviceTroubleshoot: isPr ? true : adviceTroubleshoot,
      adviceReturn: isPr ? true : adviceReturn,

      items: cart,
      dueDate,
      staffId: currentUser.id || 'u-2',
      staffName: lendingStaffName || staffName,
      clearTransactionId: importedTxId
    };

    const newTx = await onBorrowSubmit(payload);
    if (newTx) {
      // Success. Reset states
      setImportedTxId(null);
      setBorrowerName('');
      setBorrowerLastName('');
      setBorrowerPhone('');
      setBorrowerCitizenId('');
      setBorrowerAddress('');
      setPatientName('');
      setPatientLastName('');
      setPatientAge('');
      setPatientCitizenId('');
      setPatientPhone('');
      setPatientAddress('');
      setPatientProblemStance('');
      setPatientLatitude('');
      setPatientLongitude('');
      
      setReceiverName('');
      setReceiverPhone('');
      setAdviceEquipStatus(false);
      setAdviceUsage(false);
      setAdviceTroubleshoot(false);
      setAdviceReturn(false);
      
      setCart([]);
      
      setSuccessModalData({
        isOpen: true,
        txId: newTx.id,
        deposit: totalCalculatedDeposit
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showAlert('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกอุปกรณ์ลงตะกร้าอย่างน้อย 1 ชิ้น', 'error');
      return;
    }
    showAlert('ยืนยันการบันทึกสัญญา', 'ตรวจสอบข้อมูลทั้งหมดครบถ้วนแล้ว ต้องการบันทึกและสร้างสัญญาการยืมอุปกรณ์ใช่หรือไม่?', 'confirm', () => {
      executeSubmit();
    });
  };

  const [currentStep, setCurrentStep] = useState(1);


  return (
    <div className="p-4 md:p-6 w-full mx-auto min-h-[calc(100vh-6rem)] relative pb-24" style={{backgroundColor: 'transparent'}}>
      {/* Stepper Header */}
      <div className="mb-8 pb-4 mt-2">
        
        {/* Progress Bar */}
        <div className="flex items-center justify-between relative w-full mx-auto mb-10 mt-6 px-4 sm:px-8 md:px-16">
          <div className="absolute left-4 right-4 sm:left-8 sm:right-8 md:left-16 md:right-16 top-1/2 -translate-y-1/2 h-1.5 bg-slate-200 shadow-sm z-0 rounded-full"></div>
          <div 
            className="absolute left-4 sm:left-8 md:left-16 top-1/2 -translate-y-1/2 h-1.5 bg-[#0284C7] shadow-sm z-0 rounded-full transition-all duration-500 ease-out"
            style={{width: `calc(${((currentStep - 1) / 3) * 100}% - 1rem)`}}
          ></div>
          
          {[
            { step: 1, label: 'ข้อมูลผู้ป่วย' },
            { step: 2, label: 'ข้อมูลผู้ยืม' },
            { step: 3, label: 'เลือกอุปกรณ์' },
            { step: 4, label: 'สรุป/บันทึก' }
          ].map(s => (
            <div key={s.step} className="flex flex-col items-center justify-center relative z-10 cursor-pointer group" onClick={() => {if(currentStep > s.step) setCurrentStep(s.step)}}>
              {/* Ripple Ping Effect */}
              {currentStep === s.step && (
                <div className="absolute top-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#0284C7] animate-ping opacity-40"></div>
              )}
              
              <div className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center font-black text-xl sm:text-2xl transition-all duration-300 shadow-md ${currentStep === s.step ? 'scale-110 ring-4 ring-[#0284C7]/20' : 'group-hover:scale-105'} ${currentStep >= s.step ? 'bg-[#0284C7] text-white' : 'bg-[#EEF2F6] text-[#94A3B8]'}`}>
                {currentStep > s.step ? <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8" /> : s.step}
              </div>
              
              <span className={`text-[13px] sm:text-sm font-bold absolute top-16 sm:top-20 w-32 text-center leading-tight transition-all duration-300 ${currentStep === s.step ? 'text-[#1C1C1E] scale-105' : currentStep > s.step ? 'text-[#1C1C1E]' : 'text-slate-400'}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Main Form Area */}
        <div className="flex-1 space-y-6">
          
          {/* STEP 1: PATIENT */}
          {currentStep === 1 && (
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <div className="w-10 h-10 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center">
                  <UserIcon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1C1E]">ข้อมูลผู้ป่วย</h3>
                <button type="button" onClick={handleCopyBorrowerToPatient} className="ml-auto px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg text-xs font-bold border">
                  คัดลอกจากผู้ยืม
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-3 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">คำนำหน้า</label>
                  <select value={patientTitle} onChange={e => setPatientTitle(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm bg-gray-50 border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3">
                    <option value="นาย">นาย</option>
                    <option value="นาง">นาง</option>
                    <option value="นางสาว">นางสาว</option>
                    <option value="เด็กชาย">เด็กชาย</option>
                    <option value="เด็กหญิง">เด็กหญิง</option>
                    <option value="พระภิกษุ">พระภิกษุ</option>
                    <option value="อื่น ๆ">อื่น ๆ</option>
                  </select>
                </div>
                <div className="md:col-span-5 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">ชื่อจริงผู้ป่วย</label>
                  <input type="text" value={patientName} onChange={e => setPatientName(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3" />
                </div>
                <div className="md:col-span-4 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">นามสกุลผู้ป่วย</label>
                  <input type="text" value={patientLastName} onChange={e => setPatientLastName(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3" />
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">อายุ (ปี)</label>
                  <input type="text" value={patientAge} onChange={e => setPatientAge(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3" />
                </div>
                <div className="md:col-span-5 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">เลขบัตรประจำตัวประชาชน</label>
                  <input type="text" value={patientCitizenId} onChange={e => setPatientCitizenId(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3" />
                </div>
                <div className="md:col-span-4 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">เบอร์โทรศัพท์ผู้ป่วย</label>
                  <input type="text" value={patientPhone} onChange={e => setPatientPhone(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3" />
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">ประเภทผู้ขอรับอุปกรณ์</label>
                  <select value={patientRequesterType} onChange={e => setPatientRequesterType(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm bg-gray-50 border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3">
                    <option value="ผู้ป่วย">ผู้ป่วยทั่วไป</option>
                    <option value="ผู้สูงอายุ">ผู้สูงอายุ</option>
                    <option value="ผู้พิการ">ผู้พิการ</option>
                    <option value="ผู้มีภาวะพึ่งพิง">ผู้มีภาวะพึ่งพิง</option>
                    <option value="อื่น ๆ">อื่น ๆ</option>
                  </select>
                </div>
                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">สิทธิประกันสุขภาพ</label>
                  <select value={patientHealthScheme} onChange={e => setPatientHealthScheme(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm bg-gray-50 border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3">
                    <option value="สิทธิบัตรทอง (UC)">สิทธิบัตรทอง (UC)</option>
                    <option value="สิทธิข้าราชการ/รัฐวิสาหกิจ">สิทธิข้าราชการ/รัฐวิสาหกิจ</option>
                    <option value="สิทธิประกันสังคม">สิทธิประกันสังคม</option>
                    <option value="สิทธิชำระเงินเอง">สิทธิชำระเงินเอง</option>
                    <option value="อื่น ๆ">อื่น ๆ</option>
                  </select>
                </div>

                <div className="col-span-12 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">สภาพปัญหา / วัตถุประสงค์การใช้งาน</label>
                  <textarea rows={2} value={patientProblemStance} onChange={e => setPatientProblemStance(e.target.value)} placeholder="เช่น ผู้ป่วยติดเตียงต้องการถังออกซิเจน" className="w-full border-gray-300 rounded-lg text-sm border bg-gray-50 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3"></textarea>
                </div>

                <div className="col-span-12 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">ที่อยู่ที่ใช้พักอาศัยปัจจุบัน</label>
                  <input type="text" value={patientAddress} onChange={e => setPatientAddress(e.target.value)} placeholder="บ้านเลขที่ หมู่ ตำบล อำเภอ จังหวัด" className="w-full border-gray-300 rounded-lg text-sm border focus:border-sky-500 focus:ring-1 focus:ring-sky-500 py-2.5 px-3" />
                </div>

                {/* GPS Panel inside Patient Step */}
                <div className="col-span-12 mt-2 p-4 rounded-xl border border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
                      <MapPin className="w-4 h-4" /> พิกัดแผนที่ติดต่อเยี่ยมบ้าน
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={handleGetLocation} className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500 text-white rounded-lg text-xs font-bold shadow-sm hover:bg-sky-600">
                        ดึงพิกัด GPS ปัจจุบัน
                      </button>
                      <button type="button" onClick={() => setIsMapModalOpen(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500 text-white rounded-lg text-xs font-bold shadow-sm hover:bg-sky-600">
                        เลือกบนแผนที่ Google
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-500">Latitude</label>
                      <input type="text" value={patientLatitude} onChange={e => setPatientLatitude(e.target.value)} className="w-full border border-gray-300 rounded-lg text-sm px-3 py-2 bg-white" placeholder="ละติจูด" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-500">Longitude</label>
                      <input type="text" value={patientLongitude} onChange={e => setPatientLongitude(e.target.value)} className="w-full border border-gray-300 rounded-lg text-sm px-3 py-2 bg-white" placeholder="ลองจิจูด" />
                    </div>
                  </div>
                </div>

              </div>

              <div className="mt-8 flex justify-end">
                <button type="button" onClick={() => {
                  if(!patientName) { showAlert('กรุณากรอกข้อมูล', 'กรุณาระบุชื่อผู้ป่วย', 'error'); return; }
                  setCurrentStep(2);
                }} className="px-6 py-2.5 bg-[#0284C7] hover:bg-sky-600 text-white font-bold rounded-xl shadow-md transition-transform hover:scale-105">
                  ถัดไป: ข้อมูลผู้ยืม
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: BORROWER */}
          {currentStep === 2 && (
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                  <UserIcon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1C1E]">ข้อมูลผู้ทำสัญญา (ผู้ยืม/ญาติ)</h3>
                <button type="button" onClick={handleCopyPatientToBorrower} className="ml-auto px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg text-xs font-bold border">
                  คัดลอกจากผู้ป่วย
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-12 space-y-1.5 mb-2">
                  <label className="text-xs font-semibold text-gray-500">ความสัมพันธ์กับผู้ป่วย</label>
                  <select value={patientRelation} onChange={e => setPatientRelation(e.target.value)} className="w-full md:w-1/2 border-gray-300 rounded-lg text-sm bg-indigo-50 border-indigo-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 py-2.5 px-3 font-bold text-indigo-900">
                    <option value="ตนเอง">ตนเอง (ผู้ป่วยเป็นผู้ยืมเอง)</option>
                    <option value="บิดา">บิดา</option>
                    <option value="มารดา">มารดา</option>
                    <option value="สามี">สามี</option>
                    <option value="ภรรยา">ภรรยา</option>
                    <option value="บุตร">บุตร</option>
                    <option value="ญาติ">ญาติ</option>
                    <option value="เจ้าหน้าที่">เจ้าหน้าที่ / อสม.</option>
                    <option value="อื่นๆ">อื่นๆ</option>
                  </select>
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">คำนำหน้า</label>
                  <select value={borrowerTitle} onChange={e => setBorrowerTitle(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm bg-gray-50 border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 py-2.5 px-3">
                    <option value="นาย">นาย</option>
                    <option value="นาง">นาง</option>
                    <option value="นางสาว">นางสาว</option>
                    <option value="อื่น ๆ">อื่น ๆ</option>
                  </select>
                </div>
                <div className="md:col-span-5 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">ชื่อจริงผู้ยืม</label>
                  <input type="text" value={borrowerName} onChange={e => setBorrowerName(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 py-2.5 px-3" />
                </div>
                <div className="md:col-span-4 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">นามสกุลผู้ยืม</label>
                  <input type="text" value={borrowerLastName} onChange={e => setBorrowerLastName(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 py-2.5 px-3" />
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">เลขบัตรประจำตัวประชาชน</label>
                  <input type="text" value={borrowerCitizenId} onChange={e => setBorrowerCitizenId(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 py-2.5 px-3" />
                </div>
                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">เบอร์โทรศัพท์ติดต่อ</label>
                  <input type="text" value={borrowerPhone} onChange={e => setBorrowerPhone(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 py-2.5 px-3" />
                </div>

                <div className="col-span-12 space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500">ที่อยู่ตามทะเบียนบ้าน</label>
                  <input type="text" value={borrowerAddress} onChange={e => setBorrowerAddress(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 py-2.5 px-3" />
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row justify-between gap-3">
                <button type="button" onClick={() => setCurrentStep(1)} className="px-6 py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold rounded-xl shadow-sm">
                  ย้อนกลับ
                </button>
                <button type="button" onClick={() => {
                  if(!borrowerName || !borrowerPhone) { showAlert('กรุณากรอกข้อมูล', 'กรุณาระบุชื่อและเบอร์โทรศัพท์ผู้ยืม', 'error'); return; }
                  setCurrentStep(3);
                }} className="px-6 py-2.5 bg-[#0284C7] hover:bg-sky-600 text-white font-bold rounded-xl shadow-md transition-transform hover:scale-105">
                  ถัดไป: เลือกอุปกรณ์
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: EQUIPMENT SELECTION (CARD UI) */}
          {currentStep === 3 && (
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 pb-4 border-b border-gray-100 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#FAF7F2] text-[#D8A86C] border border-[#E8DCC8] rounded-xl flex items-center justify-center flex-shrink-0">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[#4A3D2F] whitespace-nowrap">เลือกอุปกรณ์ (หยิบใส่ตะกร้า)</h3>
                </div>
                
                {/* Search Filter and Toggles */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
                  <label className="flex items-center gap-2 text-sm text-[#6D5A46] cursor-pointer bg-sky-50/50 px-3 py-2 rounded-xl border border-sky-100/50 hover:bg-sky-50 transition-colors whitespace-nowrap flex-shrink-0">
                    <input 
                      type="checkbox" 
                      checked={showOnlyAvailable}
                      onChange={(e) => setShowOnlyAvailable(e.target.checked)}
                      className="rounded border-gray-300 text-sky-500 focus:ring-sky-500 w-4 h-4"
                    />
                    แสดงเฉพาะสินค้าที่มีของ
                  </label>
                  <div className="relative w-full sm:flex-1 lg:w-64 min-w-[200px]">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={equipmentSearchText}
                      onChange={(e) => setEquipmentSearchText(e.target.value)}
                      placeholder="ค้นหาชื่ออุปกรณ์..."
                      className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-sky-500 focus:border-sky-500 bg-gray-50"
                    />
                  </div>
                </div>
              </div>

              {/* Equipment Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {equipment.filter(e => {
                  if (e.status !== 'active') return false;
                  if (showOnlyAvailable) {
                    const availCount = e.items.filter(i => i.itemStatus === 'available').length;
                    if (availCount === 0) return false;
                  }
                  if (equipmentSearchText && !e.name.toLowerCase().includes(equipmentSearchText.toLowerCase())) return false;
                  return true;
                }).map(eq => {
                  const inCartCount = cart.filter(c => c.equipmentId === eq.id).length;
                  const availableCount = eq.items.filter(i => i.itemStatus === 'available').length;
                  const realAvailableCount = availableCount - inCartCount;
                  const isOutOfStock = realAvailableCount <= 0;
                  return (
                    <div key={eq.id} className={`border border-[#E8DCC8] bg-white rounded-2xl flex items-center transition-all duration-300 overflow-hidden group p-3 gap-4 ${isOutOfStock && inCartCount === 0 ? 'opacity-70' : 'hover:border-[#D8A86C] hover:shadow-md'}`}>
                      {/* Image (Left) */}
                      <div className={`relative w-20 h-20 md:w-24 md:h-24 shrink-0 bg-[#F4EBE1] rounded-xl overflow-hidden ${isOutOfStock ? 'grayscale' : ''}`}>
                        {eq.imageUrl ? (
                          <img
                            src={eq.imageUrl}
                            alt={eq.name}
                            className="w-full h-full object-cover mix-blend-multiply opacity-80 group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Plus className="w-6 h-6 text-[#D8A86C]" />
                          </div>
                        )}
                        {isOutOfStock && (
                          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center z-10">
                            <span className="bg-red-500 text-white font-bold px-2 py-0.5 rounded-full shadow-sm text-[10px] transform -rotate-12">หมด</span>
                          </div>
                        )}
                      </div>

                      {/* Content (Middle) */}
                      <div className="flex-1 min-w-0 py-1">
                        <h4 className="text-sm md:text-[15px] font-bold text-[#4A3D2F] line-clamp-1 leading-snug">{eq.name}</h4>
                        <p className="text-[11px] text-[#8B7C69] line-clamp-1 mt-0.5 mb-2 leading-relaxed">{eq.type}</p>
                        
                        <div className="flex items-center gap-3">
                          <strong className="text-[#4A3D2F] font-black text-sm flex items-center gap-1">
                            <span className="text-[#D8A86C]">฿</span>{eq.depositAmount.toLocaleString()}
                          </strong>
                          <span className={`text-[11px] font-bold ${realAvailableCount > 0 ? 'text-[#8B7C69]' : 'text-rose-600'}`}>
                            คงเหลือ {realAvailableCount} <span className="font-medium">เครื่อง</span>
                          </span>
                        </div>
                      </div>

                      {/* Button (Right) */}
                      <div className="shrink-0 flex items-center pr-1 md:pr-2">
                        {inCartCount === 0 ? (
                          <button 
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => handleAddToCart(eq.id)}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-all duration-200 ${
                              isOutOfStock 
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-[#6D9B7B] hover:bg-[#5C8468] text-white shadow-sm hover:scale-105 active:scale-95'
                            }`}
                          >
                            <Plus className="w-6 h-6" />
                          </button>
                        ) : (
                          <div className="flex items-center bg-sky-50 rounded-xl p-1 border border-sky-200 shadow-sm transition-all animate-in zoom-in-95 duration-200">
                            <button 
                              type="button"
                              onClick={() => handleRemoveOneFromCart(eq.id)}
                              className="w-8 h-8 rounded-lg bg-white text-sky-600 flex items-center justify-center font-bold text-lg shadow-sm hover:bg-sky-100 transition-colors border border-sky-100 active:scale-95"
                            >
                              -
                            </button>
                            <span className="font-black text-[#4A3D2F] text-sm w-7 text-center">
                              {inCartCount}
                            </span>
                            <button 
                              type="button"
                              disabled={isOutOfStock}
                              onClick={() => handleAddToCart(eq.id)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-lg shadow-sm transition-colors active:scale-95 ${
                                isOutOfStock 
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                  : 'bg-sky-500 hover:bg-sky-600 text-white'
                              }`}
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-col sm:flex-row justify-between gap-3">
                <button type="button" onClick={() => setCurrentStep(2)} className="px-6 py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold rounded-xl shadow-sm">
                  ย้อนกลับ
                </button>
                <button type="button" onClick={() => {
                  if(cart.length === 0) { showAlert('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกอุปกรณ์ลงตะกร้าอย่างน้อย 1 ชิ้น', 'error'); return; }
                  setCurrentStep(4);
                }} className="px-6 py-2.5 bg-[#0284C7] hover:bg-sky-600 text-white font-bold rounded-xl shadow-md transition-transform hover:scale-105">
                  ถัดไป: สรุปและบันทึก
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: SUMMARY & SUBMIT */}
          {currentStep === 4 && (
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1C1E]">ตรวจสอบและบันทึกสัญญา</h3>
              </div>

              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 mb-6 space-y-4">
                <div className="flex justify-between border-b pb-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">ผู้ป่วย</p>
                    <p className="font-bold text-sm text-[#1C1C1E]">{patientTitle}{patientName} {patientLastName}</p>
                    <p className="text-xs text-gray-600">{patientPhone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 mb-1">ผู้ทำสัญญา (ผู้ยืม)</p>
                    <p className="font-bold text-sm text-[#1C1C1E]">{borrowerTitle}{borrowerName} {borrowerLastName}</p>
                    <p className="text-xs text-gray-600">{borrowerPhone}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-xs font-bold text-gray-500 mb-2">อุปกรณ์ที่ต้องการยืม ({cart.length} รายการ)</p>
                  <div className="space-y-2">
                    {cart.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-white border rounded-lg shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-sky-100 text-sky-700 rounded-lg flex items-center justify-center font-bold text-xs">{idx + 1}</div>
                          <div>
                            <p className="text-sm font-bold text-[#1C1C1E]">{item.name}</p>
                            <p className="text-[10px] text-gray-500 font-mono">รหัสเครื่อง: {item.itemId} (S/N: {item.serialNumber})</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">มัดจำ</p>
                          <p className="font-bold text-emerald-600 text-sm">฿{item.deposit.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 text-right">
                    <span className="text-sm font-bold text-gray-600 mr-4">รวมค่ามัดจำทั้งสิ้น:</span>
                    <span className="text-xl font-black text-rose-600">฿{totalCalculatedDeposit.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4 bg-sky-50 p-5 rounded-xl border border-sky-100">
                  <h4 className="font-bold text-sm text-sky-800 flex items-center gap-2"><Calendar className="w-4 h-4"/> กำหนดเวลาสัญญา</h4>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-600">กำหนดส่งคืนโดยประมาณ (ปกติ 3 เดือน)</label>
                    <div className="flex items-center gap-2">
                      <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full border-gray-300 rounded-lg text-sm border focus:ring-sky-500 py-2.5 px-3" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 bg-sky-50 p-5 rounded-xl border border-sky-100">
                  <h4 className="font-bold text-sm text-sky-800 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> เช็คลิสต์การให้คำแนะนำ</h4>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={adviceEquipStatus} onChange={e => setAdviceEquipStatus(e.target.checked)} className="w-4 h-4 text-sky-600 rounded" />
                      <span className="text-sm text-gray-700">ตรวจสอบอุปกรณ์พร้อมใช้งานปกติ</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={adviceUsage} onChange={e => setAdviceUsage(e.target.checked)} className="w-4 h-4 text-sky-600 rounded" />
                      <span className="text-sm text-gray-700">แนะนำการใช้งานอุปกรณ์อย่างถูกวิธี</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={adviceTroubleshoot} onChange={e => setAdviceTroubleshoot(e.target.checked)} className="w-4 h-4 text-sky-600 rounded" />
                      <span className="text-sm text-gray-700">แนะนำวิธีแก้ไขเบื้องต้นเมื่อเกิดปัญหา</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={adviceReturn} onChange={e => setAdviceReturn(e.target.checked)} className="w-4 h-4 text-sky-600 rounded" />
                      <span className="text-sm text-gray-700">แนะนำการทำความสะอาดก่อนส่งคืน</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row justify-between gap-3 pt-6 border-t border-gray-100">
                <button type="button" onClick={() => setCurrentStep(3)} className="px-6 py-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold rounded-xl shadow-sm">
                  ย้อนกลับแก้ไขอุปกรณ์
                </button>
                <button type="button" onClick={handleSubmit} className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-lg transition-transform hover:scale-105 flex items-center gap-2">
                  <FileText className="w-5 h-5"/> บันทึกคำร้องและออกสัญญา
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Floating Action Button (Bottom Right) */}
      {currentStep < 4 && cart.length > 0 && (
        <button 
          onClick={() => setIsCartModalOpen(true)}
          className="fixed bottom-8 right-8 bg-[#1C1C1E] hover:bg-black text-[#0284C7] p-4 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.3)] transition-all transform hover:-translate-y-1 z-40 flex items-center justify-center group"
        >
          <div className="relative">
            <ShoppingCart className="w-6 h-6" />
            <span className="absolute -top-3 -right-3 bg-rose-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#1C1C1E] shadow-sm">
              {cart.length}
            </span>
          </div>
        </button>
      )}

      {/* Cart Modal */}
      {isCartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
            <div className="bg-[#1C1C1E] text-white p-4 md:p-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-5 h-5 text-[#0284C7]" /> 
                <h3 className="font-bold text-lg">ตะกร้าอุปกรณ์</h3>
              </div>
              <button type="button" onClick={() => setIsCartModalOpen(false)} className="text-gray-400 hover:text-white transition-colors p-1 text-xl leading-none">
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-gray-400 py-10 gap-3">
                  <ShoppingCart className="w-12 h-12 opacity-30" />
                  <p className="text-sm font-medium">ยังไม่มีอุปกรณ์ในตะกร้า</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.values(cart.reduce((acc, item, idx) => {
                    if (!acc[item.equipmentId]) {
                      const eq = equipment.find(e => e.id === item.equipmentId);
                      acc[item.equipmentId] = {
                        equipmentId: item.equipmentId,
                        name: eq?.name || item.name,
                        type: eq?.type || '',
                        imageUrl: eq?.imageUrl || null,
                        depositAmount: eq?.depositAmount || item.deposit,
                        items: []
                      };
                    }
                    acc[item.equipmentId].items.push({ ...item, cartIndex: idx });
                    return acc;
                  }, {} as Record<string, any>)).map((group: any) => {
                    const eq = equipment.find(e => e.id === group.equipmentId);
                    const availableCount = eq ? eq.items.filter(i => i.itemStatus === 'available').length : 0;
                    const isOutOfStock = (availableCount - group.items.length) <= 0;
                    
                    return (
                      <div key={group.equipmentId} className="bg-white border border-[#E8DCC8] p-4 rounded-2xl shadow-sm relative flex flex-col gap-4 group">
                        {/* Header: Image, Name, Price, +/- controls */}
                        <div className="flex items-center gap-4">
                          <div className="relative w-16 h-16 md:w-20 md:h-20 shrink-0 bg-[#F4EBE1] rounded-xl overflow-hidden">
                            {group.imageUrl ? (
                              <img src={group.imageUrl} alt={group.name} className="w-full h-full object-cover mix-blend-multiply opacity-80" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Plus className="w-6 h-6 text-[#D8A86C]" />
                              </div>
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm md:text-[15px] font-bold text-[#4A3D2F] line-clamp-1">{group.name}</h4>
                            <p className="text-[11px] md:text-xs text-[#8B7C69] line-clamp-1 mt-0.5">{group.type}</p>
                            <strong className="text-[#4A3D2F] font-black text-sm block mt-1.5">
                              <span className="text-[#D8A86C]">฿</span>{(group.depositAmount * group.items.length).toLocaleString()}
                            </strong>
                          </div>

                          <div className="shrink-0 pr-1">
                            <div className="flex items-center bg-sky-50 rounded-xl p-1 border border-sky-200 shadow-sm transition-all">
                              <button 
                                type="button"
                                onClick={() => handleRemoveOneFromCart(group.equipmentId)}
                                className="w-8 h-8 rounded-lg bg-white text-sky-600 flex items-center justify-center font-bold text-lg shadow-sm hover:bg-sky-100 transition-colors border border-sky-100 active:scale-95"
                              >
                                -
                              </button>
                              <span className="font-black text-[#4A3D2F] text-sm w-8 text-center">
                                {group.items.length}
                              </span>
                              <button 
                                type="button"
                                disabled={isOutOfStock}
                                onClick={() => handleAddToCart(group.equipmentId)}
                                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-lg shadow-sm transition-colors active:scale-95 ${
                                  isOutOfStock 
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                    : 'bg-sky-500 hover:bg-sky-600 text-white'
                                }`}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Dropdowns for Serial Numbers */}
                        <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-100 space-y-2 mt-1">
                          <p className="text-[10px] font-bold text-[#8B7C69] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3" /> ระบุรหัสเครื่องที่ต้องการยืม
                          </p>
                          {group.items.map((cartItem: any, i: number) => (
                            <div key={cartItem.cartIndex} className="flex items-center gap-2">
                              <div className="w-7 h-7 shrink-0 bg-white border border-gray-200 text-[#4A3D2F] rounded-lg flex items-center justify-center text-xs font-bold shadow-sm">{i + 1}</div>
                              <select 
                                value={cartItem.itemId} 
                                onChange={(e) => {
                                  const newCart = [...cart];
                                  const selectedEq = equipment.find(eq => eq.id === cartItem.equipmentId);
                                  const selectedItem = selectedEq?.items.find(i => i.itemId === e.target.value);
                                  if (selectedItem) {
                                    newCart[cartItem.cartIndex].itemId = selectedItem.itemId;
                                    newCart[cartItem.cartIndex].serialNumber = selectedItem.serialNumber;
                                    setCart(newCart);
                                  }
                                }}
                                className="text-xs text-gray-700 border border-gray-200 rounded-lg p-2.5 flex-1 bg-white focus:ring-1 focus:ring-[#0284C7] focus:border-[#0284C7] focus:outline-hidden font-mono transition-colors shadow-sm"
                              >
                                {eq?.items.filter(i => i.itemStatus === 'available' || i.itemId === cartItem.itemId).map(i => (
                                  <option key={i.itemId} value={i.itemId}>
                                    {i.itemId} (S/N: {i.serialNumber})
                                  </option>
                                ))}
                              </select>
                              <button 
                                onClick={() => handleRemoveFromCart(cartItem.cartIndex)} 
                                className="p-2.5 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-4 md:p-6 bg-white border-t border-gray-100 shrink-0">
              <div className="flex justify-between items-center mb-4 bg-sky-50/50 p-3 rounded-xl border border-sky-100/50">
                <span className="text-sm font-bold text-[#6D5A46]">รวมเงินมัดจำทั้งหมด</span>
                <span className="text-xl font-black text-[#4A3D2F]">฿{totalCalculatedDeposit.toLocaleString()}</span>
              </div>
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsCartModalOpen(false)} 
                  className="flex-1 py-3 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-bold rounded-xl shadow-sm transition-colors"
                >
                  เลือกอุปกรณ์ต่อ
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    if (cart.length === 0) {
                      showAlert('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกอุปกรณ์ลงตะกร้าอย่างน้อย 1 ชิ้น', 'error');
                      return;
                    }
                    setIsCartModalOpen(false);
                    setCurrentStep(4);
                  }}
                  className="flex-1 py-3 bg-[#0284C7] hover:bg-sky-600 text-white font-bold rounded-xl shadow-md transition-colors"
                >
                  สรุปและบันทึก
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Success Modal */}
      {successModalData && successModalData.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-[70] overflow-y-auto" style={{backgroundColor:'rgba(15,23,42,0.6)', backdropFilter:'blur(4px)'}}>
          <div className="bg-white rounded-3xl shadow-xl max-w-lg w-full p-8 relative border border-slate-200 flex flex-col text-center animate-in fade-in zoom-in duration-300">
            <div className="mx-auto w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            
            <h3 className="text-2xl font-extrabold text-slate-800 mb-2">ลงทะเบียนขอยืมสำเร็จ!</h3>
            <p className="text-slate-500 font-semibold mb-6">รหัสสัญญา: <span className="text-indigo-600 font-bold">{successModalData.txId}</span></p>
            
            <div className="bg-sky-50 p-5 rounded-2xl border border-sky-100 text-sky-800 text-sm font-medium leading-relaxed text-left mb-8">
              ระบบจะส่งสัญญานี้ไปยังการเงินโดยอัตโนมัติเพื่อให้ผู้ยืมชำระค่ามัดจำสินค้าเป็นเงินรวม <strong className="text-lg">฿{successModalData.deposit.toLocaleString()}</strong> บาท
              <br/><br/>
              ต้องการย้ายหน้าไปยังบัญชีการเงินเพื่อดำเนินการชำระค่ามัดจำทันทีหรือไม่?
            </div>

            <div className="flex items-center gap-3 w-full">
              <button 
                onClick={() => {
                  setSuccessModalData(null);
                  onNavigateToTab('dashboard');
                }}
                className="flex-1 py-3.5 text-slate-600 bg-slate-100 hover:bg-slate-200 font-bold rounded-xl transition-colors"
              >
                ไว้ทีหลัง
              </button>
              <button 
                onClick={() => {
                  setSuccessModalData(null);
                  onNavigateToTab('finance');
                }}
                className="flex-1 py-3.5 bg-[#0284C7] hover:bg-sky-600 text-white font-bold rounded-xl shadow-md transition-colors"
              >
                ไปชำระเงินทันที
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Map Modal */}
      {isMapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col overflow-hidden h-[90vh] md:h-[80vh]">
            <div className="flex items-center justify-between p-4 md:p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-rose-500" /> ระบุตำแหน่งพิกัดผู้ป่วย
              </h3>
              <button type="button" onClick={() => setIsMapModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-200 rounded-full transition-colors">
                ✕
              </button>
            </div>
            
            <div className="flex-1 relative bg-slate-200" id="map-picker-canvas">
              {/* Leaflet map mounts here */}
            </div>

            <div className="p-4 md:p-6 bg-white border-t border-slate-100 flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input type="text" value={mapSearchText} onChange={e => setMapSearchText(e.target.value)}
                    placeholder="ค้นหาสถานที่ เช่น 'อบต.ด่านซ้าย'"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleMapSearch(); } }}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all"
                  />
                </div>
                <button type="button" onClick={handleMapSearch} className="px-4 py-2.5 bg-slate-800 text-white text-sm font-bold rounded-xl hover:bg-slate-700 shadow-sm transition-colors whitespace-nowrap">
                  ค้นหา
                </button>
              </div>
              <div className="w-full md:w-auto flex items-center gap-3">
                <button type="button" onClick={() => setIsMapModalOpen(false)} className="flex-1 md:flex-none px-6 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 font-bold text-sm rounded-xl transition-colors">
                  ยกเลิก
                </button>
                <button type="button" onClick={() => setIsMapModalOpen(false)} className="flex-1 md:flex-none px-8 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm rounded-xl shadow-md transition-colors whitespace-nowrap flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> ยืนยันพิกัด
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Alert Modal */}
      {alertData.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-[80] overflow-y-auto" style={{backgroundColor:'rgba(15,23,42,0.5)', backdropFilter:'blur(4px)'}}>
          <style>{`
            @keyframes insert-card {
              0% { transform: translateY(20px); z-index: 5; }
              35% { transform: translateY(-240px); z-index: 5; }
              36% { transform: translateY(-240px); z-index: 2; }
              100% { transform: translateY(0); z-index: 2; }
            }
            .mail-animation-container {
              position: relative;
              width: 100vw;
              max-width: 440px;
              height: 480px;
              display: flex;
              align-items: flex-end;
              justify-content: center;
              perspective: 1200px;
              margin: 0 auto;
            }
            .mail-envelope {
              position: relative;
              width: 380px;
              height: 260px;
              margin-bottom: 20px;
            }
            .mail-back {
              position: absolute;
              bottom: 0; left: 0; width: 100%; height: 100%;
              background: #cbd5e1;
              border-radius: 12px;
              box-shadow: 0 20px 40px rgba(0,0,0,0.15);
              z-index: 1;
              opacity: 0.6;
              filter: blur(3px);
              transition: opacity 0.5s ease, filter 0.5s ease;
            }
            .mail-card {
              position: absolute;
              bottom: 15px; left: 15px; right: 15px;
              height: 260px;
              background: #ffffff;
              border-radius: 12px;
              box-shadow: 0 4px 25px rgba(0,0,0,0.15);
              z-index: 5;
              padding: 20px 24px;
              text-align: center;
              transform: translateY(20px);
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
            }
            .mail-front {
              position: absolute;
              bottom: 0; left: 0; width: 100%; height: 100%;
              z-index: 3;
              pointer-events: none;
              opacity: 0.6;
              filter: blur(3px);
              transition: opacity 0.5s ease, filter 0.5s ease;
            }
            .mail-front-left {
              position: absolute; top: 0; left: 0; width: 100%; height: 100%;
              background: #f1f5f9;
              clip-path: polygon(0 0, 50% 50%, 0 100%);
              border-radius: 12px 0 0 12px;
            }
            .mail-front-right {
              position: absolute; top: 0; left: 0; width: 100%; height: 100%;
              background: #e2e8f0;
              clip-path: polygon(100% 0, 100% 100%, 50% 50%);
              border-radius: 0 12px 12px 0;
            }
            .mail-front-bottom {
              position: absolute; top: 0; left: 0; width: 100%; height: 100%;
              background: #f8fafc;
              clip-path: polygon(0 100%, 50% 55%, 100% 100%);
              border-radius: 0 0 12px 12px;
            }
            .mail-flap {
              position: absolute;
              top: 0; left: 0; width: 100%; height: 100%;
              background: #cbd5e1;
              clip-path: polygon(0 0, 100% 0, 50% 55%);
              transform-origin: top;
              transform: rotateX(180deg);
              z-index: 1; /* Starts behind card */
              opacity: 0.6;
              filter: blur(3px);
              transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) 1.2s, z-index 0s 1.2s, opacity 0.5s ease, filter 0.5s ease;
            }
            .mail-envelope.is-sending .mail-back,
            .mail-envelope.is-sending .mail-front,
            .mail-envelope.is-sending .mail-flap {
              opacity: 1;
              filter: blur(0px);
            }
            .mail-envelope.is-sending .mail-card {
              animation: insert-card 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
            }
            .mail-envelope.is-sending .mail-flap {
              transform: rotateX(0deg);
              z-index: 4; /* Jumps in front when closing */
            }
            .mail-envelope.is-sending {
              animation: fly-away 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
              animation-delay: 1.8s;
            }
            @keyframes fly-away {
              0% { transform: translateY(0) scale(1) rotate(0); opacity: 1; }
              20% { transform: translateY(20px) scale(0.95) rotate(-2deg); opacity: 1; }
              100% { transform: translateY(-800px) translateX(400px) scale(0.4) rotate(25deg); opacity: 0; }
            }
            .mail-icon {
              width: 50px; height: 50px;
              color: white;
              border-radius: 50%;
              display: flex; align-items: center; justify-content: center;
              margin-bottom: 12px;
            }
            .mail-title {
              color: #1e293b;
              font-size: 1.25rem;
              font-weight: 700;
              margin: 0 0 4px;
            }
            .mail-text {
              color: #64748b;
              font-size: 0.875rem;
              margin: 0 0 16px;
              line-height: 1.4;
            }
            .mail-btn {
              border: none;
              padding: 10px 0;
              border-radius: 12px;
              font-size: 1rem;
              font-weight: 600;
              cursor: pointer;
              transition: background 0.2s, transform 0.1s;
              width: 100%;
            }
            .mail-btn:active { transform: scale(0.95); }
          `}</style>

          <div className="mail-animation-container animate-in fade-in zoom-in duration-300">
            <div className={`mail-envelope ${isSendingDocument ? 'is-sending' : ''}`}>
              <div className="mail-back"></div>
              
              <div className="mail-card">
                <div className={`mail-icon ${
                  alertData.type === 'error' ? 'bg-rose-500 shadow-rose-200' :
                  alertData.type === 'success' ? 'bg-emerald-500 shadow-emerald-200' :
                  alertData.type === 'confirm' ? 'bg-sky-500 shadow-sky-200' :
                  'bg-blue-500 shadow-blue-200'
                } shadow-lg`}>
                  {alertData.type === 'error' && <AlertCircle className="w-6 h-6" />}
                  {alertData.type === 'success' && <CheckCircle2 className="w-6 h-6" />}
                  {alertData.type === 'confirm' && <BookOpen className="w-6 h-6" />}
                  {alertData.type === 'info' && <AlertCircle className="w-6 h-6" />}
                </div>
                
                <h3 className="mail-title">{alertData.title}</h3>
                <p className="mail-text px-2">{alertData.message}</p>

                <div className="flex items-center gap-2 w-full px-2">
                  {alertData.type === 'confirm' && (
                    <button 
                      onClick={() => setAlertData(prev => ({...prev, isOpen: false}))}
                      className="mail-btn bg-slate-100 text-slate-600 hover:bg-slate-200"
                    >
                      ยกเลิก
                    </button>
                  )}
                  <button 
                    onClick={() => {
                      if (alertData.type === 'confirm') {
                        setIsSendingDocument(true);
                        setTimeout(() => {
                          setIsSendingDocument(false);
                          setAlertData(prev => ({...prev, isOpen: false}));
                          if (alertData.onConfirm) alertData.onConfirm();
                        }, 3000);
                      } else {
                        setAlertData(prev => ({...prev, isOpen: false}));
                        if (alertData.onConfirm) alertData.onConfirm();
                      }
                    }}
                    className={`mail-btn text-white ${
                      alertData.type === 'error' ? 'bg-rose-500 hover:bg-rose-600' :
                      alertData.type === 'success' ? 'bg-emerald-500 hover:bg-emerald-600' :
                      alertData.type === 'confirm' ? 'bg-sky-500 hover:bg-sky-600' :
                      'bg-blue-500 hover:bg-blue-600'
                    }`}
                  >
                    {alertData.type === 'confirm' ? 'ยืนยัน' : 'ตกลง'}
                  </button>
                </div>
              </div>

              <div className="mail-front">
                <div className="mail-front-left"></div>
                <div className="mail-front-right"></div>
                <div className="mail-front-bottom"></div>
              </div>
              <div className="mail-flap"></div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}


