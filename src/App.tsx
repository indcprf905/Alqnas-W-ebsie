/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  ShieldCheck, 
  Trophy, 
  Headphones, 
  CheckCircle2, 
  ArrowRight,
  Bitcoin,
  Coins,
  X,
  Loader2,
  Copy,
  ExternalLink,
  AlertCircle,
  Clock
} from 'lucide-react';
import { createPayment, checkPaymentStatus, PaymentResponse } from './services/paymentService';

// --- Types ---
interface PricingPlan {
  duration: string;
  price: number;
}

interface Product {
  id: string;
  title: string;
  plans: PricingPlan[];
  color: string;
}

// --- Data ---
const FEATURES = [
  {
    title: "تنفيذ فائق السرعة",
    description: "تنفيذ صفقات فوري على منصة MT5 لضمان أفضل سعر دخول.",
    icon: Zap
  },
  {
    title: "إدارة مخاطر متقدمة",
    description: "حماية متكاملة من التراجع اليومي (Daily Drawdown) لضمان أمان حسابك.",
    icon: ShieldCheck
  },
  {
    title: "متوافق مع شركات التمويل",
    description: "مصمم خصيصاً لاجتياز تحديات شركات التمويل (Prop Firms) بنجاح.",
    icon: Trophy
  },
  {
    title: "دعم فني متواصل",
    description: "فريق دعم متخصص متاح لمساعدتك في الإعداد والمتابعة المستمرة.",
    icon: Headphones
  }
];

const PRODUCTS: Product[] = [
  {
    id: "bot",
    title: "بوت القناص برو (BOOT ALQNAS PRO)",
    color: "from-primary to-emerald-500",
    plans: [
      { duration: "اشتراك شهر", price: 70 },
      { duration: "اشتراك شهرين", price: 130 },
      { duration: "اشتراك 3 أشهر", price: 180 }
    ]
  },
  {
    id: "signals",
    title: "VIP قناة التوصيات (Forex Signals)",
    color: "from-secondary to-blue-500",
    plans: [
      { duration: "اشتراك شهر", price: 49 },
      { duration: "اشتراك شهرين", price: 99 },
      { duration: "اشتراك 3 أشهر", price: 150 }
    ]
  }
];

// --- Components ---

const PaymentModal = ({ 
  isOpen, 
  onClose, 
  onSuccess,
  plan, 
  product 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSuccess: () => void;
  plan: PricingPlan | null; 
  product: Product | null;
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentResponse | null>(null);
  const [currency, setCurrency] = useState<'btc' | 'usdttrc20'>('usdttrc20');
  const [status, setStatus] = useState<string>('waiting');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (paymentData && (status === 'waiting' || status === 'confirming' || status === 'partially_paid')) {
      interval = setInterval(async () => {
        const updatedStatus = await checkPaymentStatus(paymentData.payment_id);
        if (updatedStatus) {
          setStatus(updatedStatus.payment_status);
        }
      }, 10000); // Poll every 10 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [paymentData, status]);

  const handlePayment = async () => {
    if (!plan || !product) return;
    setLoading(true);
    setError(null);
    const result = await createPayment({
      amount: plan.price,
      currency: 'USD',
      pay_currency: currency as any,
      order_id: `${product.id}_${Date.now()}`,
      order_description: `${product.title} - ${plan.duration}`
    });
    
    if (result) {
      setPaymentData(result);
    } else {
      setError('فشل في إنشاء طلب الدفع. يرجى التأكد من إعداد مفتاح API بشكل صحيح.');
    }
    setLoading(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast here
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg glass-card p-8 bg-slate-900"
          dir="rtl"
        >
          <button onClick={onClose} className="absolute top-4 left-4 p-2 hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>

          {!paymentData ? (
            <>
              <h3 className="text-2xl font-bold mb-2">تأكيد الطلب</h3>
              <p className="text-slate-400 mb-8">{product?.title} - {plan?.duration}</p>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-3">اختر عملة الدفع</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setCurrency('usdttrc20')}
                      className={`p-4 rounded-xl border flex items-center justify-center gap-3 transition-all ${
                        currency === 'usdttrc20' ? 'border-primary bg-primary/10 text-primary' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <Coins className="w-5 h-5" />
                      USDT (TRC20)
                    </button>
                    <button
                      onClick={() => setCurrency('btc')}
                      className={`p-4 rounded-xl border flex items-center justify-center gap-3 transition-all ${
                        currency === 'btc' ? 'border-primary bg-primary/10 text-primary' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <Bitcoin className="w-5 h-5" />
                      Bitcoin
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    {error}
                  </div>
                )}

                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-400">المبلغ الإجمالي</span>
                    <span className="text-2xl font-bold text-primary">${plan?.price}</span>
                  </div>
                </div>

                <button
                  onClick={handlePayment}
                  disabled={loading}
                  className="w-full btn-primary flex items-center justify-center gap-3"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'إنشاء عنوان الدفع'}
                </button>
              </div>
            </>
          ) : (
            <div className="text-center">
              {status === 'finished' ? (
                <div className="py-8">
                  <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">تم الدفع بنجاح!</h3>
                  <p className="text-slate-400 mb-8">تم تفعيل اشتراكك بنجاح. يمكنك الآن الوصول إلى جميع المميزات.</p>
                  <button 
                    onClick={onSuccess}
                    className="w-full btn-primary"
                  >
                    بدء الاستخدام
                  </button>
                </div>
              ) : status === 'failed' || status === 'expired' ? (
                <div className="py-8">
                  <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-10 h-10 text-red-500" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">فشل الطلب</h3>
                  <p className="text-slate-400 mb-8">انتهت صلاحية الطلب أو حدث خطأ ما. يرجى المحاولة مرة أخرى.</p>
                  <button 
                    onClick={() => setPaymentData(null)}
                    className="w-full btn-primary"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    {status === 'confirming' ? (
                      <Clock className="w-10 h-10 text-primary animate-pulse" />
                    ) : (
                      <Bitcoin className="w-10 h-10 text-primary" />
                    )}
                  </div>
                  <h3 className="text-2xl font-bold mb-2">
                    {status === 'confirming' ? 'جاري تأكيد الدفع' : 'بانتظار الدفع'}
                  </h3>
                  <p className="text-slate-400 mb-8">
                    {status === 'confirming' 
                      ? 'تم رصد العملية على الشبكة، بانتظار التأكيدات النهائية.' 
                      : 'يرجى إرسال المبلغ المحدد إلى العنوان أدناه'}
                  </p>

                  <div className="space-y-6 text-right">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <label className="block text-xs text-slate-500 mb-1">المبلغ المطلوب ({paymentData.pay_currency.toUpperCase()})</label>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-lg font-bold">{paymentData.pay_amount}</span>
                        <button onClick={() => copyToClipboard(paymentData.pay_amount.toString())} className="p-2 hover:bg-white/10 rounded-lg">
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <label className="block text-xs text-slate-500 mb-1">عنوان المحفظة</label>
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-sm break-all text-slate-300">{paymentData.pay_address}</span>
                        <button onClick={() => copyToClipboard(paymentData.pay_address)} className="p-2 hover:bg-white/10 rounded-lg shrink-0">
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {status === 'confirming' 
                          ? 'جاري التحقق من التأكيدات...' 
                          : 'سيتم تفعيل اشتراكك تلقائياً فور تأكيد الشبكة للعملية.'}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const Hero = () => (
  <section className="relative pt-32 pb-20 overflow-hidden">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 blur-[120px] rounded-full" />
    </div>
    
    <div className="container mx-auto px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
          توقف عن التخمين.. <span className="gradient-text">واقتنص الفرص!</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
          نظام تداول آلي متطور مصمم خصيصاً لمنصة MetaTrader 5، يدمج بين التحليل الدقيق وإدارة المخاطر الصارمة لتحقيق أهدافك في سوق الفوركس والذهب. انضم الآن وادفع بأمان عبر العملات الرقمية.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a href="#pricing" className="btn-primary flex items-center gap-2">
            اختر باقتك الآن
            <ArrowRight className="w-5 h-5 rotate-180" />
          </a>
          <a href="#features" className="btn-outline">
            اكتشف المميزات
          </a>
        </div>
      </motion.div>
    </div>
  </section>
);

const Features = () => (
  <section id="features" className="py-20 bg-slate-900/50">
    <div className="container mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {FEATURES.map((feature, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-8 hover:bg-white/10 transition-colors group"
          >
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <feature.icon className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
            <p className="text-slate-400 leading-relaxed">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const Pricing = ({ onSelectPlan }: { onSelectPlan: (product: Product, plan: PricingPlan) => void }) => (
  <section id="pricing" className="py-20">
    <div className="container mx-auto px-6">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-4">خطط الأسعار والاشتراك</h2>
        <p className="text-slate-400">اختر الباقة المناسبة لاحتياجاتك وابدأ التداول باحترافية</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
        {PRODUCTS.map((product, pIdx) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: pIdx * 0.2 }}
            className="glass-card overflow-hidden flex flex-col"
          >
            <div className={`p-8 bg-gradient-to-br ${product.color}`}>
              <h3 className="text-2xl font-bold text-slate-950">{product.title}</h3>
            </div>
            
            <div className="p-8 flex-grow">
              <div className="space-y-4 mb-8">
                {product.plans.map((plan, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/20 transition-colors">
                    <span className="font-medium">{plan.duration}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-primary">${plan.price}</span>
                      <button 
                        onClick={() => onSelectPlan(product, plan)}
                        className="px-4 py-2 rounded-lg bg-primary text-slate-950 text-sm font-bold hover:scale-105 transition-transform"
                      >
                        شراء
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  <span>تفعيل فوري بعد الدفع</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  <span>دعم فني 24/7</span>
                </div>
              </div>

              <div className="w-full py-4 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-sm font-medium flex items-center justify-center gap-3">
                <div className="flex gap-1">
                  <Bitcoin className="w-4 h-4 text-orange-500" />
                  <Coins className="w-4 h-4 text-blue-500" />
                </div>
                الدفع حصري عبر BTC/USDT
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="py-20 border-t border-white/10 bg-slate-950">
    <div className="container mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
        <div>
          <h4 className="text-lg font-bold mb-6 text-primary">إخلاء المسؤولية المالية</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            المنتجات أدوات مساعدة وليست نصيحة استثمارية. تداول الفوركس والذهب عالي المخاطر والأداء السابق لا يضمن النتائج المستقبلية.
          </p>
        </div>
        <div>
          <h4 className="text-lg font-bold mb-6 text-primary">سياسة الدفع والاسترجاع</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            الدفع حصري عبر العملات الرقمية (BTC/USDT). جميع المبيعات نهائية ولا توجد سياسة استرداد نقدي (No Refunds) نظراً لطبيعة المنتجات الرقمية ومدفوعات البلوك تشين.
          </p>
        </div>
        <div>
          <h4 className="text-lg font-bold mb-6 text-primary">الملكية الفكرية</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            يُمنع منعاً باتاً إعادة بيع البوت، تأجيره، أو تفكيك الكود البرمجي الخاص به. جميع الحقوق محفوظة لـ BOOT ALQNAS PRO.
          </p>
        </div>
        <div>
          <h4 className="text-lg font-bold mb-6 text-primary">شركات التمويل</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            نحن لا نضمن اجتياز تحديات التمويل، وغير مسؤولين عن إغلاق الحسابات بسبب قوانين الشركات أو الانزلاقات السعرية أو مشاكل الخوادم (VPS).
          </p>
        </div>
      </div>
      
      <div className="pt-8 border-t border-white/5 text-center text-slate-500 text-sm">
        <p>© {new Date().getFullYear()} BOOT ALQNAS PRO. جميع الحقوق محفوظة.</p>
      </div>
    </div>
  </footer>
);

export default function App() {
  const [selectedPlan, setSelectedPlan] = useState<{ product: Product; plan: PricingPlan } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSelectPlan = useCallback((product: Product, plan: PricingPlan) => {
    setSelectedPlan({ product, plan });
    setIsModalOpen(true);
  }, []);

  const handlePaymentSuccess = () => {
    setIsModalOpen(false);
    setIsSuccess(true);
  };

  return (
    <div dir="rtl" className="min-h-screen font-sans">
      {/* Success View */}
      {isSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md w-full bg-slate-900 border border-white/10 rounded-3xl p-8 text-center"
          >
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-3xl font-bold mb-4">أهلاً بك في {selectedPlan?.product.title}!</h2>
            <p className="text-slate-400 mb-8">
              تم تفعيل اشتراكك بنجاح. يمكنك الآن البدء في استخدام جميع أدواتنا المتقدمة.
            </p>
            <button 
              onClick={() => setIsSuccess(false)}
              className="w-full btn-primary"
            >
              دخول لوحة التحكم
            </button>
          </motion.div>
        </div>
      )}

      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-bottom border-white/5">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="text-2xl font-black tracking-tighter">
            <span className="text-primary">ALQNAS</span> PRO
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-primary transition-colors">المميزات</a>
            <a href="#pricing" className="hover:text-primary transition-colors">الأسعار</a>
            <a href="#pricing" className="px-5 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">ابدأ الآن</a>
          </div>
        </div>
      </nav>

      <main>
        <Hero />
        <Features />
        <Pricing onSelectPlan={handleSelectPlan} />
      </main>

      <Footer />

      <PaymentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handlePaymentSuccess}
        plan={selectedPlan?.plan || null} 
        product={selectedPlan?.product || null} 
      />
    </div>
  );
}
