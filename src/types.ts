export type UserRole = 'admin' | 'staff' | 'pr' | 'finance' | 'citizen' | 'borrower' | 'user' | string;

export type TransactionStatus = 'borrowed' | 'pending_payment' | 'returned' | 'canceled' | 'active' | 'overdue' | string;
export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  phone?: string;
  citizenId?: string;
  address?: string;
  disabled?: boolean;
  password?: string;
  avatarUrl?: string;
  profilePicture?: string;
}

export type EquipmentItemStatus = 'available' | 'borrowed' | 'repair' | 'damaged' | string;

export interface EquipmentItem {
  itemId: string;
  serialNumber: string;
  itemStatus: EquipmentItemStatus;
  brand?: string;
  model?: string;
  price?: number;
  notes?: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: string;
  description: string;
  imageUrl?: string;
  availableQty: number;
  totalQty: number;
  depositAmount: number;
  items: EquipmentItem[];
  status?: string;
}

export interface BorrowItem {
  id?: string;
  name: string;
  equipmentId?: string;
  itemId?: string;
  serialNumber?: string;
  deposit?: number;
}

export interface BorrowTransaction {
  id: string;
  borrowerId?: string;
  borrowerTitle?: string;
  borrowerName: string;
  borrowerLastName?: string;
  borrowerPhone: string;
  borrowerCitizenId?: string;
  borrowerAddress?: string;
  patientTitle?: string;
  patientName?: string;
  patientLastName?: string;
  patientAge?: string | number;
  patientCitizenId?: string;
  patientPhone?: string;
  patientAddress?: string;
  patientHealthScheme?: string;
  patientProblemStance?: string;
  patientRequesterType?: string;
  patientRelation?: string;
  patientLatitude?: string;
  patientLongitude?: string;
  receiverName?: string;
  receiverPhone?: string;
  receiverDate?: string;
  adviceEquipStatus?: boolean;
  adviceUsage?: boolean;
  adviceTroubleshoot?: boolean;
  adviceReturn?: boolean;
  items: BorrowItem[];
  status: 'borrowed' | 'pending_payment' | 'returned' | 'canceled' | string;
  borrowDate?: string;
  returnDate?: string;
  dueDate: string;
  returnAppointmentDate?: string;
  returnAppointmentNotes?: string;
  depositAmount?: number;
  depositPaid: number;
  isPaid?: boolean;
  fineAmount?: number;
  fineDetails?: string;
  refundAmount?: number;
  conditionAtReturn?: string;
  staffId?: string;
  staffName?: string;
  lendingStaffName?: string;
  returnStaffId?: string;
  returnStaffName?: string;
  financeStaffId?: string;
  financeStaffName?: string;
  depositStatus?: string;
  notes?: string;
}

export interface PaymentTransaction {
  id: string;
  borrowId: string;
  borrowerName: string;
  type: 'DEPOSIT_PAYMENT' | 'DEPOSIT_REFUND' | 'FINE_PAYMENT' | string;
  amount: number;
  date: string | Date;
  staffId: string;
  staffName: string;
  paymentMethod: 'CASH' | 'TRANSFER' | string;
  notes?: string | null;
  receiptNo?: string;
}

export interface SystemStats {
  totalEquipment: number;
  availableEquipment: number;
  borrowedEquipment: number;
  repairEquipment: number;
  pendingPaymentCount: number;
  approachingDueCount: number;
  revenueDeposit: number;
  revenueFines: number;
}

export type MenuId = string;

export type RoleMenuPermissions = Record<string, string[]>;

export const DEFAULT_ROLE_PERMISSIONS: RoleMenuPermissions = {};

export const ALWAYS_VISIBLE_MENUS: string[] = [];

export interface Announcement {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  isActive: boolean;
  colorMode?: 'normal' | 'brown' | 'shadow' | 'solid';
  bgColor?: string;
  titleColor?: string;
  subtitleColor?: string;
  titleSize?: 'normal' | 'large' | 'xlarge';
  subtitleSize?: 'normal' | 'large' | 'xlarge';
  showButton?: boolean;
}
