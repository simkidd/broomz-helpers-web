export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "OPERATIONS_MANAGER"
  | "STAFF"
  | "CUSTOMER";
export const STAFF_ROLES: Role[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "OPERATIONS_MANAGER",
  "STAFF",
];
export const MANAGEMENT_ROLES: Role[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "OPERATIONS_MANAGER",
];
export const ADMIN_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN"];

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  role: Role;
}

export interface AuditLog {
  id: string;
  actorId: string | null;
  actorLabel: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  customerName: string;
  roleOrLocation: string | null;
  serviceName: string | null;
  rating: number;
  quote: string;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  categoryId: string | null;
  category: { id: string; name: string; slug: string } | null;
  serviceName: string | null;
  location: string | null;
  summary: string | null;
  imageUrl: string;
  beforeImageUrl: string | null;
  completedAt: string | null;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

export type BookingStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "AWAITING_QUOTE"
  | "AWAITING_PAYMENT"
  | "CONFIRMED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";
export type PricingModel =
  | "FIXED"
  | "STARTING_FROM"
  | "QUOTATION_REQUIRED"
  | "CONSULTATION_REQUIRED";
export type DepositType = "NONE" | "FIXED_AMOUNT" | "PERCENTAGE";
export type PaymentType = "DEPOSIT" | "FULL" | "BALANCE";
export type PaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "ABANDONED"
  | "PARTIALLY_REFUNDED"
  | "REFUNDED";

export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: Role;
}

export interface AuditLog {
  id: string;
  actorId: string | null;
  actorLabel: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  customerName: string;
  roleOrLocation: string | null;
  serviceName: string | null;
  rating: number;
  quote: string;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  categoryId: string | null;
  category: { id: string; name: string; slug: string } | null;
  serviceName: string | null;
  location: string | null;
  summary: string | null;
  imageUrl: string;
  beforeImageUrl: string | null;
  completedAt: string | null;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BookingField {
  key: string;
  label: string;
  required: boolean;
  placeholder?: string;
  helpText?: string;
  options?: string[];
  min?: number;
  max?: number;
  type:
    | "text"
    | "textarea"
    | "number"
    | "select"
    | "multiselect"
    | "date"
    | "time"
    | "boolean"
    | "phone";
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: { services: number; products?: number };
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  summary: string | null;
  description: string;
  imageUrl: string | null;
  benefits: string[];
  isActive: boolean;
  sortOrder: number;
  kind: string;
  pricingModel: PricingModel;
  basePriceKobo: number | null;
  depositType: DepositType;
  depositValue: number | null;
  requiresScheduling: boolean;
  estimatedDurationMinutes: number | null;
  slotDurationMinutes: number | null;
  bufferMinutes: number | null;
  capacity: number;
  minNoticeHours: number | null;
  maxAdvanceDays: number | null;
  bookingFields: BookingField[];
  category: { id: string; name: string; slug: string };
}

export interface ProductVariant {
  id: string;
  label: string;
  priceKobo: number | null;
  stockQuantity: number;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  description: string;
  unit: string | null;
  priceKobo: number | null;
  minOrderQuantity: number;
  stockQuantity: number;
  madeToOrder: boolean;
  prepDays: number;
  isActive: boolean;
  sortOrder: number;
  categoryId: string | null;
  category?: { id: string; name: string; slug: string } | null;
  variants?: ProductVariant[];
  images: { id: string; url: string; altText: string | null }[];
}

export type ProductOrderStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "AWAITING_CUSTOMER"
  | "CONFIRMED"
  | "FULFILLED"
  | "CANCELLED"
  | "REJECTED";

export interface ProductOrderItem {
  variantId?: string | null;
  description: string;
  quantity: number;
  unitPriceKobo: number | null;
  totalKobo: number | null;
}

export interface ShippingOption {
  id: string;
  label: string;
  description: string;
  priceKobo: number;
}

export interface ProductOrder {
  id: string;
  reference: string;
  status: ProductOrderStatus;
  contactName: string;
  deliveryAddress: string | null;
  deliveryCity: string | null;
  deliveryState: string | null;
  deliveryDate: string | null;
  shippingOption: string | null;
  shippingKobo: number;
  paymentMethod?: "PAYSTACK" | "BANK_TRANSFER" | null;
  deliveryNotes: string | null;
  customerNotes: string | null;
  quotedAmountKobo: number | null;
  amountRefundedKobo: number;
  paymentStatus: PaymentStatus | null;
  paymentExpiresAt: string | null;
  paymentUrl: string | null;
  items: ProductOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminProductOrder extends ProductOrder {
  contactEmail: string | null;
  contactPhone: string;
  adminNotes: string | null;
}

export interface BankAccount {
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export interface ProductOrderCheckoutResponse {
  order: ProductOrder;
  paymentMethod?: "PAYSTACK" | "BANK_TRANSFER";
  authorizationUrl?: string;
  bankAccount?: BankAccount | null;
}

export interface Slot {
  start: string;
  end: string;
  localStart: string;
  localEnd: string;
  available: boolean;
  remaining: number;
  reason?: string;
}
export interface DaySlots {
  date: string;
  timezone: string;
  isOpen: boolean;
  closedReason?: string;
  slots: Slot[];
}
export interface OpenDays {
  month: string;
  days: { date: string; available: boolean; availableSlots: number }[];
}

export interface PublicSettings {
  businessName: string;
  brandName: string;
  tagline: string;
  phones: string[];
  instagramHandle: string | null;
  tiktokHandle: string | null;
  contactEmail: string | null;
  address: string | null;
  whatsappNumber: string | null;
  timezone: string;
  minNoticeHours: number;
  maxAdvanceDays: number;
  bankAccount?: BankAccount | null;
}

export interface PaymentOption {
  type: PaymentType;
  amountKobo: number;
}

/** What customers see (lookup / my bookings). */
export interface PublicBooking {
  id: string;
  reference: string;
  status: BookingStatus;
  service: { id: string; name: string; slug: string };
  scheduledStart: string | null;
  scheduledEnd: string | null;
  contact: { name: string; email: string | null; phone: string };
  location: {
    addressLine: string | null;
    city: string | null;
    state: string | null;
    notes: string | null;
  };
  details: Record<string, unknown>;
  customerNotes: string | null;
  items: {
    description: string;
    quantity: number;
    unitPriceKobo: number | null;
    totalKobo: number | null;
  }[];
  quotedAmountKobo: number | null;
  depositRequiredKobo: number | null;
  amountPaidKobo: number;
  amountRefundedKobo: number;
  balanceKobo: number | null;
  paymentOptions: PaymentOption[];
  rejectionReason: string | null;
  cancellationReason: string | null;
  canCancel: boolean;
  canReschedule: boolean;
  history: { status: BookingStatus; note: string | null; at: string }[];
  payments: {
    reference: string;
    type: PaymentType;
    status: PaymentStatus;
    amountKobo: number;
    amountRefundedKobo: number;
    paidAt: string | null;
  }[];
  createdAt: string;
}

export interface AdminBooking {
  id: string;
  reference: string;
  status: BookingStatus;
  serviceId: string;
  customerId: string;
  contactName: string;
  contactEmail: string | null;
  contactPhone: string;
  addressLine: string | null;
  city: string | null;
  state: string | null;
  locationNotes: string | null;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  details: Record<string, unknown>;
  customerNotes: string | null;
  quotedAmountKobo: number | null;
  depositRequiredKobo: number | null;
  amountPaidKobo: number;
  amountRefundedKobo: number;
  balanceKobo: number | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
  rescheduleCount: number;
  createdAt: string;
  service: {
    id: string;
    name: string;
    slug: string;
    kind: string;
    pricingModel: PricingModel;
  };
  items: {
    id: string;
    description: string;
    quantity: number;
    totalKobo: number | null;
  }[];
  assignments: {
    id: string;
    staffProfileId: string;
    staffProfile: {
      user: { firstName: string; lastName: string; phone: string | null };
    };
  }[];
  // detail only
  history?: {
    id: string;
    fromStatus: BookingStatus | null;
    toStatus: BookingStatus;
    note: string | null;
    actorLabel: string;
    createdAt: string;
  }[];
  notes?: {
    id: string;
    body: string;
    createdAt: string;
    author: { firstName: string; lastName: string };
  }[];
  payments?: {
    id: string;
    reference: string;
    type: PaymentType;
    status: PaymentStatus;
    amountKobo: number;
    paidAt: string | null;
  }[];
  paymentOptions?: PaymentOption[];
  allowedTransitions?: BookingStatus[];
}

export interface StaffMember {
  id: string;
  jobTitle: string | null;
  employeeCode: string | null;
  skills: string[];
  isBookable: boolean;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    isActive: boolean;
    role: { name: Role };
  };
}
export interface Customer {
  id: string;
  fullName: string;
  email: string | null;
  phone: string;
  notes: string | null;
  hasAccount: boolean;
  bookingCount?: number;
  createdAt: string;
}
export interface AdminPayment {
  id: string;
  reference: string;
  type: PaymentType;
  status: PaymentStatus;
  amountKobo: number;
  amountRefundedKobo: number;
  paidAt: string | null;
  createdAt: string;
  customerEmail: string;
  channel: string | null;
  booking?: {
    id: string;
    reference: string;
    contactName: string;
    status: BookingStatus;
    quotedAmountKobo: number | null;
    amountPaidKobo: number;
  };
  productOrder?: {
    id: string;
    reference: string;
    contactName: string;
    status: ProductOrderStatus;
    quotedAmountKobo: number | null;
  };
  refunds: { id: string; amountKobo: number; status: string }[];
}
export interface Enquiry {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  subject: string | null;
  message: string;
  status: "NEW" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  adminNotes: string | null;
  createdAt: string;
  category: { name: string } | null;
}

export interface DashboardStats {
  bookings: {
    total: number;
    pending: number;
    underReview: number;
    awaitingQuote: number;
    awaitingPayment: number;
    confirmed: number;
    assigned: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    rejected: number;
  };
  revenue: { grossKobo: number; refundedKobo: number; netKobo: number };
  revenueByDay: { date: string; amountKobo: number }[];
  workload: { todayBookings: number; next7DaysConfirmed: number };
  newEnquiries: number;
  recentBookings: {
    id: string;
    reference: string;
    status: BookingStatus;
    contactName: string;
    scheduledStart: string | null;
    createdAt: string;
    quotedAmountKobo: number | null;
    service: { name: string };
  }[];
}

export interface CalendarResponse {
  view: string;
  from: string;
  to: string;
  timezone: string;
  events: {
    id: string;
    title: string;
    start: string;
    end: string;
    extendedProps: {
      reference: string;
      status: BookingStatus;
      serviceName: string;
      customerName: string;
      staff: { name: string }[];
    };
  }[];
  days: {
    date: string;
    isOpen: boolean;
    windows: { start: string; end: string }[];
    blocked: { reason: string | null; isHoliday: boolean }[];
    bookings: number;
  }[];
}

export interface PaymentVerification {
  reference: string;
  type: PaymentType;
  status: PaymentStatus;
  amountKobo: number;
  paidAt: string | null;
  gatewayResponse: string | null;
  booking?: {
    reference: string;
    status: BookingStatus;
    quotedAmountKobo: number | null;
    amountPaidKobo: number;
    balanceKobo: number | null;
  };
  productOrder?: {
    reference: string;
    status: ProductOrderStatus;
    quotedAmountKobo: number | null;
  };
}
