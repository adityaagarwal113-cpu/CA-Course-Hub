import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Truck, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Sparkles, 
  AlertCircle, 
  ArrowLeft,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  QrCode,
  Copy,
  Check,
  CreditCard,
  Lock,
  Smartphone
} from 'lucide-react';
import { PageView, OrderItem, ShippingAddress, StudentInfo, Course, Combo } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { DataService } from '../services/dataService';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

interface CheckoutPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  singleItem?: Course | Combo;
  itemType?: 'course' | 'combo';
  options?: {
    mode?: string;
    attempt?: string;
    validity?: string;
    views?: string;
  };
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  onNavigate,
  singleItem,
  itemType = 'course',
  options,
}) => {
  const { items: cartItems, clearCart, totalMrp: cartTotalMrp, totalPartnerPrice: cartTotalPartnerPrice } = useCart();
  const { user } = useAuth();

  // If singleItem was passed directly (Buy Now click), prepare checkout items
  const checkoutItems: OrderItem[] = singleItem
    ? [
        {
          id: (singleItem as any).courseId || (singleItem as any).comboId,
          type: itemType,
          title: (singleItem as any).courseName || (singleItem as any).comboName,
          subject: (singleItem as any).subject || (singleItem as any).subjects?.join(', ') || 'CA Course',
          facultyName: singleItem.facultyName,
          level: singleItem.level,
          mode: options?.mode || singleItem.mode,
          views: options?.views || singleItem.views,
          validity: options?.validity || singleItem.validity,
          attempt: options?.attempt || singleItem.attempt,
          mrp: singleItem.mrp,
          partnerPrice: singleItem.partnerPrice,
          imageUrl: (singleItem as any).imageUrl || '',
          providerId: singleItem.providerId || '',
          facultyId: (singleItem as any).facultyId || '',
        },
      ]
    : cartItems.map(item => {
        const isCourse = item.itemType === 'course';
        const courseObj = isCourse ? (item.item as Course) : null;
        const comboObj = !isCourse ? (item.item as Combo) : null;
        return {
          id: isCourse ? courseObj!.courseId : comboObj!.comboId,
          type: item.itemType,
          title: isCourse ? courseObj!.courseName : comboObj!.comboName,
          subject: isCourse ? courseObj!.subject : comboObj!.subjects.join(', '),
          facultyName: item.item.facultyName,
          level: item.item.level,
          mode: item.selectedMode,
          views: item.selectedViews,
          validity: item.selectedValidity,
          attempt: item.selectedAttempt,
          mrp: item.mrp,
          partnerPrice: item.partnerPrice,
          imageUrl: item.item.imageUrl,
          providerId: item.item.providerId || '',
          facultyId: (item.item as any).facultyId || '',
        };
      });

  const totalMrp = singleItem ? singleItem.mrp : cartTotalMrp;
  const totalPartnerPrice = singleItem ? singleItem.partnerPrice : cartTotalPartnerPrice;
  const totalSavings = totalMrp - totalPartnerPrice;

  // Student details state
  const [studentInfo, setStudentInfo] = useState<StudentInfo>({
    fullName: user?.displayName || '',
    email: user?.email || '',
    mobile: user?.phoneNumber || '',
    attempt: checkoutItems[0]?.attempt || 'May 2026',
  });

  // Shipping details state
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    address: 'Flat 402, Royal Residency, Laxmi Nagar',
    landmark: 'Near Metro Station Gate 2',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    pinCode: '110092',
  });

  // Payment state
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [selectedUpiApp, setSelectedUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'bhim' | 'qr'>('qr');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const merchantUpiId = 'cacoursehub.pay@icici';

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(merchantUpiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!studentInfo.fullName || !studentInfo.email || !studentInfo.mobile) {
      setErrorMessage('Please fill in all student registration details.');
      return;
    }

    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.state || !shippingAddress.pinCode) {
      setErrorMessage('Please complete all mandatory shipping address fields for book delivery.');
      return;
    }

    if (checkoutItems.length === 0) {
      setErrorMessage('No items in checkout session.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const newOrder = DataService.createOrder({
        userId: user?.uid || 'guest_student',
        studentInfo,
        shippingAddress,
        items: checkoutItems,
        totalMrp,
        totalPartnerPrice,
        totalSavings,
        utrNumber: utrNumber.trim() || `MOCK-UTR-${Date.now().toString().slice(-8)}`,
        notes,
      });

      // Clear cart after order
      if (!singleItem) {
        clearCart();
      }

      // Navigate to order tracking with success notification
      onNavigate('order-tracking', { orderId: newOrder.orderId, isNewOrder: true });
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to process order.');
      setIsSubmitting(false);
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-slate-900">Your checkout session is empty</h2>
        <p className="text-xs text-slate-500">Please choose a CA course or combo package first.</p>
        <Button onClick={() => onNavigate('all-courses')} variant="primary" size="md">
          Browse Courses
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Back button */}
      <button
        onClick={() => onNavigate('cart')}
        className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Cart</span>
      </button>

      {/* Checkout Progress Stepper */}
      <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-3xl mx-auto text-center">
        <div className="flex flex-col items-center space-y-1">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            1
          </div>
          <span className="text-[11px] font-bold text-indigo-700">Student Info</span>
        </div>

        <div className="flex flex-col items-center space-y-1">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            2
          </div>
          <span className="text-[11px] font-bold text-indigo-700">Shipping</span>
        </div>

        <div className="flex flex-col items-center space-y-1">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            3
          </div>
          <span className="text-[11px] font-bold text-indigo-700">Summary</span>
        </div>

        <div className="flex flex-col items-center space-y-1">
          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            4
          </div>
          <span className="text-[11px] font-bold text-emerald-700">UPI Payment</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT 2 COLS: STUDENT INFO, SHIPPING & UPI PAYMENT */}
        <div className="lg:col-span-2 space-y-6">
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl text-xs flex items-center space-x-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section 1: Student Information */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-xs">
            <div className="flex items-center space-x-2.5 border-b border-slate-100 pb-3">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900">
                  1. Student Registration & LMS Key Recipient
                </h3>
                <p className="text-xs text-slate-500">Official serial key will be registered to this email</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name *"
                required
                value={studentInfo.fullName}
                onChange={e => setStudentInfo({ ...studentInfo, fullName: e.target.value })}
                placeholder="e.g. Rahul Sharma"
              />

              <Input
                label="Email Address (For Serial Key & Links) *"
                type="email"
                required
                value={studentInfo.email}
                onChange={e => setStudentInfo({ ...studentInfo, email: e.target.value })}
                placeholder="rahul.sharma@example.com"
              />

              <Input
                label="Mobile Number (For WhatsApp Updates & OTP) *"
                type="tel"
                required
                value={studentInfo.mobile}
                onChange={e => setStudentInfo({ ...studentInfo, mobile: e.target.value })}
                placeholder="+91 98765 43210"
              />

              <Input
                label="Target Exam Attempt *"
                required
                value={studentInfo.attempt}
                onChange={e => setStudentInfo({ ...studentInfo, attempt: e.target.value })}
                placeholder="e.g. May 2026"
              />
            </div>
          </div>

          {/* Section 2: Shipping Address */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-xs">
            <div className="flex items-center space-x-2.5 border-b border-slate-100 pb-3">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900">
                  2. Shipping Address for Physical Study Material
                </h3>
                <p className="text-xs text-slate-500">Books are dispatched via express courier with live AWB tracking</p>
              </div>
            </div>

            <div className="space-y-4">
              <Input
                label="Complete Street Address *"
                required
                value={shippingAddress.address}
                onChange={e => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                placeholder="Flat / House No., Building Name, Street"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Landmark (Optional)"
                  value={shippingAddress.landmark || ''}
                  onChange={e => setShippingAddress({ ...shippingAddress, landmark: e.target.value })}
                  placeholder="Near Metro / Landmark"
                />

                <Input
                  label="PIN Code *"
                  required
                  value={shippingAddress.pinCode}
                  onChange={e => setShippingAddress({ ...shippingAddress, pinCode: e.target.value })}
                  placeholder="e.g. 110092"
                />

                <Input
                  label="City *"
                  required
                  value={shippingAddress.city}
                  onChange={e => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                  placeholder="New Delhi"
                />

                <Input
                  label="State *"
                  required
                  value={shippingAddress.state}
                  onChange={e => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                  placeholder="Delhi"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Instant UPI Payment & UTR Submission */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl border border-indigo-900/40">
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-white">
                  3. Instant UPI QR Payment & Verification
                </h3>
                <p className="text-xs text-slate-300">0% transaction fees • Verified instant partner checkout</p>
              </div>
            </div>

            {/* Total to pay highlighted banner */}
            <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block font-medium">Final Amount to Pay:</span>
                <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-sans tracking-tight">
                  ₹{totalPartnerPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full border border-emerald-400/30">
                Authorized Partner Price
              </span>
            </div>

            {/* Quick UPI App Tabs */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                Select UPI App / Scan QR:
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'gpay', name: 'Google Pay' },
                  { id: 'phonepe', name: 'PhonePe' },
                  { id: 'paytm', name: 'Paytm' },
                  { id: 'qr', name: 'Any UPI App' }
                ].map(app => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedUpiApp(app.id as any)}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-1.5 ${
                      selectedUpiApp === app.id
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>{app.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* QR Code & VPA Display */}
            <div className="bg-white text-slate-900 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-6">
              {/* Dynamic QR Display */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 shrink-0 text-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=upi://pay?pa=${merchantUpiId}&pn=CA%20Course%20Hub&am=${totalPartnerPrice}&cu=INR`}
                  alt="UPI QR Code"
                  className="w-32 h-32 mx-auto rounded-lg"
                />
                <span className="text-[10px] text-slate-500 font-bold block mt-1.5">Scan with any UPI App</span>
              </div>

              <div className="space-y-3 flex-1 text-left">
                <div className="space-y-1">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">
                    Merchant UPI VPA ID
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                      {merchantUpiId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer text-xs font-semibold flex items-center space-x-1"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <p className="font-medium">1. Scan QR code or copy UPI ID.</p>
                  <p className="font-medium">2. Pay exact amount: <strong>₹{totalPartnerPrice.toLocaleString('en-IN')}</strong></p>
                  <p className="font-medium">3. Enter 12-digit UTR / Transaction Ref below.</p>
                </div>
              </div>
            </div>

            {/* UTR Input Field */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-200 block">
                12-Digit UPI Transaction UTR / Ref Number (Optional for Demo)
              </label>
              <input
                type="text"
                value={utrNumber}
                onChange={e => setUtrNumber(e.target.value)}
                placeholder="e.g. 402819842109 or leave empty for auto-mock"
                className="w-full bg-slate-800/90 text-white placeholder:text-slate-500 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-emerald-400 focus:outline-none font-mono"
              />
              <span className="text-[11px] text-slate-400 block">
                In demo sandbox mode, order will auto-confirm instantly if UTR is submitted or generated.
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT 1 COL: ORDER SUMMARY & FINAL CONFIRM */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-6 shadow-xs sticky top-24">
            <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
              Order Summary ({checkoutItems.length} {checkoutItems.length === 1 ? 'Item' : 'Items'})
            </h3>

            {/* Items list */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {checkoutItems.map((item, idx) => (
                <div key={item.itemId || `checkout-item-${idx}-${item.title}`} className="bg-slate-50 p-3 rounded-2xl border border-slate-100 space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-slate-900 line-clamp-1 flex-1 pr-2">{item.title}</span>
                    <span className="font-bold text-xs text-slate-900 shrink-0">
                      ₹{item.partnerPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Faculty: <strong>{item.facultyName}</strong> • {item.mode}
                  </p>
                </div>
              ))}
            </div>

            {/* Financial calculation */}
            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Total Batch MRP:</span>
                <span className="line-through">₹{totalMrp.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Institutional Partner Discount:</span>
                <span>-₹{totalSavings.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Study Kit Courier Shipping:</span>
                <span className="text-emerald-700 font-bold">FREE</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Processing Fee:</span>
                <span className="text-emerald-700 font-bold">₹0 (Free UPI)</span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-serif font-bold text-sm text-slate-900">Total Payable:</span>
                <span className="text-2xl font-black text-slate-900 font-sans">
                  ₹{totalPartnerPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="gradient"
              size="lg"
              isLoading={isSubmitting}
              className="w-full text-sm font-extrabold shadow-lg shadow-indigo-600/30"
              rightIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Confirm & Submit Payment
            </Button>

            <div className="space-y-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Instant serial key provisioned upon confirmation</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Lock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>End-to-end encrypted order fulfillment</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
