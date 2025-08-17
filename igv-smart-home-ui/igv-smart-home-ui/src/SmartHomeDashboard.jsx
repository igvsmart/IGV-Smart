import React, { useMemo, useState, useLayoutEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Lightbulb,
  Thermometer,
  Tv,
  Volume2,
  Fan,
  Droplet,
  Snowflake,
  Flame,
  UtensilsCrossed,
  Lamp,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  BellOff,
  Activity,
  Power,
  Music,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  TrendingUp,
  TrendingDown,
  Sun,
  Battery,
  Clock3,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

/*************************
 * Brand & Theme
 *************************/
const IGV_BLUE = "#0071B8"; // Secondary (IGV)
const HOUSING_BLUE = "#6DC7E1"; // Tertiary (Housing)
const OFF_BLUE_START = "#7FB3E6"; // Off/alt blue
const OFF_BLUE_END = "#C6E1FF";
const HEAT_ORANGE_START = "#FF8A00";
const HEAT_ORANGE_END = "#FFC766";
const FAN_GRAY_START = "#9CA3AF"; // Fan grey start
const FAN_GRAY_END = "#D1D5DB";   // Fan grey end
// Reusable gradients for consistent styling & easier theming
const BLUE_GRAD = `linear-gradient(135deg, ${IGV_BLUE}, ${HOUSING_BLUE})`;
const ORANGE_GRAD = `linear-gradient(135deg, ${HEAT_ORANGE_START}, ${HEAT_ORANGE_END})`;
const FAN_GRAD = `linear-gradient(135deg, ${FAN_GRAY_START}, ${FAN_GRAY_END})`;

/*************************
 * Assets (with SVG fallbacks)
 *************************/
const FALLBACK_LOGO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='220' height='36' viewBox='0 0 220 36'>\n  <text x='110' y='24' text-anchor='middle' font-family='Inter, Arial' font-size='18'>\n    <tspan fill='${IGV_BLUE}' font-weight='700'>IGV </tspan>\n    <tspan fill='${HOUSING_BLUE}' font-weight='600'>Smart</tspan>\n  </text>\n</svg>`);
const FALLBACK_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'>\n  <defs>\n    <linearGradient id='g' x1='0' x2='1' y1='0' y2='1'>\n      <stop stop-color='${IGV_BLUE}' offset='0%'/>\n      <stop stop-color='${HOUSING_BLUE}' offset='100%'/>\n    </linearGradient>\n  </defs>\n  <circle cx='40' cy='40' r='40' fill='url(#g)'/>\n  <circle cx='40' cy='40' r='37' fill='none' stroke='white' stroke-opacity='0.25' stroke-width='2'/>\n  <circle cx='40' cy='30' r='9' fill='none' stroke='white' stroke-width='3'/>\n  <path d='M20 56c6-8 34-8 40 0' fill='none' stroke='white' stroke-width='3' stroke-linecap='round'/>\n</svg>`);
function withFallback(e, fallback) {
  if (!e.currentTarget.dataset.fallbackApplied) {
    e.currentTarget.src = fallback;
    e.currentTarget.dataset.fallbackApplied = "true";
  }
}

/*************************
 * Inline Icons (stable across CDN versions)
 *************************/
function LivingIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="10" width="18" height="7" rx="2" />
      <path d="M7 10V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v3" />
      <path d="M5 17v2M19 17v2" />
    </svg>
  );
}
function MasterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="8" width="20" height="8" rx="2" />
      <path d="M6 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M14 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M4 16v4M20 16v4" />
    </svg>
  );
}

/*************************
 * Data seeds & helpers
 *************************/
const HOME_HUMIDITY_SEED = 45;
const THERMOSTAT_MODES = ["heat", "cool", "fan", "off"];
const MODE_META = {
  heat: { label: "Heat", Icon: Flame },
  cool: { label: "Cool", Icon: Snowflake },
  fan: { label: "Fan", Icon: Fan },
  off: { label: "Off", Icon: Power },
};
// Insights anchored to your demo date (Aug 28, 2025)
const INSIGHTS_AS_OF = new Date("2025-08-28T00:00:00");

function timeAgo(iso) {
  try {
    if (!iso) return "never";
    const diffMs = Date.now() - new Date(iso).getTime();
    if (diffMs < 0) return "just now";
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  } catch {
    return "-";
  }
}

/*************************
 * Section seeds (ordered per request)
 *************************/
const sectionsSeed = [
  {
    name: "Living Room",
    key: "living",
    icon: LivingIcon,
    devices: [
      { id: "lr_motion", label: "Motion", icon: Activity, type: "motion", active: true, lastSeen: new Date().toISOString() },
      { id: "lr_lights", label: "Overhead Lights", icon: Lightbulb, type: "toggle", value: false },
      { id: "lr_floorlamp", label: "Floor Lamp", icon: Lamp, type: "toggle", value: false },
      { id: "lr_temp", label: "Temperature", icon: Thermometer, type: "slider", min: 16, max: 28, step: 1, value: 22 },
      { id: "lr_tv", label: "TV", icon: Tv, type: "toggle", value: true },
      { id: "lr_speaker", label: "TV Volume", icon: Volume2, type: "slider", min: 0, max: 100, step: 1, value: 40 },
      { id: "lr_socket", label: "Socket Power", icon: Power, type: "toggle", value: true },
      { id: "lr_music", label: "Music", icon: Music, type: "music", value: { playing: false, volume: 55, track: "Living - Chill Mix" } },
    ],
  },
  {
    name: "Kitchen",
    key: "kitchen",
    icon: UtensilsCrossed,
    devices: [
      { id: "kt_motion", label: "Motion", icon: Activity, type: "motion", active: false, lastSeen: "2025-08-15T08:00:00Z" },
      { id: "kt_light", label: "Overhead Lights", icon: Lightbulb, type: "toggle", value: true },
      { id: "kt_socket", label: "Socket Power", icon: Power, type: "toggle", value: true },
      { id: "kt_music", label: "Music", icon: Music, type: "music", value: { playing: false, volume: 40, track: "Kitchen - Jazz" } },
    ],
  },
  {
    name: "Master Bedroom",
    key: "master",
    icon: MasterIcon,
    devices: [
      { id: "mb_motion", label: "Motion", icon: Activity, type: "motion", active: true, lastSeen: new Date().toISOString() },
      { id: "mb_lights", label: "Overhead Lights", icon: Lightbulb, type: "toggle", value: true },
      { id: "mb_sidetable", label: "Side Table Lights", icon: Lamp, type: "toggle", value: true },
      { id: "mb_temp", label: "Temperature", icon: Thermometer, type: "slider", min: 16, max: 28, step: 1, value: 22 },
      { id: "mb_socket", label: "Socket Power", icon: Power, type: "toggle", value: true },
      { id: "mb_music", label: "Music", icon: Music, type: "music", value: { playing: true, volume: 35, track: "Master - Lo-Fi" } },
    ],
  },
  {
    name: "Ensuite",
    key: "ensuite",
    icon: (props) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M3 12h18v2a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2Z" />
        <path d="M7 12V8a3 3 0 0 1 3-3" />
        <path d="M10 5h3" />
        <path d="M7 17v2M17 17v2" />
      </svg>
    ),
    devices: [
      { id: "en_motion", label: "Motion", icon: Activity, type: "motion", active: false, lastSeen: "2025-08-15T07:50:00Z" },
      { id: "en_fan", label: "Fan", icon: Fan, type: "toggle", value: false },
      { id: "en_overhead", label: "Overhead Light", icon: Lightbulb, type: "toggle", value: true },
      { id: "en_socket", label: "Socket Power", icon: Power, type: "toggle", value: true },
      { id: "en_music", label: "Music", icon: Music, type: "music", value: { playing: false, volume: 30, track: "Ensuite - Ambient" } },
    ],
  },
  {
    name: "Guest Bedroom",
    key: "guest",
    icon: Lamp,
    devices: [
      { id: "gb_motion", label: "Motion", icon: Activity, type: "motion", active: false, lastSeen: "2025-08-15T06:10:00Z" },
      { id: "gb_lights", label: "Overhead Lights", icon: Lightbulb, type: "toggle", value: true },
      { id: "gb_sidetable", label: "Side Table Lights", icon: Lamp, type: "toggle", value: true },
      { id: "gb_temp", label: "Temperature", icon: Thermometer, type: "slider", min: 16, max: 28, step: 1, value: 21 },
      { id: "gb_socket", label: "Socket Power", icon: Power, type: "toggle", value: true },
      { id: "gb_music", label: "Music", icon: Music, type: "music", value: { playing: false, volume: 25, track: "Guest - Soft Pop" } },
    ],
  },
  {
    name: "Bathroom",
    key: "bathroom",
    icon: Droplet,
    devices: [
      { id: "bt_motion", label: "Motion", icon: Activity, type: "motion", active: false, lastSeen: "2025-08-15T07:45:00Z" },
      { id: "bt_fan", label: "Fan", icon: Fan, type: "toggle", value: false },
      { id: "bt_overhead", label: "Overhead Light", icon: Lightbulb, type: "toggle", value: true },
      { id: "bt_socket", label: "Socket Power", icon: Power, type: "toggle", value: true },
      { id: "bt_music", label: "Music", icon: Music, type: "music", value: { playing: false, volume: 30, track: "Bathroom - Ambient" } },
    ],
  },
  {
    name: "Study",
    key: "study",
    icon: BookOpen,
    devices: [
      { id: "st_motion", label: "Motion", icon: Activity, type: "motion", active: false, lastSeen: "2025-08-15T05:30:00Z" },
      { id: "st_lights", label: "Overhead Lights", icon: Lightbulb, type: "toggle", value: true },
      { id: "st_desk", label: "Desk Lamp", icon: Lamp, type: "slider", min: 0, max: 100, step: 1, value: 70 },
      { id: "st_socket", label: "Socket Power", icon: Power, type: "toggle", value: true },
      { id: "st_dnd", label: "Do Not Disturb", icon: BellOff, type: "toggle", value: false },
      { id: "st_music", label: "Music", icon: Music, type: "music", value: { playing: false, volume: 65, track: "Study - Focus" } },
    ],
  },
];

/*************************
 * Common UI controls
 *************************/
function BlueSwitch({ checked, onChange }) {
  const gradient = BLUE_GRAD;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange && onChange(!checked)}
      className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071B8]/40"
      style={{ background: checked ? String(gradient) : '#e5e7eb' }}
    >
      <span className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ring-1 ring-black/5 transition-all" style={{ left: checked ? '22px' : '2px' }} />
    </button>
  );
}

function BlueSlider({ value, min, max, step = 1, onChange }) {
  const trackRef = React.useRef(null);
  const [drag, setDrag] = React.useState(false);
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const pct = Math.max(0, Math.min(100, ((Number(value) - min) / (max - min)) * 100));
  const updateFromEvent = (e) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = clamp(e.clientX - rect.left, 0, rect.width);
    const t = x / rect.width;
    const raw = min + t * (max - min);
    const snapped = step ? Math.round(raw / step) * step : raw;
    onChange && onChange(Number(snapped));
  };
  return (
    <div className="w-full select-none">
      <div
        ref={trackRef}
        className="relative h-2 rounded-full bg-gray-200 cursor-pointer"
        onPointerDown={(e) => { setDrag(true); updateFromEvent(e); }}
        onPointerMove={(e) => { if (drag) updateFromEvent(e); }}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
      >
        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${pct}%`, backgroundImage: `${BLUE_GRAD}` }} />
        <div className="absolute -top-2" style={{ left: `calc(${pct}% - 10px)` }}>
          <div className="w-5 h-5 rounded-full ring-2 ring-white shadow" style={{ background: IGV_BLUE }} />
        </div>
      </div>
    </div>
  );
}

/*************************
 * AutoFit wrapper — scales inner content to fit available height (no scroll)
 *************************/
function AutoFit({ maxHeight, children }) {
  const innerRef = useRef(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    function fit() {
      const el = innerRef.current;
      if (!el || !maxHeight) return;
      const naturalH = el.scrollHeight || 1;
      const naturalW = el.scrollWidth || 1;
      const parent = el.parentElement;
      const availW = parent ? parent.getBoundingClientRect().width : naturalW;
      const sH = maxHeight / naturalH;
      const sW = availW / naturalW;
      const s = Math.min(sH, sW, 1); // prevent horizontal overslip and upscaling
      setScale(Number.isFinite(s) ? s : 1);
    }
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [maxHeight, children]);
  return (
    <div className="w-full overflow-x-hidden">
      <div ref={innerRef} style={{ transform: `scale(${scale})`, transformOrigin: 'top center', width: '100%' }}>
        {children}
      </div>
    </div>
  );
}

/*************************
 * Device Card & Section list
 *************************/
function DeviceCard({ device, onChange, accentBlue = false }) {
  const gradient = BLUE_GRAD;
  const isToggle = device.type === "toggle";
  const isMotion = device.type === "motion";
  const isMusic = device.type === "music";
  const isTemp = /_temp$/.test(device.id);
  const Icon = device.icon;

  const filled = accentBlue ? (isToggle ? !!device.value : isMotion ? !!device.active : isMusic ? !!device.value?.playing : true) : true;
  const smallIconColor = accentBlue ? (filled ? IGV_BLUE : '#9ca3af') : '#6b7280';
  const isPlaying = isMusic ? !!(device.value && device.value.playing) : false;

  const onMusicChange = (patch) => {
    const next = { ...(device.value || {}), ...patch };
    onChange && onChange(next);
  };

  const unitLabel = isTemp ? String.fromCharCode(176) + 'C' : (device.unit || '');

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <Card className="rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow h-full">
        <CardContent className="p-4 flex flex-col h-full">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <p className="text-xs text-gray-500" style={{ color: accentBlue ? IGV_BLUE : undefined }}>{isMotion ? "Sensor" : isToggle ? "Control" : isMusic ? "Media" : "Adjust"}</p>
              <h3 className="text-base font-medium flex items-center gap-2" style={{ color: accentBlue ? IGV_BLUE : "#1f2937" }}>
                <Icon className="w-4 h-4" style={{ color: smallIconColor }} /> {device.label}
              </h3>
            </div>
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={filled ? { backgroundImage: `${gradient}`, color: '#fff', border: '1px solid transparent' } : { background: '#fff', color: IGV_BLUE, border: '1px solid ' + IGV_BLUE + '33' }}
            >
              <Icon className="w-5 h-5" />
            </div>
          </div>

          {isMotion ? (
            <div className="mt-auto pt-3 flex items-center justify-between">
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${device.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                <span className={`w-2 h-2 rounded-full ${device.active ? "bg-green-500 animate-pulse" : "bg-gray-400"}`}></span>
                {device.active ? "Active Movement" : "No Active Movement"}
              </span>
              <span className="text-xs text-gray-500">Last: {timeAgo(device.lastSeen)}</span>
            </div>
          ) : isToggle ? (
            <div className="mt-auto pt-3 flex items-center justify-between">
              <span className="text-xs text-gray-500" style={{ color: accentBlue ? IGV_BLUE : undefined }}>{device.value ? "On" : "Off"}</span>
              <BlueSwitch checked={!!device.value} onChange={(v) => onChange(v)} />
            </div>
          ) : isMusic ? (
            <div className="mt-auto pt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs" style={{ color: accentBlue ? IGV_BLUE : '#6b7280' }}>{device.value?.track || 'Music'}</span>
                <span className="text-xs" style={{ color: accentBlue ? IGV_BLUE : '#6b7280' }}>{Math.round(Number(device.value?.volume ?? 0))}%</span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Button size="icon" variant="outline" className="rounded-full" onClick={() => onMusicChange({ track: 'Previous Track', playing: true })}>
                  <SkipBack className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  className="rounded-full"
                  variant={isPlaying ? "ghost" : "outline"}
                  style={isPlaying ? { backgroundImage: `${BLUE_GRAD}`, color: '#fff', borderColor: 'transparent' } : { color: IGV_BLUE, borderColor: IGV_BLUE + '33', background: '#fff' }}
                  onClick={() => onMusicChange({ playing: !isPlaying })}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </Button>
                <Button size="icon" variant="outline" className="rounded-full" onClick={() => onMusicChange({ track: 'Next Track', playing: true })}>
                  <SkipForward className="w-4 h-4" />
                </Button>
              </div>
              <BlueSlider value={Number(device.value?.volume ?? 0)} min={0} max={100} step={1} onChange={(nv) => onMusicChange({ volume: nv })} />
            </div>
          ) : (
            <div className="mt-auto pt-3">
              <div className="flex items-center justify-between text-xs mb-2" style={{ color: accentBlue ? IGV_BLUE : '#6b7280' }}>
                <span>{device.min}{unitLabel}</span>
                <span className="font-medium" style={{ color: accentBlue ? IGV_BLUE : '#374151' }}>{device.value}{unitLabel}</span>
                <span>{device.max}{unitLabel}</span>
              </div>
              <BlueSlider value={Number(device.value)} min={device.min} max={device.max} step={device.step || 1} onChange={(nv) => onChange(nv)} />
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function Section({ title, devices, onChange, accentBlue = false }) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold" style={{ color: IGV_BLUE }}>{title}</h2>
        <span className="text-[11px] px-2 py-1 rounded-full" style={{ background: `${HOUSING_BLUE}22`, color: IGV_BLUE }}>{devices.length} items</span>
      </div>
      <div className="grid grid-cols-2 gap-3 auto-rows-[minmax(120px,1fr)]">
        {devices.map((d) => (
          <DeviceCard key={d.id} device={d} onChange={(v) => onChange(d.id, v)} accentBlue={accentBlue} />
        ))}
      </div>
    </div>
  );
}

function SectionButton({ section, onOpen }) {
  const Icon = section.icon;
  return (
    <motion.button whileTap={{ scale: 0.98 }} onClick={() => onOpen(section.key)} className="h-full min-h-[130px] rounded-3xl text-left p-3 bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between h-full">
        <div className="flex items-center gap-2">
          <div className="w-14 h-14 rounded-xl flex-none flex items-center justify-center text-white" style={{ backgroundImage: `${BLUE_GRAD}` }}>
            <Icon className="w-7 h-7" />
          </div>
          <div>
            <div className="text-lg font-semibold leading-tight tracking-tight" style={{ color: IGV_BLUE }}>{section.name}</div>
            <div className="text-sm text-gray-500">Tap to open</div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400" />
      </div>
    </motion.button>
  );
}

/*************************
 * Home widgets
 *************************/
function HumidityRing({ value = 45, size = 140 }) {
  const stroke = 12;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - stroke;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const dash = (pct / 100) * c;
  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="select-none">
        <defs>
          <linearGradient id="humidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={IGV_BLUE} />
            <stop offset="100%" stopColor={HOUSING_BLUE} />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} stroke="#e5e7eb" strokeWidth={stroke} fill="none" />
        <circle cx={cx} cy={cy} r={r} stroke="url(#humidGrad)" strokeWidth={stroke} fill="none" strokeDasharray={`${dash} ${c - dash}`} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize="26" fontWeight="600" fill="#111827">{pct}%</text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize="11" fill="#6b7280">Humidity</text>
      </svg>
    </div>
  );
}

function ThermostatDial({ value, current = value, mode = "heat", min = 16, max = 28, step = 0.5, size = 180, onChange, textBlue = false }) {
  const [dragging, setDragging] = React.useState(false);
  const start = 120, end = 420, sweep = end - start;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const snap = (v) => (step ? Math.round(v / step) * step : v);
  const fmt = (n) => Number(n).toFixed(1);
  const polar = (angleDeg) => { const rad = ((angleDeg - 90) * Math.PI) / 180; return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }; };
  const arc = (a0, a1) => { const s = polar(a1), e = polar(a0), large = a1 - a0 <= 180 ? 0 : 1; return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`; };
  const t = (value - min) / (max - min);
  const currentAngle = start + Math.min(Math.max(t, 0), 1) * sweep;
  const knob = polar(currentAngle);
  const handleFromEvent = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    let deg = (Math.atan2(y, x) * 180) / Math.PI + 90; if (deg < 0) deg += 360; while (deg < start) deg += 360; while (deg > end) deg -= 360;
    const ang = Math.min(Math.max(deg, start), end);
    const nt = (ang - start) / sweep;
    const nv = snap(min + nt * (max - min));
    onChange && onChange(Math.min(Math.max(nv, min), max));
  };
  const ticks = Array.from({ length: 31 }, (_, i) => { const a = start + sweep * (i / 30); const rad = ((a - 90) * Math.PI) / 180; const r1 = r - 2; const r2 = r - (i % 5 === 0 ? 12 : 8); return { a, x1: cx + r1 * Math.cos(rad), y1: cy + r1 * Math.sin(rad), x2: cx + r2 * Math.cos(rad), y2: cy + r2 * Math.sin(rad), major: i % 5 === 0 }; });
  const modeLabel = ({ heat: "Heat", cool: "Cool", fan: "Fan", off: "Off" })[mode] || "";
  const accentStroke = mode === "off" ? "url(#offGrad)" : mode === "heat" ? "url(#heatGrad)" : mode === "fan" ? "url(#fanGrad)" : "url(#igvGrad)";
  const glowFilter = mode === "off" ? undefined : "url(#glow)";
  const mainColor = textBlue ? IGV_BLUE : '#111827';
  const subColor = textBlue ? IGV_BLUE : '#374151';
  const labelColor = textBlue ? IGV_BLUE : '#6b7280';
  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="touch-none select-none" onPointerDown={(e) => { setDragging(true); handleFromEvent(e); }} onPointerMove={(e) => { if (dragging) handleFromEvent(e); }} onPointerUp={() => setDragging(false)} onPointerLeave={() => setDragging(false)}>
        <defs>
          <linearGradient id="igvGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor={IGV_BLUE} /><stop offset="100%" stopColor={HOUSING_BLUE} /></linearGradient>
          <linearGradient id="offGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor={OFF_BLUE_START} /><stop offset="100%" stopColor={OFF_BLUE_END} /></linearGradient>
          <linearGradient id="heatGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor={HEAT_ORANGE_START} /><stop offset="100%" stopColor={HEAT_ORANGE_END} /></linearGradient>
          <linearGradient id="fanGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor={FAN_GRAY_START} /><stop offset="100%" stopColor={FAN_GRAY_END} /></linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <path d={arc(120, 420)} stroke="#e5e7eb" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d={arc(120, currentAngle)} stroke={accentStroke} strokeWidth="14" fill="none" strokeLinecap="round" filter={glowFilter} />
        {ticks.map((tk, i) => (<line key={i} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2} stroke={tk.a <= currentAngle ? accentStroke : "#e5e7eb"} strokeWidth={tk.major ? 2 : 1} opacity={tk.a <= currentAngle ? 0.95 : 0.35} />))}
        <circle cx={cx} cy={cy} r={r - 20} fill="#ffffff" />
        <circle cx={knob.x} cy={knob.y} r="6" fill="#ffffff" stroke={accentStroke} strokeWidth="3" />
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="34" fontWeight="700" fill={mainColor}>{fmt(value)}{String.fromCharCode(176)}C</text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize="13" fontWeight="600" fill={subColor}>{fmt(current)}</text>
        <text x={cx} y={cy + 34} textAnchor="middle" fontSize="11" fill={labelColor}>{modeLabel}</text>
      </svg>
      <div className="mt-2 flex items-center gap-3">
        <Button size="icon" variant="outline" className="rounded-full w-9 h-9" onClick={() => onChange && onChange(Math.max(min, value - (step || 1)))}>-</Button>
        <Button size="icon" variant="outline" className="rounded-full w-9 h-9" onClick={() => onChange && onChange(Math.min(max, value + (step || 1)))}>+</Button>
      </div>
    </div>
  );
}

/*************************
 * Insights (Energy Usage)
 *************************/
function useInsightsData(sections) {
  const weeks = 12; // ~3 months
  const asOf = INSIGHTS_AS_OF;
  const start = new Date(asOf); start.setMonth(asOf.getMonth() - 3);
  const avgTemp = (() => {
    try {
      const sliders = sections.flatMap((s) => s.devices).filter((d) => d && d.type === "slider" && /_temp$/.test(d.id));
      if (!sliders.length) return 22;
      const sum = sliders.reduce((acc, d) => acc + Number(d.value || 0), 0);
      return sum / sliders.length;
    } catch { return 22; }
  })();
  const rand = (n) => { const x = Math.sin(n * 12.9898 + 7.233) * 43758.5453; return x - Math.floor(x); };
  let data = Array.from({ length: weeks }, (_, i) => {
    const span = asOf.getTime() - start.getTime();
    const d = new Date(start.getTime() + (span * (i / (weeks - 1))));
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const baseTherm = 30 + 6 * Math.sin(i * 0.55) + (avgTemp - 21) * 1.2;
    const baseLights = 10 + 3.5 * Math.sin(i * 0.8 + 0.4);
    const baseSockets = 44 + 5.5 * Math.cos(i * 0.45 + 1.1);
    const tNoise = rand(i) * 3 - 1.5, lNoise = rand(i + 1) * 2 - 1, sNoise = rand(i + 2) * 3 - 1.5;
    let lights = Math.max(5, baseLights + lNoise);
    let thermostat = Math.max(lights + 1.5, baseTherm + tNoise);
    let sockets = Math.max(thermostat + 1.5, baseSockets + sNoise);
    return { date: d, label, thermostat: +thermostat.toFixed(1), lights: +lights.toFixed(1), sockets: +sockets.toFixed(1) };
  });
  // Calibrate August vs July so the chart visibly reflects the comparison tile
  const sumMonth = (arr, m) => (arr || []).filter(p => { try { return new Date(p.date).getMonth() === m; } catch { return false; } })
    .reduce((acc, p) => acc + (+p.sockets || 0) + (+p.thermostat || 0) + (+p.lights || 0), 0);
  const jul = sumMonth(data, 6);
  const aug = sumMonth(data, 7);
  if (jul > 0 && aug > 0) {
    const TARGET_RATIO = 1.48; // ensure ~48% more in Aug than Jul for visual clarity
    const factor = TARGET_RATIO / (aug / jul);
    data = data.map(p => {
      const m = new Date(p.date).getMonth();
      if (m === 7) {
        return { ...p,
          sockets: +(p.sockets * factor).toFixed(1),
          thermostat: +(p.thermostat * factor).toFixed(1),
          lights: +(p.lights * factor).toFixed(1) };
      }
      return p;
    });
  }
  return data;
}

function InsightsPanel({ data, rangeLabel, sections }) {
  const monthSum = (m) => (data || []).filter(p => {
    try { return new Date(p.date).getMonth() === m; } catch { return false; }
  }).reduce((acc, p) => acc + (Number(p.sockets)||0) + (Number(p.thermostat)||0) + (Number(p.lights)||0), 0);
  const julTotal = monthSum(6); // July
  const augTotal = monthSum(7); // August
  const deltaPct = julTotal > 0 ? ((augTotal - julTotal) / julTotal) * 100 : 0;
  const isUp = deltaPct > 0;
  const pctText = Math.abs(deltaPct).toFixed(0);
  const compareText = `You used ${pctText}% ${isUp ? "more" : "less"} energy in August than in July.`;

  // ---- Solar & Battery derived metrics ----
  const BATTERY_CAP_KWH = 13.5; // typical home battery
  const SOC_PCT = 62; // demo state of charge
  const batteryKwh = +(BATTERY_CAP_KWH * SOC_PCT / 100).toFixed(1);
  const last = (data && data[data.length - 1]) || null;
  const weeklyTotal = last ? (+last.sockets || 0) + (+last.thermostat || 0) + (+last.lights || 0) : 100;
  const usageKw = +(weeklyTotal / (7 * 24)).toFixed(2);
  const hr = new Date().getHours();
  const sunFactor = Math.max(0, Math.sin(((hr - 6) / 12) * Math.PI));
  const solarKwNow = +(5.8 * sunFactor).toFixed(1); // peak ~5.8kW at mid-day
  const netLoadKw = +(Math.max(usageKw - solarKwNow, 0)).toFixed(2);
  let etaText = "";
  if (netLoadKw <= 0.05) {
    etaText = `Charging (+${(solarKwNow - usageKw).toFixed(1)} kW)`;
  } else {
    const hours = batteryKwh / netLoadKw;
    const h = Math.floor(hours);
    const m = Math.max(0, Math.round((hours - h) * 60));
    etaText = `${h}h ${m}m remaining`;
  }

  // ---- Peak usage stats ----
  const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const points = (data || []).map(p => ({ date: new Date(p.date), total: (+p.sockets||0)+(+p.thermostat||0)+(+p.lights||0) }));
  const peakPoint = points.length ? points.reduce((a,b)=> (b.total>a.total? b : a)) : null;
  const peakDayLabel = peakPoint ? dayNames[peakPoint.date.getDay()] : "-";
  const peakDateLabel = peakPoint ? peakPoint.date.toLocaleDateString("en-US", { month:"short", day:"numeric"}) : "-";

  // build an hourly profile (synthetic) weighted by category contributions
  const sumKey = (arr, key) => (arr||[]).reduce((acc,p)=> acc + (+p[key]||0), 0);
  const totalSockets = sumKey(data, "sockets");
  const totalThermostat = sumKey(data, "thermostat");
  const totalLights = sumKey(data, "lights");
  const grand = totalSockets + totalThermostat + totalLights || 1;
  const wS = totalSockets / grand, wT = totalThermostat / grand, wL = totalLights / grand;
  const bump = (h,c,w) => Math.exp(-0.5 * Math.pow((h-c)/w, 2));
  const hours = Array.from({length:24}, (_,h)=>{
    const l = 0.9*bump(h,21,2.2) + 0.3*bump(h,7,1.6);
    const t = 0.7*bump(h,7,2.0) + 0.6*bump(h,19,2.0);
    const s = 0.4 + 0.3*bump(h,12,3.0) + 0.5*bump(h,20,3.0);
    return wL*l + wT*t + wS*s;
  });
  let peakHour = 0; let peakVal = -Infinity;
  hours.forEach((v,i)=>{ if (v>peakVal){ peakVal=v; peakHour=i; }});
  const toLabel = (h)=>{ const h12 = ((h + 11) % 12) + 1; const ampm = h < 12 ? "am" : "pm"; return `${h12} ${ampm}`; };
  const peakHourLabel = `${toLabel(peakHour)} – ${toLabel((peakHour+1)%24)}`;

  // ---- Device battery model (motion sensors across rooms) ----
  const byKeyPct = { living: 68, kitchen: 54, bathroom: 12, master: 73, ensuite: 58, guest: 47, study: 61 };
  const LOW_THRESHOLD = 15;
  const sensors = (sections || [])
    .filter(s => ["living","kitchen","bathroom","master","ensuite","guest","study"].includes(s.key))
    .map(s => ({ key: s.key, name: s.name, pct: byKeyPct[s.key] ?? 50 }));

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Energy Usage header + chart */}
      <Card className="rounded-3xl border-0 shadow-sm flex-none">
        <CardContent className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold" style={{ color: IGV_BLUE }}>Energy Usage</h2>
              <p className="text-xs text-gray-500">{rangeLabel} · kWh</p>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: OFF_BLUE_START }}></span> Sockets</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: IGV_BLUE }}></span> Thermostat</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: HOUSING_BLUE }}></span> Lights</span>
            </div>
          </div>
          <div className="rounded-2xl px-3 py-2 mb-3 flex items-center justify-between" style={{ backgroundImage: `${BLUE_GRAD}`, color: '#fff' }}>
            <div>
              <div className="text-[11px] opacity-90">August vs July</div>
              <div className="text-sm font-medium leading-tight">{compareText}</div>
            </div>
            <div className="flex items-center gap-2">
              {isUp ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
              <span className="text-xl font-semibold">{pctText}%</span>
            </div>
          </div>
          <div className="h-[120px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ left: 0, right: 8, top: 6, bottom: 0 }}>
                <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
                <XAxis dataKey="label" type="category" allowDuplicatedCategory={false} interval={2} tickMargin={6} tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} width={24} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb' }} itemSorter={(a, b) => (b?.value ?? 0) - (a?.value ?? 0)} formatter={(v, n) => [v, n]} />
                <Line type="monotone" dataKey="sockets" name="Sockets" stroke={OFF_BLUE_START} strokeWidth={2.2} dot={false} activeDot={{ r: 3 }} />
                <Line type="monotone" dataKey="thermostat" name="Thermostat" stroke={IGV_BLUE} strokeWidth={2.2} dot={false} activeDot={{ r: 3 }} />
                <Line type="monotone" dataKey="lights" name="Lights" stroke={HOUSING_BLUE} strokeWidth={2.2} dot={false} activeDot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 2x2 grid that stretches to fill remaining height */}
      <div className="grid grid-cols-2 grid-rows-2 gap-3 flex-1 min-h-0">
        {/* Solar & Battery */}
        <Card className="rounded-3xl border-0 shadow-sm h-full">
          <CardContent className="p-4 h-full flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium" style={{ color: IGV_BLUE }}>Solar & Battery</div>
              <div className="inline-flex items-center gap-1 text-[11px] text-gray-600"><Sun className="w-4 h-4" /> {solarKwNow} kW</div>
            </div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <div className="inline-flex items-center gap-1 text-gray-600"><Battery className="w-4 h-4" /> Battery</div>
              <div className="text-gray-700 font-medium">{batteryKwh} kWh · {Math.round(SOC_PCT)}%</div>
            </div>
            <div className="w-full h-2 rounded-full bg-gray-200 mb-1.5">
              <div className="h-2 rounded-full" style={{ width: `${SOC_PCT}%`, backgroundImage: `${BLUE_GRAD}` }}></div>
            </div>
            <div className="mt-auto flex items-center justify-between text-[11px]"><div className="inline-flex items-center gap-1 text-gray-600"><Clock3 className="w-4 h-4" /> Time</div><div className="font-medium text-gray-700">{etaText}</div></div>
          </CardContent>
        </Card>

        {/* Peak Usage */}
        <Card className="rounded-3xl border-0 shadow-sm h-full">
          <CardContent className="p-4 h-full flex flex-col">
            <div className="text-sm font-medium mb-2" style={{ color: IGV_BLUE }}>Peak Usage</div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[12px]">
              <div className="flex items-center gap-1"><CalendarDays className="w-4 h-4 text-gray-600" /><span className="text-gray-600">Peak day</span></div>
              <div className="text-right font-medium text-gray-800">{peakDayLabel}{peakPoint ? `, ${peakDateLabel}` : ''}</div>
              <div className="flex items-center gap-1"><Clock3 className="w-4 h-4 text-gray-600" /><span className="text-gray-600">Peak time</span></div>
              <div className="text-right font-medium text-gray-800">{peakHourLabel}</div>
            </div>
            <div className="mt-auto" />
          </CardContent>
        </Card>

        {/* Device Battery Life */}
        <Card className="rounded-3xl border-0 shadow-sm h-full">
          <CardContent className="p-4 h-full flex flex-col">
            <div className="mb-1 flex items-center justify-between">
              <h2 className="text-sm font-medium" style={{ color: IGV_BLUE }}>Device Battery Life</h2>
              <span className="text-[11px] text-gray-500">CR123A Lithium</span>
            </div>
            <div className="grid grid-cols-1 gap-1 min-h-0 flex-1 overflow-auto pr-1">
              {sensors.map(s => {
                const low = s.pct < LOW_THRESHOLD;
                const barStyle = low ? { background: '#ef4444' } : { backgroundImage: `${BLUE_GRAD}` };
                return (
                  <div key={s.key} className="text-[11px]">
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="inline-flex items-center gap-1.5 text-gray-700"><Activity className="w-3.5 h-3.5 text-gray-500" />{s.name}</div>
                      <div className="font-medium" style={{ color: low ? '#ef4444' : IGV_BLUE }}>{s.pct}%</div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-gray-200">
                      <div className="h-1.5 rounded-full" style={{ width: `${s.pct}%`, ...barStyle }}></div>
                    </div>
                    {low && (
                      <div className="mt-0.5 text-[10px] inline-flex items-center gap-1 text-red-600">
                        <AlertTriangle className="w-3 h-3" /> Change in 3 days
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-auto" />
          </CardContent>
        </Card>

        {/* Safety Devices */}
        <Card className="rounded-3xl border-0 shadow-sm h-full">
          <CardContent className="p-4 h-full flex flex-col">
            <div className="mb-1 flex items-center justify-between">
              <h2 className="text-sm font-medium" style={{ color: IGV_BLUE }}>Safety Devices</h2>
              <span className="text-[11px] text-gray-500">Last tested: 25th August</span>
            </div>
            <div className="text-[12px] mb-1 inline-flex items-center gap-2 text-gray-700"><AlertTriangle className="w-4 h-4 text-gray-500" />Carbon Monoxide & Smoke Detector</div>
            <div className="w-full h-2 rounded-full bg-gray-200">
              <div className="h-2 rounded-full" style={{ width: '99%', backgroundImage: `${BLUE_GRAD}` }}></div>
            </div>
            <div className="mt-1 text-[11px] text-right" style={{ color: IGV_BLUE }}>99%</div>
            <div className="mt-auto" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/*************************
 * Root Component
 *************************/
export default function SmartHomeDashboard({ logoSrc = FALLBACK_LOGO, avatarSrc = FALLBACK_AVATAR, asOf = INSIGHTS_AS_OF }) {
  const [sections, setSections] = useState(sectionsSeed);
  const [activeKey, setActiveKey] = useState(null); // null => Home, 'insights' => Insights, or section key
  const [homeHumidity] = useState(HOME_HUMIDITY_SEED);
  const [homeMode, setHomeMode] = useState("heat");
  const [homeCurrent] = useState(18.0);

  const updateDevice = (id, value) => {
    setSections((prev) => prev.map((s) => ({ ...s, devices: (s.devices || []).map((d) => (d.id === id ? { ...d, value } : d)) })));
  };

  const homeTemp = useMemo(() => {
    const lr = sections.find((s) => s.key === "living");
    const t = lr?.devices.find((d) => d.id === "lr_temp" && d.type === "slider");
    if (t) return t.value;
    const sliders = sections.flatMap((s) => s.devices).filter((d) => d && d.type === "slider" && /_temp$/.test(d.id));
    if (!sliders.length) return 22;
    const sum = sliders.reduce((acc, d) => acc + Number(d.value || 0), 0);
    return Math.round((sum / sliders.length) * 10) / 10;
  }, [sections]);

  const activeSection = activeKey && !["insights"].includes(activeKey) ? sections.find((s) => s.key === activeKey) : null;

  const insightsData = useInsightsData(sections);
  const insightsRangeLabel = useMemo(() => {
    const end = asOf;
    const start = new Date(end); start.setMonth(end.getMonth() - 3);
    const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${fmt(start)} – ${fmt(end)}`;
  }, [asOf]);

  const setSectionTemperature = (key, next) => {
    const step = 0.5; const snapped = Math.round(next / step) * step;
    setSections((prev) => prev.map((s) => (s.key === key ? { ...s, devices: s.devices.map((d) => (/_temp$/.test(d.id) ? { ...d, value: snapped } : d)) } : s)));
  };

  // --- Layout sizing: keep entire screen fixed to 100dvh, scale inner content to fit ---
  const bodyRef = useRef(null);
  const [bodyHeight, setBodyHeight] = useState(0);
  useLayoutEffect(() => {
    function measure() {
      if (!bodyRef.current) return;
      setBodyHeight(bodyRef.current.getBoundingClientRect().height);
    }
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const HeaderBlock = (
    activeKey === null ? (
      <div className="w-full max-w-md h-16 mb-2 flex flex-col justify-center">
        <div className="text-sm text-gray-500 mb-1">Good Morning Sarah,</div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: IGV_BLUE }}>Take Control</h1>
      </div>
    ) : activeKey === 'insights' ? (
      <div className="w-full max-w-md flex items-center gap-3 mb-3">
        <Button size="icon" variant="outline" className="rounded-full" onClick={() => setActiveKey(null)}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: IGV_BLUE }}>Insights</h1>
      </div>
    ) : activeKey === 'routines' ? (
      <div className="w-full max-w-md flex items-center gap-3 mb-3">
        <Button size="icon" variant="outline" className="rounded-full" onClick={() => setActiveKey(null)}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: IGV_BLUE }}>Routines</h1>
      </div>
    ) : activeKey === 'security' ? (
      <div className="w-full max-w-md flex items-center gap-3 mb-3">
        <Button size="icon" variant="outline" className="rounded-full" onClick={() => setActiveKey(null)}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: IGV_BLUE }}>Security</h1>
      </div>
    ) : (
      <div className="w-full max-w-md flex items-center gap-3 mb-3">
        <Button size="icon" variant="outline" className="rounded-full" onClick={() => setActiveKey(null)}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: IGV_BLUE }}>{activeSection?.name}</h1>
      </div>
    )
  );

  const MainBlock = (
    activeKey === null ? (
      <>
        {HeaderBlock}
        {/* Home Thermostat (only on Home) */}
        <Card className="w-full max-w-md rounded-3xl border-0 shadow-sm mb-3">
          <CardContent className="p-4">
            <div className="flex flex-col items-center justify-center">
              <ThermostatDial value={homeTemp} current={homeCurrent} mode={homeMode} min={16} max={28} step={0.5} onChange={(v) => setSectionTemperature('living', v)} />
              <div className="mt-3 flex items-center justify-between w-full max-w-xs">
                {THERMOSTAT_MODES.map((m) => {
                  const { Icon, label } = MODE_META[m];
                  const active = m === homeMode;
                  let grad;
                  if (m === 'heat') grad = ORANGE_GRAD;
                  else if (m === 'off') grad = `linear-gradient(135deg, ${OFF_BLUE_START}, ${OFF_BLUE_END})`;
                  else if (m === 'fan') grad = FAN_GRAD; else grad = BLUE_GRAD;
                  const style = active ? { backgroundImage: `${grad}`, color: '#fff', borderColor: 'transparent' } : { color: IGV_BLUE, borderColor: IGV_BLUE + '33', background: '#fff' };
                  return (
                    <Button key={m} size="icon" variant={active ? 'ghost' : 'outline'} className="rounded-full" style={style} aria-label={label} title={label} onClick={() => setHomeMode(m)}>
                      <Icon className="w-5 h-5" style={{ color: m === 'fan' ? '#6b7280' : undefined }} />
                    </Button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Humidity */}
        <Card className="w-full max-w-md rounded-3xl border-0 shadow-sm mb-3">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-medium text-gray-700" style={{ color: IGV_BLUE }}>Indoor Humidity</h2>
                <p className="text-xs text-gray-500">Comfort range 30-60%</p>
              </div>
              <HumidityRing value={homeHumidity} size={140} />
            </div>
          </CardContent>
        </Card>

        {/* Section tiles */}
        <div className="w-full max-w-md">
          <div className="grid grid-cols-2 gap-1 h-full place-content-center auto-rows-[minmax(120px,auto)]">
            {sections.map((s) => (<SectionButton key={s.key} section={s} onOpen={(key) => setActiveKey(key)} />))}
          </div>
        </div>
      </>
    ) : activeKey === 'insights' ? (
      <>
        {HeaderBlock}
        <div className="w-full max-w-md"><div className="h-[640px] md:h-[680px]">
          <InsightsPanel data={insightsData} rangeLabel={insightsRangeLabel} sections={sections} /></div></div>
      </>
    ) : activeKey === 'routines' ? (
      <>
        {HeaderBlock}
        <div className="w-full max-w-md h-full" />
      </>
    ) : activeKey === 'security' ? (
      <>
        {HeaderBlock}
        <div className="w-full max-w-md h-full" />
      </>
    ) : (
      <>
        {HeaderBlock}
        <div className="w-full max-w-md">
          <Section title="Controls" devices={activeSection?.devices || []} onChange={(id, v) => updateDevice(id, v)} accentBlue={!!activeSection} />
        </div>
      </>
    )
  );

  return (
    <div className="h-[100dvh] bg-white px-4 pt-4 flex flex-col items-center overflow-x-hidden overflow-y-hidden">
      {/* Top bar */}
      <Card className="w-full max-w-md rounded-3xl border-0 shadow-sm mb-2">
        <CardContent className="p-5 relative flex items-center justify-between">
          <div className="w-10 h-10" />
          <img src={logoSrc} onError={(e) => withFallback(e, FALLBACK_LOGO)} alt="IGV Smart" className="h-16 absolute left-1/2 -translate-x-1/2" />
          <img src={avatarSrc} onError={(e) => withFallback(e, FALLBACK_AVATAR)} alt="Profile" className="w-10 h-10 rounded-full object-cover object-center ring-2 ring-[#0071B8]/20 shadow-sm" />
        </CardContent>
      </Card>

      {/* Body that auto-fits (no scroll) */}
      <div ref={bodyRef} className="w-full max-w-md flex-1 overflow-hidden">
        <AutoFit maxHeight={bodyHeight}>{MainBlock}</AutoFit>
      </div>

      {/* Bottom Action Bar */}
      <div className="mb-2 w-full max-w-md">
        <div className="rounded-full shadow-lg px-6 py-3 flex items-center justify-between w-full" style={{ backgroundImage: `${BLUE_GRAD}` }}>
          <Button size="sm" variant="ghost" className="rounded-full transition-colors hover:bg-white/20 hover:text-white" onClick={() => setActiveKey(null)} style={activeKey === null ? { background: '#fff', color: '#111827' } : { background: 'transparent', color: '#fff' }} aria-pressed={activeKey === null}>Home</Button>
          <Button size="sm" variant="ghost" className="rounded-full transition-colors hover:bg-white/20 hover:text-white" onClick={() => setActiveKey('insights')} style={activeKey === 'insights' ? { background: '#fff', color: '#111827' } : { color: '#fff' }} aria-pressed={activeKey === 'insights'}>Insights</Button>
          <Button size="sm" variant="ghost" className="rounded-full transition-colors hover:bg-white/20 hover:text-white" onClick={() => setActiveKey('routines')} style={activeKey === 'routines' ? { background: '#fff', color: '#111827' } : { color: '#fff' }} aria-pressed={activeKey === 'routines'}>Routines</Button>
          <Button size="sm" variant="ghost" className="rounded-full transition-colors hover:bg-white/20 hover:text-white" onClick={() => setActiveKey('security')} style={activeKey === 'security' ? { background: '#fff', color: '#111827' } : { color: '#fff' }} aria-pressed={activeKey === 'security'}>Security</Button>
        </div>
      </div>
    </div>
  );
}

