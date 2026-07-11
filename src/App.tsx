import { useState, useEffect } from "react";
import {
  Scissors, Sparkles, Wand2, Gem, Droplet, Search, MapPin, Star, Clock,
  Calendar, User, Home, ArrowRight, Check, X, Plus, Trash2, LogOut,
  Phone, ChevronLeft, Store, ClipboardList, Settings2
} from "lucide-react";

/* ---------------------------------------------------------
   DESIGN TOKENS
   Palette: warm stone background, deep teal (trust / calm),
   brass (premium / CTA), near-black ink for text.
   Chosen to read as professional and gender-neutral rather
   than skewing feminine or masculine, per the brief.
---------------------------------------------------------- */
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap');
    .nb-app, .nb-app * { font-family: 'Vazirmatn', sans-serif; box-sizing: border-box; }
    .nb-app {
      --ink:#221E1A; --ink-soft:#726B60; --bg:#F6F4F0; --surface:#FFFFFF; --line:#E7E1D8;
      --teal:#14555A; --teal-dark:#0E3F43; --teal-tint:#E4EEEC;
      --brass:#C9974B; --brass-dark:#A87834; --brass-tint:#F8EEDC;
      --danger:#C0392B; --danger-tint:#F8E4E1;
      color: var(--ink);
    }
    .nb-scrollx { -ms-overflow-style:none; scrollbar-width:none; }
    .nb-scrollx::-webkit-scrollbar { display:none; }
    .nb-ticket { position:relative; background:var(--surface); border-radius:1.25rem; overflow:hidden;
      box-shadow: 0 1px 2px rgba(30,25,15,0.06), 0 10px 24px -16px rgba(30,25,15,0.28); }
    .nb-strip { position:relative; margin:0 -1.1rem; padding:0.85rem 1.1rem 0; border-top:1px dashed var(--line); }
    .nb-strip::before, .nb-strip::after { content:''; position:absolute; top:-10px; width:20px; height:20px;
      border-radius:9999px; background:var(--bg); }
    .nb-strip::before { left:-10px; }
    .nb-strip::after { right:-10px; }
    .nb-tap { transition: transform .12s ease, opacity .12s ease; }
    .nb-tap:active { transform: scale(0.97); opacity:0.9; }
    @keyframes nbToast { from{ opacity:0; transform:translate(-50%,12px);} to{ opacity:1; transform:translate(-50%,0);} }
  `}</style>
);

/* ---------------------------------------------------------
   MOCK DATA
   In production this comes from the API / database. Dates are
   kept in Gregorian ISO form for simplicity of this prototype;
   a production build should localize to the Jalali calendar
   (e.g. via a library such as jalaali-js) for date display.
---------------------------------------------------------- */
const CATEGORIES = [
  { id: "women_salon", label: "آرایشگاه زنانه", icon: Sparkles, grad: "linear-gradient(135deg,#1B6A70,#0E3F43)" },
  { id: "men_barber", label: "سلمانی مردانه", icon: Scissors, grad: "linear-gradient(135deg,#3A332C,#1C1815)" },
  { id: "makeup", label: "میکاپ آرتیست", icon: Wand2, grad: "linear-gradient(135deg,#7C5382,#4C3050)" },
  { id: "nails", label: "ناخن‌کار", icon: Gem, grad: "linear-gradient(135deg,#D4A45F,#A87834)" },
  { id: "skincare", label: "پوست و مو", icon: Droplet, grad: "linear-gradient(135deg,#3E5A6C,#22323D)" },
];

const catMeta = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];

const INITIAL_SALONS = [
  { id: "s1", name: "سالن زیبایی مهتاب", category: "women_salon", city: "تهران", address: "خیابان ولیعصر، بالاتر از پارک ملت", rating: 4.8, reviews: 212, openDays: [0,1,2,3,4,6],
    services: [
      { id: "sv1", name: "کوتاهی و مدل مو", duration: 45, price: 350000 },
      { id: "sv2", name: "رنگ مو ریشه", duration: 90, price: 850000 },
      { id: "sv3", name: "میکاپ عروس", duration: 120, price: 2500000 },
    ]},
  { id: "s2", name: "سلمانی برادران رستمی", category: "men_barber", city: "تهران", address: "میدان تجریش، کوچه دوم", rating: 4.6, reviews: 340, openDays: [0,1,2,3,4,6],
    services: [
      { id: "sv4", name: "اصلاح مو و ریش", duration: 30, price: 150000 },
      { id: "sv5", name: "پیرایش کامل + فیشیال", duration: 60, price: 320000 },
    ]},
  { id: "s3", name: "استودیو میکاپ الناز", category: "makeup", city: "اصفهان", address: "خیابان چهارباغ بالا", rating: 4.9, reviews: 98, openDays: [1,2,3,4,6],
    services: [
      { id: "sv6", name: "میکاپ مجلسی", duration: 60, price: 900000 },
      { id: "sv7", name: "میکاپ عروس + شینیون", duration: 150, price: 3200000 },
    ]},
  { id: "s4", name: "ناخن‌کده رزا", category: "nails", city: "مشهد", address: "بلوار وکیل‌آباد", rating: 4.7, reviews: 154, openDays: [0,1,2,3,4,6],
    services: [
      { id: "sv8", name: "کاشت ناخن ژلیش", duration: 75, price: 480000 },
      { id: "sv9", name: "مانیکور و پدیکور", duration: 50, price: 280000 },
    ]},
  { id: "s5", name: "کلینیک پوست و مو آفتاب", category: "skincare", city: "شیراز", address: "خیابان زند", rating: 4.5, reviews: 76, openDays: [0,1,2,3,4],
    services: [
      { id: "sv10", name: "مشاوره و تشخیص پوست", duration: 30, price: 250000 },
      { id: "sv11", name: "لیزر موهای زائد (ناحیه کوچک)", duration: 20, price: 400000 },
    ]},
  { id: "s6", name: "سالن زیبایی ترمه", category: "women_salon", city: "کرج", address: "میدان طالقانی", rating: 4.4, reviews: 61, openDays: [0,1,2,3,4,6],
    services: [
      { id: "sv12", name: "کوتاهی مو", duration: 30, price: 220000 },
      { id: "sv13", name: "براشینگ", duration: 40, price: 260000 },
    ]},
];

const toKey = (d) => d.toISOString().slice(0, 10);
const todayPlus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return toKey(d); };

const INITIAL_BOOKINGS = [
  { id: "b1", salonId: "s1", serviceId: "sv1", date: todayPlus(1), time: "11:00", status: "تایید شده", customerName: "مهمان دمو" },
  { id: "b2", salonId: "s1", serviceId: "sv2", date: todayPlus(3), time: "16:30", status: "در انتظار تایید", customerName: "مهمان دمو" },
];

const PERSIAN_WEEKDAYS = ["یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه","شنبه"];

const TIME_SLOTS = (() => {
  const out = [];
  for (let h = 9; h <= 19; h++) {
    out.push(`${String(h).padStart(2,"0")}:00`);
    if (h !== 19) out.push(`${String(h).padStart(2,"0")}:30`);
  }
  return out;
})();

const nextDays = (count = 7) => {
  const days = [];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({ key: toKey(d), weekday: PERSIAN_WEEKDAYS[d.getDay()], dayNum: d.getDate(), dow: d.getDay() });
  }
  return days;
};

const fmtPrice = (n) => n.toLocaleString("fa-IR") + " تومان";

/* ---------------------------------------------------------
   SMALL UI PRIMITIVES
---------------------------------------------------------- */
const PrimaryButton = ({ children, onClick, disabled, className = "", type = "button" }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`nb-tap w-full rounded-2xl py-3.5 text-[15px] font-bold text-white disabled:opacity-40 ${className}`}
    style={{ background: disabled ? "#B9AE9C" : "var(--teal)" }}
  >
    {children}
  </button>
);

const SecondaryButton = ({ children, onClick, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    className={`nb-tap w-full rounded-2xl py-3.5 text-[15px] font-bold border-2 ${className}`}
    style={{ borderColor: "var(--teal)", color: "var(--teal)" }}
  >
    {children}
  </button>
);

const Chip = ({ active, onClick, children, icon: Icon }) => (
  <button
    onClick={onClick}
    className="nb-tap shrink-0 flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold"
    style={active
      ? { background: "var(--teal)", color: "#fff" }
      : { background: "var(--surface)", color: "var(--ink-soft)", border: "1px solid var(--line)" }}
  >
    {Icon && <Icon className="w-3.5 h-3.5" />}
    {children}
  </button>
);

const StatusBadge = ({ status }) => {
  const map = {
    "تایید شده": { bg: "var(--teal-tint)", c: "var(--teal-dark)" },
    "در انتظار تایید": { bg: "var(--brass-tint)", c: "var(--brass-dark)" },
    "لغو شده": { bg: "var(--danger-tint)", c: "var(--danger)" },
  };
  const s = map[status] || map["در انتظار تایید"];
  return (
    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: s.bg, color: s.c }}>
      {status}
    </span>
  );
};

const RatingLine = ({ rating, reviews }) => (
  <span className="flex items-center gap-1 text-[12px] text-[var(--ink-soft)]">
    <Star className="w-3.5 h-3.5" style={{ color: "var(--brass)", fill: "var(--brass)" }} />
    <span className="font-bold" style={{ color: "var(--ink)" }}>{rating}</span>
    <span>({reviews.toLocaleString("fa-IR")})</span>
  </span>
);

const TopBar = ({ title, onBack, right }) => (
  <div className="sticky top-0 md:top-16 z-20 flex items-center justify-between px-4 md:px-12 py-3.5 md:py-5 md:max-w-6xl md:mx-auto md:w-full" style={{ background: "var(--bg)" }}>
    <div className="flex items-center gap-2 min-w-0">
      {onBack && (
        <button onClick={onBack} className="nb-tap w-9 h-9 md:hidden flex items-center justify-center rounded-full" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
      <h1 className="text-[16px] md:text-[22px] font-extrabold truncate">{title}</h1>
    </div>
    {right}
  </div>
);

const EmptyState = ({ icon: Icon, title, subtitle }) => (
  <div className="flex flex-col items-center text-center gap-2 py-14 px-6">
    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-1" style={{ background: "var(--teal-tint)" }}>
      <Icon className="w-6 h-6" style={{ color: "var(--teal)" }} />
    </div>
    <p className="font-bold text-[14px]">{title}</p>
    {subtitle && <p className="text-[12.5px]" style={{ color: "var(--ink-soft)" }}>{subtitle}</p>}
  </div>
);

/* ---------------------------------------------------------
   CARDS
---------------------------------------------------------- */
const SalonBanner = ({ salon, height = "h-28" }) => {
  const meta = catMeta(salon.category);
  const Icon = meta.icon;
  return (
    <div className={`relative ${height} flex items-center justify-center overflow-hidden`} style={{ background: meta.grad }}>
      <Icon className="w-9 h-9 opacity-90" style={{ color: "#fff" }} />
      <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
      <div className="absolute -top-8 -right-4 w-20 h-20 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
    </div>
  );
};

const SalonCard = ({ salon, onClick }) => {
  const meta = catMeta(salon.category);
  return (
    <button onClick={onClick} className="nb-tap nb-ticket text-right w-full shrink-0">
      <SalonBanner salon={salon} />
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-extrabold text-[14.5px] truncate">{salon.name}</h3>
          <RatingLine rating={salon.rating} reviews={salon.reviews} />
        </div>
        <div className="flex items-center gap-3 mt-1.5 text-[12px]" style={{ color: "var(--ink-soft)" }}>
          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{salon.city}</span>
          <span>{meta.label}</span>
        </div>
      </div>
    </button>
  );
};

const ServiceCard = ({ service, onSelect }) => (
  <div className="nb-ticket p-4">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h4 className="font-bold text-[14px]">{service.name}</h4>
        <span className="flex items-center gap-1 text-[12px] mt-1" style={{ color: "var(--ink-soft)" }}>
          <Clock className="w-3.5 h-3.5" /> {service.duration} دقیقه
        </span>
      </div>
      <span className="font-extrabold text-[14px] whitespace-nowrap" style={{ color: "var(--teal)" }}>{fmtPrice(service.price)}</span>
    </div>
    <div className="nb-strip mt-3 pt-3 flex items-center justify-between">
      <span className="text-[11.5px]" style={{ color: "var(--ink-soft)" }}>زمان‌های آزاد این هفته موجود است</span>
      <button onClick={onSelect} className="nb-tap text-[12.5px] font-bold px-3.5 py-1.5 rounded-full text-white" style={{ background: "var(--brass-dark)" }}>
        انتخاب و رزرو
      </button>
    </div>
  </div>
);

const BookingCard = ({ booking, salon, service, action }) => (
  <div className="nb-ticket p-4">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <h4 className="font-bold text-[14px] truncate">{salon ? salon.name : "سالن حذف‌شده"}</h4>
        <p className="text-[12.5px] mt-0.5" style={{ color: "var(--ink-soft)" }}>{service ? service.name : "-"}</p>
      </div>
      <StatusBadge status={booking.status} />
    </div>
    <div className="nb-strip mt-3 pt-3 flex items-center justify-between">
      <span className="flex items-center gap-3 text-[12px]" style={{ color: "var(--ink-soft)" }}>
        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{booking.date.slice(5)}</span>
        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{booking.time}</span>
      </span>
      {action}
    </div>
  </div>
);

/* ---------------------------------------------------------
   BOTTOM NAV
---------------------------------------------------------- */
const NAV_ITEMS = [
  { key: "landing", label: "خانه", icon: Home },
  { key: "browse", label: "جستجو", icon: Search },
  { key: "bookings", label: "نوبت‌ها", icon: Calendar },
  { key: "account", label: "حساب من", icon: User },
];

const BottomNav = ({ activeKey, onSelect }) => (
  <div className="sticky bottom-0 left-0 right-0 flex items-stretch justify-around px-2 pt-2 pb-3 z-30" style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}>
    {NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const active = item.key === activeKey;
      return (
        <button key={item.key} onClick={() => onSelect(item.key)} className="nb-tap flex flex-col items-center gap-1 px-3 py-1">
          <Icon className="w-5 h-5" style={{ color: active ? "var(--teal)" : "var(--ink-soft)" }} />
          <span className="text-[10.5px] font-semibold" style={{ color: active ? "var(--teal)" : "var(--ink-soft)" }}>{item.label}</span>
        </button>
      );
    })}
  </div>
);

/* ---------------------------------------------------------
   MAIN APP
---------------------------------------------------------- */
export default function BeautyBookingApp() {
  const [view, setView] = useState("landing");
  const [user, setUser] = useState(null);
  const [salons, setSalons] = useState(INITIAL_SALONS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [activeSalonId, setActiveSalonId] = useState(null);
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [pendingBooking, setPendingBooking] = useState(false);

  const [authMode, setAuthMode] = useState("login");
  const [authRole, setAuthRole] = useState("customer");
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [bizName, setBizName] = useState("");
  const [bizCategory, setBizCategory] = useState("women_salon");
  const [bizCity, setBizCity] = useState("");

  const [ownerTab, setOwnerTab] = useState("appointments");
  const [newSvcName, setNewSvcName] = useState("");
  const [newSvcDuration, setNewSvcDuration] = useState("30");
  const [newSvcPrice, setNewSvcPrice] = useState("");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const goTo = (v) => { setView(v); window?.scrollTo?.(0, 0); };

  const openSalon = (id) => {
    setActiveSalonId(id);
    setBookingStep(1);
    setSelectedServiceId(null);
    setSelectedDate(null);
    setSelectedTime(null);
    goTo("salon");
  };

  const activeSalon = salons.find((s) => s.id === activeSalonId) || null;
  const activeService = activeSalon?.services.find((sv) => sv.id === selectedServiceId) || null;

  const filteredSalons = salons.filter((s) => {
    const matchCat = categoryFilter === "all" || s.category === categoryFilter;
    const q = searchQuery.trim();
    const matchQuery = !q || s.name.includes(q) || s.city.includes(q) || catMeta(s.category).label.includes(q);
    return matchCat && matchQuery;
  });

  const isSlotBooked = (salonId, date, time) =>
    bookings.some((b) => b.salonId === salonId && b.date === date && b.time === time && b.status !== "لغو شده");

  const startBookingFor = (serviceId) => {
    setSelectedServiceId(serviceId);
    setBookingStep(2);
  };

  const confirmBooking = () => {
    if (!user) {
      setPendingBooking(true);
      setAuthRole("customer");
      goTo("auth");
      return;
    }
    const newBooking = {
      id: "b" + Date.now(),
      salonId: activeSalon.id,
      serviceId: activeService.id,
      date: selectedDate,
      time: selectedTime,
      status: "در انتظار تایید",
      customerName: user.name,
    };
    setBookings((prev) => [newBooking, ...prev]);
    setToast("نوبت شما با موفقیت ثبت شد ✅");
    setBookingStep(1);
    setSelectedServiceId(null);
    setSelectedDate(null);
    setSelectedTime(null);
    goTo("customerDash");
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!nameInput.trim() || !phoneInput.trim()) return;

    let managedSalonId = null;
    if (authRole === "owner") {
      if (authMode === "register") {
        const id = "sOwner" + Date.now();
        const newSalon = {
          id, name: bizName.trim() || "کسب‌وکار من", category: bizCategory,
          city: bizCity.trim() || "تهران", address: "", rating: 5.0, reviews: 0,
          openDays: [0,1,2,3,4,6], services: [],
        };
        setSalons((prev) => [...prev, newSalon]);
        managedSalonId = id;
      } else {
        managedSalonId = "s1";
      }
    }

    const newUser = { name: nameInput.trim(), phone: phoneInput.trim(), role: authRole, managedSalonId };
    setUser(newUser);
    setToast(authMode === "login" ? `خوش آمدید، ${newUser.name} 👋` : "ثبت‌نام با موفقیت انجام شد 🎉");
    setNameInput(""); setPhoneInput(""); setBizName(""); setBizCity("");

    if (pendingBooking && authRole === "customer") {
      setPendingBooking(false);
      setBookingStep(3);
      goTo("salon");
    } else {
      goTo(authRole === "owner" ? "ownerDash" : "customerDash");
    }
  };

  const logout = () => { setUser(null); goTo("landing"); };

  const cancelBooking = (id) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: "لغو شده" } : b)));
    setToast("نوبت لغو شد");
  };

  const setBookingStatus = (id, status) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    setToast(status === "تایید شده" ? "نوبت تایید شد" : "نوبت رد شد");
  };

  const ownerSalon = user?.role === "owner" ? salons.find((s) => s.id === user.managedSalonId) : null;

  const addService = () => {
    if (!newSvcName.trim() || !ownerSalon) return;
    const svc = { id: "sv" + Date.now(), name: newSvcName.trim(), duration: Number(newSvcDuration) || 30, price: Number(newSvcPrice) || 0 };
    setSalons((prev) => prev.map((s) => (s.id === ownerSalon.id ? { ...s, services: [...s.services, svc] } : s)));
    setNewSvcName(""); setNewSvcDuration("30"); setNewSvcPrice("");
    setToast("خدمت جدید اضافه شد");
  };

  const deleteService = (svcId) => {
    setSalons((prev) => prev.map((s) => (s.id === ownerSalon.id ? { ...s, services: s.services.filter((sv) => sv.id !== svcId) } : s)));
  };

  const toggleOpenDay = (dow) => {
    setSalons((prev) => prev.map((s) => {
      if (s.id !== ownerSalon.id) return s;
      const has = s.openDays.includes(dow);
      return { ...s, openDays: has ? s.openDays.filter((d) => d !== dow) : [...s.openDays, dow].sort() };
    }));
  };

  const activeNav = view === "landing" ? "landing"
    : (view === "browse" || view === "salon") ? "browse"
    : (view === "customerDash" || view === "ownerDash") ? "bookings"
    : null;

  const onNavSelect = (key) => {
    if (key === "landing") return goTo("landing");
    if (key === "browse") return goTo("browse");
    if (key === "bookings" || key === "account") {
      if (!user) return goTo("auth");
      return goTo(user.role === "owner" ? "ownerDash" : "customerDash");
    }
  };

  /* ---------------- VIEWS ---------------- */

  const LandingView = () => (
    <div>
      <div className="relative overflow-hidden md:rounded-3xl md:mx-8 lg:mx-12 md:mt-8">
        <div className="px-5 pt-5 pb-9 md:px-14 md:py-16 rounded-b-[2rem] md:rounded-b-none md:grid md:grid-cols-2 md:items-center md:gap-10 relative" style={{ background: "linear-gradient(160deg, var(--teal), var(--teal-dark))" }}>
          <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }} />
          <div className="absolute top-16 -right-8 w-24 h-24 rounded-full" style={{ background: "rgba(255,255,255,0.07)" }} />

          <div className="relative">
            <div className="flex items-center justify-between md:hidden">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "var(--brass)" }}>
                  <Scissors className="w-4.5 h-4.5 text-white" />
                </div>
                <span className="text-white font-extrabold text-[16px]">نوبتچی</span>
              </div>
              <button onClick={() => onNavSelect("account")} className="nb-tap w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)" }}>
                <User className="w-4.5 h-4.5 text-white" />
              </button>
            </div>
            <h2 className="text-white font-extrabold text-[21px] md:text-[38px] leading-8 md:leading-[1.25] mt-6 md:mt-0">
              زیبایی، فقط با یک نوبت آنلاین
            </h2>
            <p className="text-[13px] md:text-[15.5px] mt-1.5 md:mt-3 md:max-w-md" style={{ color: "rgba(255,255,255,0.82)" }}>
              سالن، آرایشگاه یا متخصص موردعلاقه‌ت رو پیدا کن و بدون تماس تلفنی نوبت بگیر.
            </p>
            <button onClick={() => goTo("browse")} className="hidden md:flex nb-tap items-center gap-2 mt-7 bg-white rounded-2xl px-4 py-3.5 w-full max-w-sm text-right">
              <Search className="w-4.5 h-4.5" style={{ color: "var(--ink-soft)" }} />
              <span className="text-[13.5px]" style={{ color: "var(--ink-soft)" }}>جستجوی سالن، خدمت یا شهر...</span>
            </button>
          </div>

          <div className="hidden md:flex items-center justify-center relative">
            <div className="w-56 h-56 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.1)" }}>
              <Scissors className="w-20 h-20 text-white opacity-90" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-6 relative md:hidden">
        <button onClick={() => goTo("browse")} className="nb-tap nb-ticket w-full flex items-center gap-2 p-4 text-right">
          <Search className="w-4.5 h-4.5" style={{ color: "var(--ink-soft)" }} />
          <span className="text-[13.5px]" style={{ color: "var(--ink-soft)" }}>جستجوی سالن، خدمت یا شهر...</span>
        </button>
      </div>

      <div className="px-5 md:px-12 lg:px-16 mt-6 md:mt-14 md:max-w-6xl md:mx-auto">
        <h3 className="font-extrabold text-[14.5px] md:text-[19px] mb-3 md:mb-5">دسته‌بندی خدمات</h3>
        <div className="flex gap-3 overflow-x-auto nb-scrollx pb-1 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            return (
              <button key={c.id} onClick={() => { setCategoryFilter(c.id); goTo("browse"); }} className="nb-tap shrink-0 flex flex-col items-center gap-2 w-[76px] md:w-auto">
                <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl flex items-center justify-center" style={{ background: c.grad }}>
                  <Icon className="w-5.5 h-5.5 md:w-7 md:h-7 text-white" />
                </div>
                <span className="text-[11px] md:text-[13px] font-semibold text-center leading-tight">{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-5 md:px-12 lg:px-16 mt-7 md:mt-16 md:max-w-6xl md:mx-auto">
        <h3 className="font-extrabold text-[14.5px] md:text-[19px] mb-3 md:mb-5">چطور کار می‌کند؟</h3>
        <div className="flex flex-col gap-3 md:grid md:grid-cols-3 md:gap-6">
          {[
            { n: "۱", t: "سالن یا متخصص موردنظرت رو پیدا کن" },
            { n: "۲", t: "خدمت، تاریخ و ساعت دلخواه رو انتخاب کن" },
            { n: "۳", t: "نوبتت ثبت میشه و توسط سالن تایید می‌شود" },
          ].map((step) => (
            <div key={step.n} className="flex items-center gap-3 md:flex-col md:items-start md:gap-4 md:nb-ticket md:p-6">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-[13px] md:text-[15px] font-extrabold shrink-0" style={{ background: "var(--brass-tint)", color: "var(--brass-dark)" }}>
                {step.n}
              </div>
              <p className="text-[13px] md:text-[14px] font-medium">{step.t}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-7 md:mt-16">
        <div className="flex items-center justify-between px-5 md:px-12 lg:px-16 mb-3 md:mb-5 md:max-w-6xl md:mx-auto">
          <h3 className="font-extrabold text-[14.5px] md:text-[19px]">سالن‌های محبوب</h3>
          <button onClick={() => goTo("browse")} className="text-[12px] md:text-[13px] font-bold flex items-center gap-0.5" style={{ color: "var(--teal)" }}>
            مشاهده همه <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto nb-scrollx px-5 pb-1 md:grid md:grid-cols-4 md:gap-5 md:px-12 lg:px-16 md:max-w-6xl md:mx-auto md:overflow-visible">
          {salons.slice(0, 5).map((s) => (
            <div key={s.id} className="w-[210px] shrink-0 md:w-auto">
              <SalonCard salon={s} onClick={() => openSalon(s.id)} />
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 md:px-12 lg:px-16 mt-7 md:mt-16 mb-6 md:mb-20 md:max-w-6xl md:mx-auto">
        <div className="rounded-2xl p-5 md:p-10 flex items-center gap-4 md:gap-8" style={{ background: "var(--brass-tint)" }}>
          <Store className="w-8 h-8 shrink-0" style={{ color: "var(--brass-dark)" }} />
          <div className="min-w-0 flex-1">
            <p className="font-extrabold text-[13.5px]">صاحب سالن یا آرایشگاه هستید؟</p>
            <p className="text-[12px] mt-0.5" style={{ color: "var(--ink-soft)" }}>کسب‌وکارتون رو رایگان ثبت کنید و نوبت‌دهی آنلاین رو شروع کنید.</p>
            <button onClick={() => { setAuthRole("owner"); setAuthMode("register"); goTo("auth"); }} className="nb-tap mt-3 text-[12.5px] font-bold px-4 py-2 rounded-full text-white" style={{ background: "var(--brass-dark)" }}>
              ثبت‌نام کسب‌وکار
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const BrowseView = () => (
    <div>
      <TopBar title="جستجوی سالن‌ها" />
      <div className="px-5 md:px-12 md:max-w-6xl md:mx-auto">
        <div className="flex items-center gap-2 rounded-2xl px-3.5 py-3 md:py-4" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
          <Search className="w-4 h-4" style={{ color: "var(--ink-soft)" }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="نام سالن، شهر یا نوع خدمت..."
            className="flex-1 bg-transparent outline-none text-[13.5px] md:text-[14px]"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto nb-scrollx mt-3.5 pb-1 md:flex-wrap md:overflow-visible">
          <Chip active={categoryFilter === "all"} onClick={() => setCategoryFilter("all")}>همه</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} active={categoryFilter === c.id} onClick={() => setCategoryFilter(c.id)} icon={c.icon}>{c.label}</Chip>
          ))}
        </div>
      </div>

      <div className="px-5 md:px-12 md:max-w-6xl md:mx-auto mt-4 md:mt-6 flex flex-col gap-3 pb-4 md:pb-16 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-5">
        {filteredSalons.length === 0 ? (
          <EmptyState icon={Search} title="نتیجه‌ای پیدا نشد" subtitle="فیلترها یا عبارت جستجو را تغییر دهید" />
        ) : (
          filteredSalons.map((s) => <SalonCard key={s.id} salon={s} onClick={() => openSalon(s.id)} />)
        )}
      </div>
    </div>
  );

  const SalonView = () => {
    if (!activeSalon) return null;
    const meta = catMeta(activeSalon.category);
    const days = nextDays(7);
    const selectedDay = days.find((d) => d.key === selectedDate);
    const dayIsOpen = selectedDay ? activeSalon.openDays.includes(selectedDay.dow) : true;

    return (
      <div>
        <div className="relative">
          <SalonBanner salon={activeSalon} height="h-40 md:h-64" />
          <button onClick={() => (bookingStep > 1 ? setBookingStep(bookingStep - 1) : goTo("browse"))} className="nb-tap absolute top-3.5 right-4 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(0,0,0,0.35)" }}>
            <ArrowRight className="w-4.5 h-4.5 text-white" />
          </button>
        </div>

        <div className="px-5 md:px-0 md:max-w-3xl md:mx-auto -mt-6 relative">
          <div className="nb-ticket p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-extrabold text-[16px]">{activeSalon.name}</h2>
              <RatingLine rating={activeSalon.rating} reviews={activeSalon.reviews} />
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-[12px]" style={{ color: "var(--ink-soft)" }}>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{activeSalon.city}{activeSalon.address ? ` - ${activeSalon.address}` : ""}</span>
              <span>{meta.label}</span>
            </div>
          </div>
        </div>

        {bookingStep === 1 && (
          <div className="px-5 md:px-0 md:max-w-3xl md:mx-auto mt-6 flex flex-col gap-3 pb-4 md:pb-16">
            <h3 className="font-extrabold text-[14.5px]">خدمات</h3>
            {activeSalon.services.length === 0 ? (
              <EmptyState icon={ClipboardList} title="هنوز خدمتی ثبت نشده" subtitle="این سالن به‌زودی خدمات خود را اضافه می‌کند" />
            ) : (
              activeSalon.services.map((sv) => <ServiceCard key={sv.id} service={sv} onSelect={() => startBookingFor(sv.id)} />)
            )}
          </div>
        )}

        {bookingStep === 2 && activeService && (
          <div className="px-5 md:px-0 md:max-w-3xl md:mx-auto mt-6 pb-4 md:pb-16">
            <div className="nb-ticket p-4 mb-5">
              <p className="text-[12px]" style={{ color: "var(--ink-soft)" }}>خدمت انتخابی</p>
              <div className="flex items-center justify-between mt-1">
                <span className="font-bold text-[13.5px]">{activeService.name}</span>
                <span className="font-extrabold text-[13.5px]" style={{ color: "var(--teal)" }}>{fmtPrice(activeService.price)}</span>
              </div>
            </div>

            <h3 className="font-extrabold text-[14.5px] mb-3">تاریخ را انتخاب کنید</h3>
            <div className="flex gap-2 overflow-x-auto nb-scrollx pb-1 md:grid md:grid-cols-7 md:overflow-visible">
              {days.map((d) => {
                const active = d.key === selectedDate;
                const open = activeSalon.openDays.includes(d.dow);
                return (
                  <button key={d.key} disabled={!open}
                    onClick={() => { setSelectedDate(d.key); setSelectedTime(null); }}
                    className="nb-tap shrink-0 w-16 rounded-2xl py-2.5 flex flex-col items-center gap-0.5 disabled:opacity-35"
                    style={active ? { background: "var(--teal)", color: "#fff" } : { background: "var(--surface)", border: "1px solid var(--line)" }}>
                    <span className="text-[11px] font-semibold">{d.weekday}</span>
                    <span className="text-[14px] font-extrabold">{d.dayNum}</span>
                  </button>
                );
              })}
            </div>

            <h3 className="font-extrabold text-[14.5px] mt-6 mb-3">ساعت را انتخاب کنید</h3>
            {!selectedDate ? (
              <p className="text-[12.5px]" style={{ color: "var(--ink-soft)" }}>ابتدا یک تاریخ را انتخاب کنید.</p>
            ) : !dayIsOpen ? (
              <p className="text-[12.5px]" style={{ color: "var(--danger)" }}>این سالن در روز {selectedDay?.weekday} تعطیل است.</p>
            ) : (
              <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                {TIME_SLOTS.map((t) => {
                  const booked = isSlotBooked(activeSalon.id, selectedDate, t);
                  const active = t === selectedTime;
                  return (
                    <button key={t} disabled={booked} onClick={() => setSelectedTime(t)}
                      className="nb-tap rounded-xl py-2 text-[12px] font-bold disabled:opacity-30 disabled:line-through"
                      style={active ? { background: "var(--brass-dark)", color: "#fff" } : { background: "var(--surface)", border: "1px solid var(--line)" }}>
                      {t}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-6">
              <PrimaryButton disabled={!selectedDate || !selectedTime || !dayIsOpen} onClick={() => setBookingStep(3)}>
                ادامه
              </PrimaryButton>
            </div>
          </div>
        )}

        {bookingStep === 3 && activeService && (
          <div className="px-5 md:px-0 md:max-w-3xl md:mx-auto mt-6 pb-4 md:pb-16">
            <h3 className="font-extrabold text-[14.5px] mb-3">تایید نهایی نوبت</h3>
            <div className="nb-ticket p-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px]" style={{ color: "var(--ink-soft)" }}>سالن</span>
                <span className="text-[13px] font-bold">{activeSalon.name}</span>
              </div>
              <div className="flex items-center justify-between mt-2.5">
                <span className="text-[12px]" style={{ color: "var(--ink-soft)" }}>خدمت</span>
                <span className="text-[13px] font-bold">{activeService.name}</span>
              </div>
              <div className="nb-strip mt-3 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px]" style={{ color: "var(--ink-soft)" }}>تاریخ و ساعت</span>
                  <span className="text-[13px] font-bold">{selectedDate?.slice(5)} - {selectedTime}</span>
                </div>
                <div className="flex items-center justify-between mt-2.5">
                  <span className="text-[12px]" style={{ color: "var(--ink-soft)" }}>مبلغ قابل پرداخت</span>
                  <span className="text-[14px] font-extrabold" style={{ color: "var(--teal)" }}>{fmtPrice(activeService.price)}</span>
                </div>
              </div>
            </div>
            <p className="text-[11.5px] mt-3" style={{ color: "var(--ink-soft)" }}>
              پرداخت آنلاین در نسخه‌های بعدی فعال می‌شود؛ فعلاً پرداخت حضوری در سالن انجام می‌گیرد.
            </p>
            <div className="mt-5 md:max-w-xs">
              <PrimaryButton onClick={confirmBooking}>تایید نهایی نوبت</PrimaryButton>
            </div>
          </div>
        )}
      </div>
    );
  };

  const AuthView = () => (
    <div>
      <TopBar title={authMode === "login" ? "ورود" : "ثبت‌نام"} onBack={() => goTo("landing")} />
      <div className="px-5 md:px-0 md:max-w-md md:mx-auto md:mt-6 md:nb-ticket md:p-8">
        <div className="flex gap-2 mb-5">
          <button onClick={() => setAuthRole("customer")} className="nb-tap flex-1 rounded-2xl p-3.5 text-center" style={authRole === "customer" ? { background: "var(--teal)", color: "#fff" } : { background: "var(--surface)", border: "1px solid var(--line)" }}>
            <User className="w-5 h-5 mx-auto mb-1" />
            <span className="text-[12.5px] font-bold">مشتری هستم</span>
          </button>
          <button onClick={() => setAuthRole("owner")} className="nb-tap flex-1 rounded-2xl p-3.5 text-center" style={authRole === "owner" ? { background: "var(--teal)", color: "#fff" } : { background: "var(--surface)", border: "1px solid var(--line)" }}>
            <Store className="w-5 h-5 mx-auto mb-1" />
            <span className="text-[12.5px] font-bold">صاحب کسب‌وکار</span>
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-[12.5px] font-semibold">نام و نام خانوادگی</label>
            <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} required placeholder="مثلاً سارا احمدی"
              className="w-full mt-1.5 rounded-xl px-3.5 py-3 text-[13.5px] outline-none" style={{ background: "var(--surface)", border: "1px solid var(--line)" }} />
          </div>
          <div>
            <label className="text-[12.5px] font-semibold">شماره موبایل</label>
            <input value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} required placeholder="09xxxxxxxxx" dir="ltr"
              className="w-full mt-1.5 rounded-xl px-3.5 py-3 text-[13.5px] outline-none text-right" style={{ background: "var(--surface)", border: "1px solid var(--line)" }} />
          </div>

          {authRole === "owner" && authMode === "register" && (
            <>
              <div>
                <label className="text-[12.5px] font-semibold">نام کسب‌وکار</label>
                <input value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="مثلاً سالن زیبایی ..."
                  className="w-full mt-1.5 rounded-xl px-3.5 py-3 text-[13.5px] outline-none" style={{ background: "var(--surface)", border: "1px solid var(--line)" }} />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold">نوع فعالیت</label>
                <select value={bizCategory} onChange={(e) => setBizCategory(e.target.value)}
                  className="w-full mt-1.5 rounded-xl px-3.5 py-3 text-[13.5px] outline-none" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[12.5px] font-semibold">شهر</label>
                <input value={bizCity} onChange={(e) => setBizCity(e.target.value)} placeholder="مثلاً تهران"
                  className="w-full mt-1.5 rounded-xl px-3.5 py-3 text-[13.5px] outline-none" style={{ background: "var(--surface)", border: "1px solid var(--line)" }} />
              </div>
            </>
          )}

          {authRole === "owner" && authMode === "login" && (
            <p className="text-[11.5px]" style={{ color: "var(--ink-soft)" }}>در این نسخه آزمایشی، ورود صاحب کسب‌وکار شما را به یک سالن نمونه متصل می‌کند.</p>
          )}

          <div className="mt-2">
            <PrimaryButton type="submit">{authMode === "login" ? "ورود" : "ثبت‌نام"}</PrimaryButton>
          </div>
        </form>

        <button onClick={() => setAuthMode(authMode === "login" ? "register" : "login")} className="w-full text-center text-[12.5px] font-bold mt-4 pb-6" style={{ color: "var(--teal)" }}>
          {authMode === "login" ? "حساب ندارید؟ ثبت‌نام کنید" : "قبلاً ثبت‌نام کرده‌اید؟ وارد شوید"}
        </button>
      </div>
    </div>
  );

  const CustomerDashboard = () => {
    const mine = bookings.filter((b) => b.customerName === user.name);
    return (
      <div>
        <TopBar title={`سلام ${user.name.split(" ")[0]} 👋`} right={
          <button onClick={logout} className="nb-tap w-9 h-9 flex items-center justify-center rounded-full" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
            <LogOut className="w-4 h-4" />
          </button>
        } />
        <div className="px-5 md:px-12 md:max-w-5xl md:mx-auto flex flex-col gap-3 pb-4 md:pb-16">
          <h3 className="font-extrabold text-[14.5px] md:text-[18px] mt-1">نوبت‌های من</h3>
          {mine.length === 0 ? (
            <EmptyState icon={Calendar} title="هنوز نوبتی ثبت نکرده‌اید" subtitle="از بخش جستجو یک سالن پیدا کنید و نوبت بگیرید" />
          ) : (
            <div className="md:grid md:grid-cols-2 md:gap-4 flex flex-col gap-3 md:gap-y-4">
            {mine.map((b) => {
              const salon = salons.find((s) => s.id === b.salonId);
              const service = salon?.services.find((sv) => sv.id === b.serviceId);
              return (
                <BookingCard key={b.id} booking={b} salon={salon} service={service}
                  action={b.status !== "لغو شده" && (
                    <button onClick={() => cancelBooking(b.id)} className="text-[12px] font-bold" style={{ color: "var(--danger)" }}>لغو نوبت</button>
                  )} />
              );
            })}
            </div>
          )}
        </div>
      </div>
    );
  };

  const OwnerDashboard = () => {
    if (!ownerSalon) return null;
    const salonBookings = bookings.filter((b) => b.salonId === ownerSalon.id);
    const upcoming = salonBookings.filter((b) => b.status !== "لغو شده");
    const revenue = salonBookings
      .filter((b) => b.status === "تایید شده")
      .reduce((sum, b) => sum + (ownerSalon.services.find((sv) => sv.id === b.serviceId)?.price || 0), 0);

    return (
      <div>
        <TopBar title={ownerSalon.name} right={
          <button onClick={logout} className="nb-tap w-9 h-9 flex items-center justify-center rounded-full" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
            <LogOut className="w-4 h-4" />
          </button>
        } />
        <div className="px-5 md:px-12 md:max-w-5xl md:mx-auto">
          <div className="grid grid-cols-3 gap-2.5 mb-5 md:gap-4">
            <div className="nb-ticket p-3 text-center">
              <p className="text-[16px] font-extrabold" style={{ color: "var(--teal)" }}>{upcoming.length.toLocaleString("fa-IR")}</p>
              <p className="text-[10.5px] mt-0.5" style={{ color: "var(--ink-soft)" }}>نوبت فعال</p>
            </div>
            <div className="nb-ticket p-3 text-center">
              <p className="text-[16px] font-extrabold" style={{ color: "var(--teal)" }}>{ownerSalon.services.length.toLocaleString("fa-IR")}</p>
              <p className="text-[10.5px] mt-0.5" style={{ color: "var(--ink-soft)" }}>خدمت فعال</p>
            </div>
            <div className="nb-ticket p-3 text-center">
              <p className="text-[13px] font-extrabold" style={{ color: "var(--teal)" }}>{revenue.toLocaleString("fa-IR")}</p>
              <p className="text-[10.5px] mt-0.5" style={{ color: "var(--ink-soft)" }}>درآمد تاییدشده (تومان)</p>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            {[
              { key: "appointments", label: "نوبت‌ها", icon: ClipboardList },
              { key: "services", label: "خدمات", icon: Scissors },
              { key: "hours", label: "زمان حضور", icon: Settings2 },
            ].map((t) => {
              const Icon = t.icon;
              const active = ownerTab === t.key;
              return (
                <button key={t.key} onClick={() => setOwnerTab(t.key)} className="nb-tap flex-1 flex flex-col items-center gap-1 rounded-xl py-2.5"
                  style={active ? { background: "var(--teal)", color: "#fff" } : { background: "var(--surface)", border: "1px solid var(--line)" }}>
                  <Icon className="w-4 h-4" />
                  <span className="text-[11px] font-bold">{t.label}</span>
                </button>
              );
            })}
          </div>

          {ownerTab === "appointments" && (
            <div className="flex flex-col gap-3 pb-4 md:grid md:grid-cols-2 md:gap-4 md:pb-16">
              {salonBookings.length === 0 ? (
                <EmptyState icon={ClipboardList} title="هنوز نوبتی ثبت نشده" subtitle="نوبت‌های مشتریان اینجا نمایش داده می‌شود" />
              ) : (
                salonBookings.map((b) => {
                  const service = ownerSalon.services.find((sv) => sv.id === b.serviceId);
                  return (
                    <div key={b.id} className="nb-ticket p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-[13.5px]">{b.customerName}</p>
                          <p className="text-[12px] mt-0.5" style={{ color: "var(--ink-soft)" }}>{service ? service.name : "-"}</p>
                        </div>
                        <StatusBadge status={b.status} />
                      </div>
                      <div className="nb-strip mt-3 pt-3 flex items-center justify-between">
                        <span className="flex items-center gap-3 text-[12px]" style={{ color: "var(--ink-soft)" }}>
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{b.date.slice(5)}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{b.time}</span>
                        </span>
                        {b.status === "در انتظار تایید" && (
                          <div className="flex gap-2">
                            <button onClick={() => setBookingStatus(b.id, "لغو شده")} className="nb-tap w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "var(--danger-tint)" }}>
                              <X className="w-3.5 h-3.5" style={{ color: "var(--danger)" }} />
                            </button>
                            <button onClick={() => setBookingStatus(b.id, "تایید شده")} className="nb-tap w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "var(--teal-tint)" }}>
                              <Check className="w-3.5 h-3.5" style={{ color: "var(--teal-dark)" }} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {ownerTab === "services" && (
            <div className="flex flex-col gap-3 pb-4 md:grid md:grid-cols-2 md:gap-4 md:pb-16">
              {ownerSalon.services.map((sv) => (
                <div key={sv.id} className="nb-ticket p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[13.5px]">{sv.name}</p>
                    <p className="text-[12px] mt-0.5" style={{ color: "var(--ink-soft)" }}>{sv.duration} دقیقه - {fmtPrice(sv.price)}</p>
                  </div>
                  <button onClick={() => deleteService(sv.id)} className="nb-tap w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "var(--danger-tint)" }}>
                    <Trash2 className="w-4 h-4" style={{ color: "var(--danger)" }} />
                  </button>
                </div>
              ))}

              <div className="nb-ticket p-4 md:col-span-2">
                <p className="font-bold text-[13.5px] mb-3">افزودن خدمت جدید</p>
                <div className="flex flex-col gap-2.5">
                  <input value={newSvcName} onChange={(e) => setNewSvcName(e.target.value)} placeholder="نام خدمت"
                    className="w-full rounded-xl px-3.5 py-2.5 text-[13px] outline-none" style={{ background: "var(--bg)", border: "1px solid var(--line)" }} />
                  <div className="flex gap-2.5">
                    <input value={newSvcDuration} onChange={(e) => setNewSvcDuration(e.target.value)} type="number" placeholder="مدت (دقیقه)"
                      className="w-full rounded-xl px-3.5 py-2.5 text-[13px] outline-none" style={{ background: "var(--bg)", border: "1px solid var(--line)" }} />
                    <input value={newSvcPrice} onChange={(e) => setNewSvcPrice(e.target.value)} type="number" placeholder="قیمت (تومان)"
                      className="w-full rounded-xl px-3.5 py-2.5 text-[13px] outline-none" style={{ background: "var(--bg)", border: "1px solid var(--line)" }} />
                  </div>
                  <button onClick={addService} className="nb-tap flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-bold text-white" style={{ background: "var(--brass-dark)" }}>
                    <Plus className="w-4 h-4" /> افزودن خدمت
                  </button>
                </div>
              </div>
            </div>
          )}

          {ownerTab === "hours" && (
            <div className="nb-ticket p-4 mb-6">
              <p className="font-bold text-[13.5px] mb-3">روزهای فعالیت سالن</p>
              <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                {PERSIAN_WEEKDAYS.map((w, i) => {
                  const active = ownerSalon.openDays.includes(i);
                  return (
                    <button key={w} onClick={() => toggleOpenDay(i)} className="nb-tap rounded-xl py-2.5 text-[11.5px] font-bold"
                      style={active ? { background: "var(--teal)", color: "#fff" } : { background: "var(--bg)", border: "1px solid var(--line)", color: "var(--ink-soft)" }}>
                      {w}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11.5px] mt-3" style={{ color: "var(--ink-soft)" }}>بازه ساعتی دقیق و تعطیلات استثنا در نسخه‌های بعدی قابل تنظیم خواهد بود.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const DesktopNav = () => (
    <div className="hidden md:flex sticky top-0 z-40 items-center justify-between px-12 py-4" style={{ background: "var(--bg)", borderBottom: "1px solid var(--line)" }}>
      <div className="flex items-center gap-10">
        <button onClick={() => goTo("landing")} className="nb-tap flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "var(--brass)" }}>
            <Scissors className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-extrabold text-[17px]">نوبتچی</span>
        </button>
        <nav className="flex items-center gap-7">
          <button onClick={() => goTo("landing")} className="nb-tap text-[13.5px] font-semibold" style={{ color: view === "landing" ? "var(--teal)" : "var(--ink-soft)" }}>خانه</button>
          <button onClick={() => goTo("browse")} className="nb-tap text-[13.5px] font-semibold" style={{ color: view === "browse" || view === "salon" ? "var(--teal)" : "var(--ink-soft)" }}>جستجوی سالن‌ها</button>
          <button onClick={() => { setAuthRole("owner"); setAuthMode("register"); goTo("auth"); }} className="nb-tap text-[13.5px] font-semibold" style={{ color: "var(--ink-soft)" }}>برای کسب‌وکارها</button>
        </nav>
      </div>
      <div className="flex items-center gap-3">
        {user ? (
          <>
            <button onClick={() => goTo(user.role === "owner" ? "ownerDash" : "customerDash")} className="nb-tap text-[13px] font-bold px-4 py-2 rounded-full" style={{ background: "var(--teal-tint)", color: "var(--teal-dark)" }}>
              {user.role === "owner" ? "پنل کسب‌وکار" : "نوبت‌های من"}
            </button>
            <button onClick={logout} className="nb-tap w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button onClick={() => { setAuthMode("login"); setAuthRole("customer"); goTo("auth"); }} className="nb-tap text-[13px] font-bold px-5 py-2.5 rounded-full text-white" style={{ background: "var(--teal)" }}>
            ورود / ثبت‌نام
          </button>
        )}
      </div>
    </div>
  );

  let content;
  if (view === "landing") content = LandingView();
  else if (view === "browse") content = BrowseView();
  else if (view === "salon") content = SalonView();
  else if (view === "auth") content = AuthView();
  else if (view === "customerDash" && user) content = CustomerDashboard();
  else if (view === "ownerDash" && user) content = OwnerDashboard();
  else content = LandingView();

  return (
    <div className="nb-app w-full flex flex-col" style={{ background: "var(--bg)", minHeight: "100vh" }} dir="rtl">
      <GlobalStyle />
      {DesktopNav()}
      <div className="flex-1 pb-2 md:pb-16">{content}</div>
      {view !== "auth" && (
        <div className="md:hidden">
          <BottomNav activeKey={activeNav} onSelect={onNavSelect} />
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 md:bottom-8 z-50 px-4 py-2.5 rounded-full text-[12.5px] font-bold text-white shadow-lg"
          style={{ background: "var(--ink)", animation: "nbToast .25s ease", left: "50%", transform: "translateX(-50%)" }}>
          {toast}
        </div>
      )}
    </div>
  );
}
