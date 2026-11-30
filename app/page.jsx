'use client';

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Camera,
  CloudRain,
  Database,
  Droplets,
  ExternalLink,
  Info,
  LifeBuoy,
  MapPinned,
  Minus,
  PhoneCall,
  Radio,
  RefreshCw,
  Route,
  Search,
  SlidersHorizontal,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { riverRisk } from '@/lib/waterStatus';
import CameraGallery, { CameraImage } from './components/CameraGallery';
import GlobalSearchResults from './components/GlobalSearchResults';
import NewsStrip from './components/NewsStrip';
import StatusBadge from './components/StatusBadge';

const MapComponent = dynamic(() => import('./components/MapComponent'), {
  ssr: false,
  loading: () => <div className="map-canvas empty-state">กำลังเปิดแผนที่…</div>,
});
const CommunityReports = dynamic(() => import('./components/CommunityReports'));
const LiveCameraPlayer = dynamic(() => import('./components/LiveCameraPlayer'));
const WeatherMap = dynamic(() => import('./components/WeatherMap'));

const feeds = [
  { key: 'waterlevel', label: 'แม่น้ำ', path: '/api/waterlevel', url: 'https://www.thaiwater.net/water/wl', extract: (d) => d.data?.waterlevel_data?.data },
  { key: 'canal', label: 'คลอง', path: '/api/canal', url: 'https://www.thaiwater.net/water/wl', extract: (d) => d.data?.data },
  {
    key: 'bkkcanal',
    label: 'คลอง กทม. ผ่าน POPNIX',
    path: '/api/bangkok-canals',
    url: 'https://flood.pop.in.th/api/',
    extract: (d) =>
      d.data?.stations
        ?.filter((s) => s.online && s.wl !== null)
        .map((s) => ({
          id: `pop-${s.id}`,
          canal_value: s.wl,
          canal_datetime: s.measured_at,
          delta: s.delta,
          trend: s.trend,
          river_name: s.river,
          station: { canal_name: { th: s.name }, canal_lat: s.lat, canal_long: s.lng, critical_level: s.crit, warning_level: s.warn },
          geocode: { amphoe_name: { th: s.district || '' }, province_name: { th: 'กรุงเทพมหานคร' } },
          via: 'POPNIX Flood',
        })),
  },
  {
    key: 'bkkriver',
    label: 'เจ้าพระยาและแนวโน้ม',
    path: '/api/bangkok-river',
    url: 'https://flood.pop.in.th/api/',
    extract: (d) =>
      d.data?.stations
        ?.filter((s) => s.online && s.wl !== null)
        .map((s) => ({
          id: `pop-river-${s.code}`,
          waterlevel_msl: s.wl,
          waterlevel_datetime: s.measured_at,
          situation_level: s.situation,
          diff_wl_bank_text: numeric(s.diff) !== null && Number(s.diff) >= 0 ? 'ล้นตลิ่ง (ม.)' : '',
          delta: s.delta,
          trend: s.trend,
          river_name: s.river,
          station: { tele_station_name: { th: s.name }, tele_station_lat: s.lat, tele_station_long: s.lng, tele_station_oldcode: s.oldcode, critical_level_msl: s.crit },
          geocode: { province_name: { th: s.province || '' }, amphoe_name: { th: s.district || '' } },
          agency: { agency_shortname: { th: s.agency } },
          via: 'POPNIX Flood',
        })),
  },
  {
    key: 'bkkflow',
    label: 'การไหลและความเร็ว กทม.',
    path: '/api/bangkok-flow',
    url: 'https://flood.pop.in.th/api/',
    extract: (d) =>
      d.data?.flows
        ?.filter((s) => s.online && numeric(s.flow) !== null)
        .map((s) => ({
          id: `pop-flow-${s.code}`,
          flow_value: s.flow,
          flow_datetime: s.measured_at,
          speed: s.speed,
          area: s.area,
          river_name: s.river,
          station: { flow_name: { th: s.name }, flow_lat: s.lat, flow_long: s.lng },
          geocode: { province_name: { th: 'กรุงเทพมหานคร' }, amphoe_name: { th: s.district || '' } },
          via: 'POPNIX Flood',
        })),
  },
  {
    key: 'bkkrain',
    label: 'ฝน กทม. และปริมณฑล',
    path: '/api/bangkok-rain',
    url: 'https://flood.pop.in.th/api/',
    extract: (d) =>
      d.data?.stations
        ?.filter((s) => s.online && numeric(s.r24h) !== null)
        .map((s) => ({
          id: `pop-rain-${s.code}`,
          rain_24h: s.r24h,
          rain_1h: s.r1h,
          rain_3h: s.r3h,
          rainfall_datetime: s.measured_at,
          station: { tele_station_name: { th: s.name }, tele_station_lat: s.lat, tele_station_long: s.lng },
          geocode: { province_name: { th: s.province || '' }, amphoe_name: { th: s.district || '' } },
          agency: { agency_shortname: { th: s.agency } },
          via: 'POPNIX Flood',
        })),
  },
  { key: 'flow', label: 'อัตราการไหล', path: '/api/flow', url: 'https://www.thaiwater.net/', extract: (d) => d.data?.data },
  { key: 'watergate', label: 'ประตูน้ำ', path: '/api/watergate', url: 'https://www.thaiwater.net/', extract: (d) => d.data?.watergate_data?.data },
  { key: 'floodroad', label: 'น้ำท่วมถนน', path: '/api/floodroad', url: 'https://floodbangkok.bangkok.go.th/', extract: (d) => d.data?.data },
  {
    key: 'bkkroad',
    label: 'ถนน กทม. ผ่าน POPNIX',
    path: '/api/bangkok-roads',
    url: 'https://flood.pop.in.th/api/',
    extract: (d) =>
      d.data?.roads
        ?.filter((r) => r.level !== 'off' && r.depth !== null)
        .map((r) => ({
          id: `pop-${r.code}`,
          floodroad_value: r.depth,
          floodroad_datetime: r.measured_at,
          station: { floodroad_name: { th: r.name }, floodroad_lat: r.lat, floodroad_long: r.lng },
          geocode: { amphoe_name: { th: r.district || '' }, province_name: { th: 'กรุงเทพมหานคร' } },
          via: 'POPNIX Flood',
        })),
  },
  { key: 'bkkcctv', label: 'กล้อง กทม. ภาพล่าสุด', path: '/api/bangkok-cctv', url: 'https://flood.pop.in.th/', extract: (d) => d.data },
  { key: 'livecctv', label: 'กล้องสตรีมสดทั่วไทย', path: '/api/live-cctv', url: 'https://cctv.maholan.net/', extract: (d) => d.data },
  { key: 'cctv', label: 'กล้อง', path: '/api/cctv', url: 'https://www.thaiwater.net/', extract: (d) => d.data?.data },
  { key: 'rain', label: 'ฝน', path: '/api/rain', url: 'https://www.thaiwater.net/weather/rainfall', extract: (d) => d.data?.data },
  {
    key: 'bkktide',
    label: 'น้ำขึ้นลงปากเจ้าพระยา',
    path: '/api/bangkok-tide',
    url: 'https://flood.pop.in.th/api/',
    extract: (d) =>
      d.data?.date
        ? [{ code: 'BKK', name_th: 'ปากแม่น้ำเจ้าพระยา', date: d.data.date, high_am: d.data.high_am, low_am: d.data.low_am, high_pm: d.data.high_pm, low_pm: d.data.low_pm }]
        : null,
  },
  { key: 'tide', label: 'น้ำทะเล', path: '/api/tide', url: 'https://fews2.hii.or.th/', extract: (d) => parseTides(d.raw_csv) },
  { key: 'storm', label: 'พายุ', path: '/api/storm', url: 'https://www.tmd.go.th/', extract: (d) => d.data?.data },
  { key: 'news', label: 'ข่าวน้ำท่วม', path: '/api/news', url: 'https://www.prd.go.th/th/rss/page/index/id/1', extract: (d) => d.data },
];

const sections = [
  ['overview', 'ภาพรวม', MapPinned],
  ['water', 'แม่น้ำและคลอง', Droplets],
  ['weather', 'ฝนและพายุ', CloudRain],
  ['tide', 'น้ำทะเลหนุน', Waves],
  ['infrastructure', 'ประตูระบายน้ำ', SlidersHorizontal],
  ['roads', 'น้ำท่วมถนน', Route],
  ['cameras', 'กล้อง CCTV', Camera],
  ['help', 'แจ้งเหตุและช่วยเหลือ', LifeBuoy],
  ['sources', 'สถานะแหล่งข้อมูล', Database],
];

function parseTides(raw) {
  if (typeof raw !== 'string') return [];
  return raw
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const c = line.split(',');
      if (c.length < 10 || !Number.isFinite(Number(c[3])) || !Number.isFinite(Number(c[4]))) return null;
      return {
        code: c[0]?.trim(),
        name_th: c[1]?.trim(),
        name_en: c[2]?.trim(),
        lat: Number(c[3]),
        long: Number(c[4]),
        date: c[5]?.trim(),
        max_value: numeric(c[6]),
        max_time: c[7]?.trim(),
        min_value: numeric(c[8]),
        min_time: c[9]?.trim(),
      };
    })
    .filter(Boolean);
}

function numeric(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function normalizedSearch(value) {
  return String(value || '')
    .toLocaleLowerCase('th')
    .replace(/จังหวัด|อำเภอ|ตำบล|แขวง|เขต|จ\.|อ\.|ต\./g, '')
    .replace(/[\s.,\-_/]/g, '');
}

function fmt(value, suffix = '') {
  return value === null || value === undefined ? 'ไม่มีข้อมูล' : `${value}${suffix}`;
}

const thaiTimeFormatter = new Intl.DateTimeFormat('th-TH', {
  timeZone: 'Asia/Bangkok',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

const thaiClockFormatter = new Intl.DateTimeFormat('th-TH', {
  timeZone: 'Asia/Bangkok',
  hour: '2-digit',
  minute: '2-digit',
});

function time(value) {
  if (!value) return 'ไม่ระบุเวลา';
  const parsed = new Date(
    typeof value === 'number' ? value : String(value).includes('T') ? value : String(value).replace(' ', 'T') + '+07:00'
  );
  return Number.isFinite(parsed.getTime()) ? thaiTimeFormatter.format(parsed) : 'ไม่ระบุเวลา';
}

function province(item) {
  return item.geocode?.province_name?.th || 'ไม่ระบุจังหวัด';
}

function name(item, type) {
  if (type === 'waterlevel' || type === 'bkkriver' || type === 'watergate' || type === 'rain' || type === 'bkkrain')
    return item.station?.tele_station_name?.th || 'ไม่ระบุสถานี';
  if (type === 'canal' || type === 'bkkcanal') return item.station?.canal_name?.th || 'ไม่ระบุคลอง';
  if (type === 'floodroad' || type === 'bkkroad') return item.station?.floodroad_name?.th || 'ไม่ระบุถนน';
  if (type === 'flow' || type === 'bkkflow') return item.station?.flow_name?.th || 'ไม่ระบุสถานี';
  if (type === 'cctv' || type === 'bkkcctv' || type === 'livecctv') return item.title || 'ไม่ระบุกล้อง';
  return item.name_th || 'ไม่ระบุสถานี';
}

function dateAge(value) {
  if (!value) return null;
  const parsed =
    typeof value === 'number'
      ? new Date(value)
      : new Date(String(value).includes('T') ? value : String(value).replace(' ', 'T') + '+07:00');
  const age = Date.now() - parsed.getTime();
  return Number.isFinite(age) && age >= 0 ? age : null;
}

function readingTime(item, type) {
  return (
    item[
      {
        waterlevel: 'waterlevel_datetime',
        bkkriver: 'waterlevel_datetime',
        bkkflow: 'flow_datetime',
        bkkrain: 'rainfall_datetime',
        canal: 'canal_datetime',
        bkkcanal: 'canal_datetime',
        flow: 'flow_datetime',
        watergate: 'watergate_datetime_in',
        rain: 'rainfall_datetime',
        floodroad: 'floodroad_datetime',
        bkkroad: 'floodroad_datetime',
        bkkcctv: 'image_timestamp',
        news: 'published_at',
      }[type]
    ] || null
  );
}

function crisis(item) {
  return riverRisk(item) === 3;
}

function severity(item, key) {
  const age = dateAge(readingTime(item, key));
  if (age === null || age > 6 * 60 * 60 * 1000) return -1;
  if (key === 'waterlevel' || key === 'bkkriver') return riverRisk(item);
  if (key === 'canal' || key === 'bkkcanal') {
    const value = numeric(item.canal_value);
    const limit = numeric(item.station?.critical_level);
    const warning = numeric(item.station?.warning_level);
    return value !== null && limit !== null && value >= limit
      ? 3
      : value !== null && warning !== null && value >= warning
        ? 2
        : 0;
  }
  if (key === 'floodroad' || key === 'bkkroad') {
    const value = numeric(item.floodroad_value);
    return value !== null && value > 10 ? 3 : value !== null && value > 0 ? 2 : 0;
  }
  return 0;
}

function pointOf(item, key) {
  const station = item.station || {};
  const lat =
    key === 'canal' || key === 'bkkcanal'
      ? station.canal_lat
      : key === 'floodroad' || key === 'bkkroad'
        ? station.floodroad_lat
        : key === 'flow' || key === 'bkkflow'
          ? station.flow_lat
          : item.lat ?? station.tele_station_lat;
  const lng =
    key === 'canal' || key === 'bkkcanal'
      ? station.canal_long
      : key === 'floodroad' || key === 'bkkroad'
        ? station.floodroad_long
        : key === 'flow' || key === 'bkkflow'
          ? station.flow_long
          : item.long ?? station.tele_station_long;
  return Number.isFinite(Number(lat)) &&
    Number.isFinite(Number(lng)) &&
    Number(lat) > 5 &&
    Number(lat) < 21 &&
    Number(lng) > 97 &&
    Number(lng) < 106
    ? [Number(lat), Number(lng)]
    : null;
}

function layerForKey(key) {
  if (['waterlevel', 'bkkriver'].includes(key)) return 'rivers';
  if (['canal', 'bkkcanal'].includes(key)) return 'canals';
  if (['flow', 'bkkflow'].includes(key)) return 'flows';
  if (['floodroad', 'bkkroad'].includes(key)) return 'roads';
  if (['rain', 'bkkrain'].includes(key)) return 'rains';
  if (key === 'report') return 'reports';
  return 'watergates';
}

export default function HomePage() {
  const [data, setData] = useState({});
  const [state, setState] = useState({});
  const [active, setActive] = useState('overview');
  const [inputQuery, setQuery] = useState('');
  const query = useDeferredValue(inputQuery);
  const pendingFeeds = useRef(new Map());
  const mounted = useRef(false);
  const refreshTask = useRef(null);
  const [provinceFilter, setProvinceFilter] = useState('all');
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [checkedAt, setCheckedAt] = useState(null);
  const [reports, setReports] = useState([]);
  const [reportsError, setReportsError] = useState('');
  const [focusPoint, setFocusPoint] = useState(null);

  const loadReports = useCallback(async () => {
    try {
      const response = await fetch('/api/reports', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setReports(Array.isArray(payload.data) ? payload.data : []);
      setReportsError('');
    } catch {
      setReportsError('ระบบรายงานประชาชนยังเชื่อมต่อไม่ได้');
    }
  }, []);

  const fetchFeed = useCallback((feed) => {
    if (pendingFeeds.current.has(feed.key)) return pendingFeeds.current.get(feed.key).task;
    const controller = new AbortController();
    const task = (async () => {
      const timer = setTimeout(() => controller.abort(new DOMException('Timeout', 'TimeoutError')), 12_000);
      let result;
      try {
        const response = await fetch(feed.path, { cache: 'no-store', signal: controller.signal });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || payload.error || `HTTP ${response.status}`);
        const rows = feed.extract(payload);
        if (!Array.isArray(rows)) throw new Error('รูปแบบข้อมูลไม่ถูกต้อง');
        if (
          feed.key === 'tide' &&
          rows.length &&
          !rows.some(
            (row) =>
              row.date ===
              new Intl.DateTimeFormat('en-CA', {
                timeZone: 'Asia/Bangkok',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              }).format(new Date())
          )
        ) {
          throw new Error(`ตารางล่าสุดเป็นวันที่ ${rows[0].date} ยังไม่มีพยากรณ์ของวันนี้`);
        }
        const withTime = rows.filter((row) => readingTime(row, feed.key));
        const maxAge = feed.key === 'bkkcctv' ? 15 * 60_000 : 6 * 60 * 60_000;
        const freshCount = withTime.filter((row) => {
          const age = dateAge(readingTime(row, feed.key));
          return age !== null && age < maxAge;
        }).length;
        result = {
          rows,
          status: {
            ok: true,
            count: rows.length,
            freshCount: withTime.length ? freshCount : null,
            timestamp: payload.timestamp,
            source: payload.source,
            upstream: payload.upstream || feed.url,
            sourceStatuses: payload.sources,
          },
        };
      } catch (error) {
        result = {
          rows: [],
          status: {
            ok: false,
            count: 0,
            error: error.name === 'AbortError' ? 'ต้นทางตอบช้า จะตรวจใหม่รอบถัดไป' : error.message,
            upstream: feed.url,
          },
        };
      } finally {
        clearTimeout(timer);
      }
      if (mounted.current && !controller.signal.aborted) {
        setData((current) => ({ ...current, [feed.key]: result.rows }));
        setState((current) => ({ ...current, [feed.key]: result.status }));
        setCheckedAt(new Date());
      } else if (mounted.current && controller.signal.reason?.name === 'TimeoutError') {
        setData((current) => ({ ...current, [feed.key]: [] }));
        setState((current) => ({ ...current, [feed.key]: result.status }));
      }
    })();
    pendingFeeds.current.set(feed.key, { task, controller });
    task.finally(() => {
      if (pendingFeeds.current.get(feed.key)?.task === task) pendingFeeds.current.delete(feed.key);
    });
    return task;
  }, []);

  const load = useCallback(() => {
    if (refreshTask.current) return refreshTask.current;
    setRefreshing(true);
    const spinnerTimer = setTimeout(() => {
      if (mounted.current) setRefreshing(false);
    }, 9_000);
    const task = Promise.allSettled(feeds.map(fetchFeed))
      .then(() => {
        if (mounted.current) {
          setCheckedAt(new Date());
          setRefreshing(false);
        }
      })
      .finally(() => {
        clearTimeout(spinnerTimer);
        refreshTask.current = null;
      });
    refreshTask.current = task;
    return task;
  }, [fetchFeed]);

  useEffect(() => {
    mounted.current = true;
    load();
    loadReports();
    const fastFeeds = feeds.filter((feed) => ['bkkcctv', 'livecctv', 'cctv', 'news'].includes(feed.key));
    const generalFeeds = feeds.filter((feed) => !fastFeeds.includes(feed));
    const fast = setInterval(() => {
      if (!document.hidden) {
        fastFeeds.forEach(fetchFeed);
        loadReports();
      }
    }, 60_000);
    const general = setInterval(() => {
      if (!document.hidden) generalFeeds.forEach(fetchFeed);
    }, 120_000);
    const resume = () => {
      if (!document.hidden) {
        load();
        loadReports();
      }
    };
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('online', resume);
    return () => {
      mounted.current = false;
      clearInterval(fast);
      clearInterval(general);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('online', resume);
      pendingFeeds.current.forEach(({ controller }) => controller.abort());
      pendingFeeds.current.clear();
      refreshTask.current = null;
    };
  }, [fetchFeed, load, loadReports]);

  useEffect(() => {
    if (!selectedCamera) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const dialog = document.querySelector('.camera-modal');
    dialog?.querySelector('button')?.focus();
    const keydown = (event) => {
      if (event.key === 'Escape') setSelectedCamera(null);
      if (event.key !== 'Tab') return;
      const targets = Array.from(dialog?.querySelectorAll('button,a[href],video[controls]') || []);
      const first = targets[0];
      const last = targets[targets.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', keydown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', keydown);
      previousFocus?.focus?.();
    };
  }, [selectedCamera]);

  const bkkCanalRows = useMemo(
    () =>
      (data.bkkcanal || []).map((item) => {
        if (item.geocode?.amphoe_name?.th) return item;
        const matches = (data.canal || []).filter(
          (reference) =>
            Math.abs(Number(reference.station?.canal_lat) - Number(item.station.canal_lat)) < 0.00002 &&
            Math.abs(Number(reference.station?.canal_long) - Number(item.station.canal_long)) < 0.00002
        );
        return matches.length === 1 && matches[0].geocode?.amphoe_name?.th ? { ...item, geocode: matches[0].geocode } : item;
      }),
    [data.bkkcanal, data.canal]
  );

  const bkkRiverRows = useMemo(
    () =>
      (data.bkkriver || []).map((item) => {
        if (item.geocode?.province_name?.th && item.geocode?.amphoe_name?.th) return item;
        const matches = (data.waterlevel || []).filter(
          (reference) =>
            Math.abs(Number(reference.station?.tele_station_lat) - Number(item.station.tele_station_lat)) < 0.00002 &&
            Math.abs(Number(reference.station?.tele_station_long) - Number(item.station.tele_station_long)) < 0.00002
        );
        return matches.length === 1 && matches[0].geocode?.province_name?.th ? { ...item, geocode: matches[0].geocode } : item;
      }),
    [data.bkkriver, data.waterlevel]
  );

  const rows = (key) => (key === 'bkkcanal' ? bkkCanalRows : key === 'bkkriver' ? bkkRiverRows : data[key] || []);

  const provinces = useMemo(
    () =>
      [...new Set(Object.entries(data).flatMap(([key, items]) => (key === 'tide' ? [] : items.map(province))))]
        .filter((p) => p !== 'ไม่ระบุจังหวัด' && !/^(ภาค|สาธารณรัฐ|ประเทศ)/.test(p))
        .sort((a, b) => a.localeCompare(b, 'th')),
    [data]
  );

  const filter = (items, key) =>
    items.filter((item) => {
      if (provinceFilter !== 'all' && province(item) !== provinceFilter) return false;
      const needle = normalizedSearch(query);
      if (!needle) return true;
      const haystack = [
        name(item, key),
        province(item),
        item.geocode?.amphoe_name?.th,
        item.geocode?.tumbon_name?.th,
        item.description,
        item.id,
        item.code,
        item.station?.tele_station_oldcode,
        item.station?.canal_oldcode,
        item.station?.flow_name?.th,
        item.agency?.agency_shortname?.th,
        item.station?.river_name?.th,
        item.river_name,
      ]
        .filter(Boolean)
        .join(' ');
      return normalizedSearch(haystack).includes(needle);
    });

  const riverAlerts = rows('waterlevel').filter(
    (item) => crisis(item) && dateAge(item.waterlevel_datetime) !== null && dateAge(item.waterlevel_datetime) < 6 * 60 * 60 * 1000
  );
  const riverWarnings = rows('waterlevel').filter(
    (item) => riverRisk(item) === 2 && dateAge(item.waterlevel_datetime) !== null && dateAge(item.waterlevel_datetime) < 6 * 60 * 60 * 1000
  );
  const canalAlerts = rows('canal').filter((item) => {
    const val = numeric(item.canal_value);
    const threshold = numeric(item.station?.critical_level);
    return val !== null && threshold !== null && val >= threshold && dateAge(item.canal_datetime) !== null && dateAge(item.canal_datetime) < 6 * 60 * 60 * 1000;
  });
  const bkkCanalAlerts = rows('bkkcanal').filter(
    (item) =>
      numeric(item.canal_value) !== null &&
      numeric(item.station?.critical_level) !== null &&
      Number(item.canal_value) >= Number(item.station.critical_level) &&
      dateAge(item.canal_datetime) !== null &&
      dateAge(item.canal_datetime) < 3 * 60 * 60 * 1000
  );
  const roadAlerts = rows('floodroad').filter(
    (item) => numeric(item.floodroad_value) > 0 && dateAge(item.floodroad_datetime) !== null && dateAge(item.floodroad_datetime) < 6 * 60 * 60 * 1000
  );
  const bkkRoadAlerts = rows('bkkroad').filter(
    (item) => numeric(item.floodroad_value) > 0 && dateAge(item.floodroad_datetime) !== null && dateAge(item.floodroad_datetime) < 3 * 60 * 60 * 1000
  );
  const maxRain = [...rows('rain'), ...rows('bkkrain')]
    .filter((item) => numeric(item.rain_24h) !== null && dateAge(item.rainfall_datetime) !== null && dateAge(item.rainfall_datetime) < 6 * 60 * 60 * 1000)
    .sort((a, b) => Number(b.rain_24h) - Number(a.rain_24h))[0];

  const availableFeeds = Object.values(state).filter((s) => s.ok).length;
  const failedFeeds = Object.values(state).filter((s) => s && !s.ok).length;
  const settledFeeds = Object.keys(state).length;
  const initialLoading = settledFeeds === 0;

  const selectedRows = (key) =>
    filter(rows(key), key).sort((a, b) => {
      const priority = severity(b, key) - severity(a, key);
      if (priority) return priority;
      const aTime = dateAge(readingTime(a, key));
      const bTime = dateAge(readingTime(b, key));
      return (aTime === null ? Infinity : aTime) - (bTime === null ? Infinity : bTime);
    });

  const prioritizedAlerts = [
    ...riverAlerts.map((item) => ({ item, key: 'waterlevel' })),
    ...riverWarnings.map((item) => ({ item, key: 'waterlevel' })),
    ...rows('bkkriver')
      .filter((item) => severity(item, 'bkkriver') >= 2)
      .map((item) => ({ item, key: 'bkkriver' })),
    ...rows('bkkcanal')
      .filter((item) => severity(item, 'bkkcanal') === 2)
      .map((item) => ({ item, key: 'bkkcanal' })),
    ...canalAlerts.map((item) => ({ item, key: 'canal' })),
    ...bkkCanalAlerts.map((item) => ({ item, key: 'bkkcanal' })),
    ...roadAlerts.map((item) => ({ item, key: 'floodroad' })),
    ...bkkRoadAlerts.map((item) => ({ item, key: 'bkkroad' })),
  ].sort(
    (a, b) =>
      severity(b.item, b.key) - severity(a.item, a.key) ||
      dateAge(readingTime(a.item, a.key)) - dateAge(readingTime(b.item, b.key))
  );

  const searchIndex = useMemo(
    () =>
      feeds
        .filter((feed) => !['bkktide', 'tide', 'storm', 'news'].includes(feed.key))
        .flatMap((feed) =>
          (feed.key === 'bkkcanal' ? bkkCanalRows : feed.key === 'bkkriver' ? bkkRiverRows : data[feed.key] || []).map((item) => ({
            id: item.id,
            key: feed.key,
            category: feed.label,
            title: name(item, feed.key),
            area: `${item.geocode?.amphoe_name?.th || ''} ${province(item)}`.trim(),
            province: province(item),
            terms: normalizedSearch(
              [
                name(item, feed.key),
                province(item),
                item.geocode?.amphoe_name?.th,
                item.geocode?.tumbon_name?.th,
                item.description,
                item.id,
                item.code,
                item.station?.tele_station_oldcode,
                item.station?.canal_oldcode,
                item.station?.flow_name?.th,
                item.agency?.agency_shortname?.th,
                item.river_name,
                item.station?.river_name?.th,
              ]
                .filter(Boolean)
                .join(' ')
            ),
            timestamp: time(readingTime(item, feed.key)),
            priority: severity(item, feed.key),
            age: dateAge(readingTime(item, feed.key)),
            point: pointOf(item, feed.key),
            camera: ['bkkcctv', 'livecctv', 'cctv'].includes(feed.key) ? item : null,
          }))
        ),
    [data, bkkCanalRows, bkkRiverRows]
  );

  const searchResults = useMemo(() => {
    const needle = normalizedSearch(query);
    if (!needle) return [];
    const stationMatches = searchIndex.filter(
      (item) => (provinceFilter === 'all' || item.province === provinceFilter) && item.terms.includes(needle)
    );
    const communityMatches = reports
      .filter(
        (item) =>
          (provinceFilter === 'all' || item.province === provinceFilter) &&
          normalizedSearch(`${item.title} ${item.description} ${item.district} ${item.province}`).includes(needle)
      )
      .map((item) => ({
        id: item.id,
        key: 'report',
        category: 'ประชาชนแจ้ง',
        title: item.title,
        area: `${item.district || ''} ${item.province}`.trim(),
        timestamp: time(item.created_at),
        priority: item.kind === 'help' ? 2 : 0,
        age: dateAge(item.created_at),
        point: [Number(item.lat), Number(item.lng)],
        camera: null,
      }));
    return [...stationMatches, ...communityMatches].sort((a, b) => b.priority - a.priority || (a.age ?? Infinity) - (b.age ?? Infinity));
  }, [searchIndex, reports, query, provinceFilter]);

  const selectSearchResult = (result) => {
    if (result.camera) {
      setSelectedCamera(result.camera);
      return;
    }
    setActive(
      result.point
        ? 'overview'
        : ['waterlevel', 'bkkriver', 'canal', 'bkkcanal', 'flow', 'bkkflow'].includes(result.key)
          ? 'water'
          : ['floodroad', 'bkkroad'].includes(result.key)
            ? 'roads'
            : ['rain', 'bkkrain'].includes(result.key)
              ? 'weather'
              : 'infrastructure'
    );
    if (result.point) {
      setFocusPoint({ lat: result.point[0], lng: result.point[1], layer: layerForKey(result.key), nonce: Date.now() });
      setTimeout(() => document.querySelector('.map-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
    }
  };

  const focusAlertOnMap = (item, key) => {
    const coords = pointOf(item, key);
    if (!coords) {
      setActive(['floodroad', 'bkkroad'].includes(key) ? 'roads' : 'water');
      return;
    }
    setFocusPoint({ lat: coords[0], lng: coords[1], layer: layerForKey(key), nonce: Date.now() });
    document.querySelector('.map-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearFilters = () => {
    setQuery('');
    setProvinceFilter('all');
  };

  const hasActiveFilters = Boolean(inputQuery.trim()) || provinceFilter !== 'all';

  const mapData = useMemo(
    () => ({
      rivers: [...filter(rows('waterlevel'), 'waterlevel'), ...filter(rows('bkkriver'), 'bkkriver')],
      canals: [...filter(rows('canal'), 'canal'), ...filter(rows('bkkcanal'), 'bkkcanal')],
      watergates: filter(rows('watergate'), 'watergate'),
      flows: [...filter(rows('flow'), 'flow'), ...filter(rows('bkkflow'), 'bkkflow')],
      roads: [...filter(rows('floodroad'), 'floodroad'), ...filter(rows('bkkroad'), 'bkkroad')],
      tides: rows('tide'),
      rains: [...filter(rows('rain'), 'rain'), ...filter(rows('bkkrain'), 'bkkrain')],
      cctvs: [...filter(rows('cctv'), 'cctv'), ...filter(rows('bkkcctv'), 'bkkcctv'), ...filter(rows('livecctv'), 'livecctv')],
    }),
    [
      data.waterlevel,
      bkkRiverRows,
      data.bkkrain,
      data.canal,
      bkkCanalRows,
      data.watergate,
      data.flow,
      data.bkkflow,
      data.floodroad,
      data.bkkroad,
      data.tide,
      data.rain,
      data.cctv,
      data.bkkcctv,
      data.livecctv,
      query,
      provinceFilter,
    ]
  );

  const waterTotalAlerts = riverAlerts.length + canalAlerts.length + bkkCanalAlerts.length;
  const roadTotalAlerts = roadAlerts.length + bkkRoadAlerts.length;

  const waterTabFilteredCount =
    selectedRows('bkkriver').length +
    selectedRows('bkkflow').length +
    selectedRows('waterlevel').length +
    selectedRows('flow').length +
    selectedRows('canal').length +
    selectedRows('bkkcanal').length;

  const roadsTabFilteredCount = selectedRows('bkkroad').length + selectedRows('floodroad').length;
  const infraTabFilteredCount = selectedRows('watergate').length;
  const camerasTabFilteredCount =
    selectedRows('livecctv').length + selectedRows('bkkcctv').length + selectedRows('cctv').length;

  const activeSectionMeta = sections.find((s) => s[0] === active);

  return (
    <div className="site-shell">
      <header className="masthead">
        <div className="container masthead-inner">
          <button type="button" className="brand" onClick={() => setActive('overview')}>
            <span className="brand-mark" aria-hidden="true">
              <Waves size={18} strokeWidth={1.85} />
            </span>
            <span>
              <strong className="brand-title">เฝ้าระวังน้ำไทย</strong>
              <span className="brand-subtitle">ศูนย์รวมข้อมูลสถานีตรวจวัดน้ำสาธารณะ</span>
            </span>
          </button>

          <div className="provenance-rail">
            <button
              type="button"
              className={`provenance-pill ${availableFeeds > 0 ? 'is-online' : settledFeeds > 0 ? 'is-offline' : ''}`}
              onClick={() => setActive('sources')}
              title="ดูสถานะการเชื่อมต่อทั้ง 18 แหล่งข้อมูล"
            >
              <Radio size={14} strokeWidth={1.75} aria-hidden="true" />
              <span className="provenance-pill-label">แหล่งข้อมูลสด</span>
              <span className="mono">
                {availableFeeds}/{feeds.length}
              </span>
            </button>

            <span className="provenance-time mono" aria-label="เวลาตรวจสอบข้อมูลล่าสุด">
              {checkedAt ? `ตรวจล่าสุด ${thaiClockFormatter.format(checkedAt)} น.` : 'กำลังเชื่อมต่อ…'}
            </span>

            <button type="button" className="btn-primary" onClick={load} disabled={refreshing}>
              <RefreshCw size={15} strokeWidth={1.75} className={refreshing ? 'spin' : ''} aria-hidden="true" />
              <span>{refreshing ? 'กำลังตรวจ...' : 'อัปเดตข้อมูล'}</span>
            </button>
          </div>
        </div>
      </header>

      <nav className="section-nav" aria-label="หมวดหมู่ข้อมูล">
        <div className="container nav-scroll">
          <div className="nav-inner" role="tablist">
            {sections.map(([id, label, Icon]) => {
              const badgeCount = id === 'water' ? waterTotalAlerts : id === 'roads' ? roadTotalAlerts : 0;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active === id}
                  className={active === id ? 'nav-item active' : 'nav-item'}
                  onClick={() => setActive(id)}
                >
                  <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{label}</span>
                  {badgeCount > 0 && (
                    <span className="nav-count is-critical" aria-label={`${badgeCount} จุดถึงเกณฑ์`}>
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main id="main-content" className="main-content container">
        {active === 'overview' && (
          <div className="page-header">
            <div className="page-header-copy">
              <h1>สถานการณ์น้ำประเทศไทย</h1>
              <p>
                ข้อมูลจากสถานีตรวจวัดสาธารณะ แยกเวลาวัดจริงจากเวลาดึงระบบ · ไม่แทนที่ค่าเดิมเมื่อแหล่งต้นทางขัดข้อง
              </p>
            </div>
            <div className="honesty-note" role="note">
              <Info size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>ข้อมูลเฝ้าระวังเบื้องต้น ไม่ใช่ประกาศแจ้งเตือนภัยอย่างเป็นทางการ</span>
            </div>
          </div>
        )}

        {active === 'overview' && (
          <div className="summary-grid" aria-label="ตัวเลขสถานการณ์ล่าสุด">
            {!state.waterlevel ? (
              <SummarySkeleton />
            ) : (
              <Summary
                title="แม่น้ำถึงเกณฑ์วิกฤต"
                value={state.waterlevel?.ok ? riverAlerts.length.toLocaleString('th-TH') : '—'}
                detail={
                  state.waterlevel?.ok
                    ? `จาก ${rows('waterlevel').length.toLocaleString('th-TH')} สถานี · ≤6 ชม.`
                    : 'ต้นทางยังเชื่อมต่อไม่ได้'
                }
                tone="critical"
                hasAlert={state.waterlevel?.ok && riverAlerts.length > 0}
                onClick={() => setActive('water')}
              />
            )}

            {!state.canal && !state.bkkcanal ? (
              <SummarySkeleton />
            ) : (
              <Summary
                title="คลองถึงเกณฑ์วิกฤต"
                value={state.canal?.ok || state.bkkcanal?.ok ? (canalAlerts.length + bkkCanalAlerts.length).toLocaleString('th-TH') : '—'}
                detail={
                  state.canal?.ok || state.bkkcanal?.ok
                    ? `ThaiWater ${rows('canal').length.toLocaleString('th-TH')} · กทม. ${rows('bkkcanal').length.toLocaleString('th-TH')}`
                    : 'ต้นทางยังเชื่อมต่อไม่ได้'
                }
                tone="warning"
                hasAlert={(state.canal?.ok || state.bkkcanal?.ok) && canalAlerts.length + bkkCanalAlerts.length > 0}
                onClick={() => setActive('water')}
              />
            )}

            {!state.floodroad && !state.bkkroad ? (
              <SummarySkeleton />
            ) : (
              <Summary
                title="จุดถนนมีน้ำขัง (สด)"
                value={state.floodroad?.ok || state.bkkroad?.ok ? roadTotalAlerts.toLocaleString('th-TH') : '—'}
                detail={
                  state.floodroad?.ok || state.bkkroad?.ok
                    ? `ThaiWater ${rows('floodroad').length.toLocaleString('th-TH')} · กทม. ${rows('bkkroad').length.toLocaleString('th-TH')}`
                    : 'ต้นทางยังเชื่อมต่อไม่ได้'
                }
                tone="accent"
                hasAlert={(state.floodroad?.ok || state.bkkroad?.ok) && roadTotalAlerts > 0}
                onClick={() => setActive('roads')}
              />
            )}

            {!state.rain && !state.bkkrain ? (
              <SummarySkeleton />
            ) : (
              <Summary
                title="ฝนสูงสุด 24 ชม. (สด)"
                value={maxRain ? `${maxRain.rain_24h} มม.` : '—'}
                detail={maxRain ? `${name(maxRain, 'rain')} · ${province(maxRain)}` : 'ยังไม่มีข้อมูลฝนสด'}
                tone="accent"
                hasAlert={Boolean(maxRain && Number(maxRain.rain_24h) >= 35)}
                onClick={() => setActive('weather')}
              />
            )}
          </div>
        )}

        {active !== 'sources' && active !== 'help' && (
          <div className="toolbar">
            <div className="toolbar-title">
              {active === 'overview' ? <h2>ค้นหาและกรองพื้นที่</h2> : <h1>{activeSectionMeta?.[1]}</h1>}
              <span className="toolbar-sub">กรองร่วมกันทั้งแผนที่ ตาราง และกล้อง</span>
            </div>

            <div className="filters">
              <label className="search-box">
                <Search size={16} strokeWidth={1.75} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="ค้นหาสถานีหรือพื้นที่"
                  placeholder="ค้นหาสถานี เขต จังหวัด หรือรหัส"
                  value={inputQuery}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {inputQuery && (
                  <button
                    type="button"
                    className="search-clear"
                    aria-label="ล้างคำค้นหา"
                    onClick={() => setQuery('')}
                  >
                    <X size={14} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
              </label>

              <select
                className="province-select"
                aria-label="เลือกจังหวัด"
                value={provinceFilter}
                onChange={(e) => setProvinceFilter(e.target.value)}
              >
                <option value="all">ทุกจังหวัด</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {hasActiveFilters && active !== 'sources' && active !== 'help' && (
          <div className="active-filter-bar" role="status" aria-atomic="true">
            <span>กำลังกรอง:</span>
            {provinceFilter !== 'all' && <span className="filter-tag">จังหวัด: {provinceFilter}</span>}
            {inputQuery.trim() && <span className="filter-tag">คำค้น: “{inputQuery.trim()}”</span>}
            <button type="button" className="btn-ghost" onClick={clearFilters}>
              ล้างตัวกรอง
            </button>
          </div>
        )}

        {query.trim() && (
          <GlobalSearchResults
            results={searchResults}
            query={query}
            onSelect={selectSearchResult}
            onClear={clearFilters}
          />
        )}

        {active === 'overview' && (
          <>
            <div className="overview-grid">
              <section className="panel map-panel" aria-labelledby="map-heading">
                <div className="panel-heading">
                  <div className="panel-heading-text">
                    <h2 id="map-heading">แผนที่สถานีตรวจวัด</h2>
                    <p>จุดที่มีพิกัดจากต้นทาง · เปิดหรือปิดชั้นข้อมูลและคลิกหมุดเพื่อดูรายละเอียด</p>
                  </div>
                  <span className="count-meta">ประเทศไทย</span>
                </div>
                <MapComponent
                  {...mapData}
                  focusPoint={focusPoint}
                  searchKey={`${query}|${provinceFilter}`}
                  onOpenCctv={setSelectedCamera}
                  reports={reports}
                />
              </section>

              <aside className="panel alerts-panel" aria-labelledby="alerts-heading">
                <div className="panel-heading">
                  <div className="panel-heading-text">
                    <h2 id="alerts-heading">จุดที่ถึงเกณฑ์</h2>
                    <p>เฉพาะค่าที่วัดไม่เกิน 6 ชั่วโมง · คลิกเพื่อซูมบนแผนที่</p>
                  </div>
                  <span className="count-meta">{prioritizedAlerts.length.toLocaleString('th-TH')} จุด</span>
                </div>

                <div className="alerts-list">
                  {initialLoading ? (
                    <div style={{ padding: 16, display: 'grid', gap: 12 }}>
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <div key={idx} style={{ display: 'grid', gap: 6 }}>
                          <div className="skeleton-block skeleton-line" />
                          <div className="skeleton-block skeleton-sub" />
                        </div>
                      ))}
                    </div>
                  ) : prioritizedAlerts.length ? (
                    prioritizedAlerts.slice(0, 20).map(({ item, key }, i) => {
                      const sev = severity(item, key);
                      const isWarning = sev === 2;
                      const value =
                        key === 'waterlevel' || key === 'bkkriver'
                          ? item.waterlevel_msl ?? item.waterlevel_m
                          : key === 'canal' || key === 'bkkcanal'
                            ? item.canal_value
                            : item.floodroad_value;
                      const unit = key === 'floodroad' || key === 'bkkroad' ? ' ซม.' : ' ม.';
                      return (
                        <button
                          type="button"
                          className={`alert-item ${isWarning ? 'is-warning' : ''}`}
                          key={`${key}-${item.id || i}`}
                          onClick={() => focusAlertOnMap(item, key)}
                        >
                          <div className="alert-item-main">
                            <div className="alert-item-top">
                              <StatusBadge
                                tone={isWarning ? 'warning' : 'critical'}
                                label={isWarning ? 'เฝ้าระวัง' : 'วิกฤต'}
                              />
                              <span className="alert-item-title">{name(item, key)}</span>
                            </div>
                            <span className="alert-item-meta num">
                              {province(item)} · {time(readingTime(item, key))}
                            </span>
                          </div>
                          <div className="alert-item-right">
                            <span className="alert-item-reading">{fmt(value, unit)}</span>
                            <span className="alert-item-locate">ดูพิกัด</span>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <Empty
                      title={availableFeeds ? 'ยังไม่มีจุดที่ถึงเกณฑ์' : 'กำลังรอข้อมูลจากแหล่งต้นทาง'}
                      label={
                        availableFeeds
                          ? 'ทุกสถานีที่เชื่อมต่อและส่งค่าภายใน 6 ชั่วโมงอยู่ในเกณฑ์ปกติ'
                          : 'ระบบกำลังตรวจสอบแหล่งข้อมูลทั้ง 18 แหล่ง'
                      }
                    />
                  )}
                </div>

                <div className="alerts-footer">
                  <button type="button" className="btn-secondary" onClick={() => setActive('water')}>
                    <span>ดูตารางแม่น้ำและคลองทั้งหมด</span>
                    <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </aside>
            </div>

            <NewsStrip items={rows('news')} />
          </>
        )}

        {active === 'water' && (
          <div className="content-stack">
            <Section
              title="เจ้าพระยาและแนวโน้มระดับน้ำ"
              subtitle="ข้อมูล สสน. และสำนักการระบายน้ำ กทม. ผ่าน POPNIX Flood · เทียบประมาณ 1 ชั่วโมงก่อน"
              feed={state.bkkriver}
              code="bkkriver"
            >
              <DataTable
                items={selectedRows('bkkriver')}
                columns={['จุดวัด / ลำน้ำ', 'ระดับน้ำ ม.รทก.', 'สถานะ', 'เปลี่ยนประมาณ 1 ชม.', 'เวลาวัด']}
                numericCols={[1, 3, 4]}
                render={(item) => [
                  <Place key="p" item={item} type="bkkriver" />,
                  fmt(item.waterlevel_msl, ' ม.'),
                  <RiverStatusBadge key="s" item={item} type="bkkriver" />,
                  <TrendCell key="t" delta={item.delta} />,
                  time(item.waterlevel_datetime),
                ]}
              />
            </Section>

            <Section
              title="การไหลและความเร็วกระแสน้ำ กทม."
              subtitle="ข้อมูลสำนักการระบายน้ำ กรุงเทพมหานคร ผ่าน POPNIX Flood (flood.pop.in.th)"
              feed={state.bkkflow}
              code="bkkflow"
            >
              <DataTable
                items={selectedRows('bkkflow')}
                columns={['จุดวัด / เขต', 'อัตราการไหล', 'ความเร็ว', 'พื้นที่หน้าตัด', 'เวลาวัด']}
                numericCols={[1, 2, 3, 4]}
                render={(item) => [
                  <Place key="p" item={item} type="bkkflow" />,
                  fmt(item.flow_value, ' ลบ.ม./วินาที'),
                  fmt(item.speed, ' ม./วินาที'),
                  fmt(item.area, ' ตร.ม.'),
                  time(item.flow_datetime),
                ]}
              />
            </Section>

            <Section title="แม่น้ำและลำน้ำ" subtitle="ระดับและเกณฑ์สถานีจาก ThaiWater" feed={state.waterlevel} code="waterlevel">
              <DataTable
                items={selectedRows('waterlevel')}
                columns={['สถานี / พื้นที่', 'ระดับน้ำ', 'สถานะ', 'เวลาตรวจวัด']}
                numericCols={[1, 3]}
                render={(item) => [
                  <Place key="p" item={item} type="waterlevel" />,
                  fmt(item.waterlevel_msl ?? item.waterlevel_m, ' ม.'),
                  <RiverStatusBadge key="s" item={item} type="waterlevel" />,
                  time(item.waterlevel_datetime),
                ]}
              />
            </Section>

            <Section
              title="อัตราการไหล"
              subtitle="หน่วยลูกบาศก์เมตรต่อวินาที · ตรวจเวลาวัด เพราะบางสถานีส่งค่าล่าช้า"
              feed={state.flow}
              code="flow"
            >
              <DataTable
                items={selectedRows('flow')}
                columns={['สถานี / พื้นที่', 'อัตราการไหล', 'ความสด', 'เวลาตรวจวัด']}
                numericCols={[1, 3]}
                render={(item) => {
                  const isFresh = dateAge(item.flow_datetime) !== null && dateAge(item.flow_datetime) < 6 * 60 * 60 * 1000;
                  return [
                    <Place key="p" item={item} type="flow" />,
                    fmt(item.flow_value, ' ลบ.ม./วินาที'),
                    <StatusBadge key="f" tone={isFresh ? 'ok' : 'stale'} label={isFresh ? 'วัดไม่เกิน 6 ชม.' : 'ข้อมูลเก่า'} />,
                    time(item.flow_datetime),
                  ];
                }}
              />
            </Section>

            <Section title="คลอง" subtitle="เกณฑ์วิกฤตตามแต่ละสถานี" feed={state.canal} code="canal">
              <DataTable
                items={selectedRows('canal')}
                columns={['คลอง / พื้นที่', 'ระดับน้ำ', 'เกณฑ์วิกฤต', 'สถานะ', 'เวลาตรวจวัด']}
                numericCols={[1, 2, 4]}
                render={(item) => [
                  <Place key="p" item={item} type="canal" />,
                  fmt(item.canal_value, ' ม.'),
                  fmt(item.station?.critical_level, ' ม.'),
                  <CanalStatusBadge key="s" item={item} type="canal" />,
                  time(item.canal_datetime),
                ]}
              />
            </Section>

            <Section
              title="คลอง กทม. เพิ่มเติม"
              subtitle="ข้อมูลสำนักการระบายน้ำ กรุงเทพมหานคร ผ่าน POPNIX Flood · เฉพาะจุดที่ออนไลน์"
              feed={state.bkkcanal}
              code="bkkcanal"
            >
              <DataTable
                items={selectedRows('bkkcanal')}
                columns={['คลอง / เขต', 'ระดับน้ำ ม.รทก.', 'เฝ้าระวัง / วิกฤต', 'เปลี่ยน 60 นาที', 'เวลาตรวจวัด']}
                numericCols={[1, 2, 3, 4]}
                render={(item) => [
                  <Place key="p" item={item} type="bkkcanal" />,
                  fmt(item.canal_value, ' ม.'),
                  `${fmt(item.station?.warning_level)} / ${fmt(item.station?.critical_level)} ม.`,
                  <TrendCell key="t" delta={item.delta} />,
                  time(item.canal_datetime),
                ]}
              />
            </Section>

            {hasActiveFilters && waterTabFilteredCount === 0 && (
              <div className="panel">
                <Empty
                  title="ไม่พบสถานีแม่น้ำหรือคลองตามตัวกรองที่เลือก"
                  label="ลองเปลี่ยนจังหวัด คำค้นหา หรือกดล้างตัวกรองเพื่อดูข้อมูลทั้งหมด"
                  action={
                    <button type="button" className="btn-secondary" onClick={clearFilters}>
                      ล้างตัวกรอง
                    </button>
                  }
                />
              </div>
            )}
          </div>
        )}

        {active === 'weather' && (
          <div className="content-stack">
            <WeatherMap />

            <div className="quick-links">
              <a className="quick-link-card" href="https://satda.tmd.go.th/" target="_blank" rel="noreferrer">
                <span className="quick-link-lead">
                  <CloudRain size={17} strokeWidth={1.75} aria-hidden="true" />
                  <span>เรดาร์ฝนทั่วประเทศ กรมอุตุนิยมวิทยา</span>
                </span>
                <ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" />
              </a>
              <a className="quick-link-card" href="https://www.tmd.go.th/" target="_blank" rel="noreferrer">
                <span className="quick-link-lead">
                  <Wind size={17} strokeWidth={1.75} aria-hidden="true" />
                  <span>ประกาศและพยากรณ์อากาศ กรมอุตุฯ</span>
                </span>
                <ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" />
              </a>
              <a
                className="quick-link-card"
                href="https://www.thaiwater.net/risk-rainfall-3-day-forecast"
                target="_blank"
                rel="noreferrer"
              >
                <span className="quick-link-lead">
                  <CloudRain size={17} strokeWidth={1.75} aria-hidden="true" />
                  <span>แนวโน้มฝน 3 วัน ThaiWater</span>
                </span>
                <ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>

            <Section
              title="ฝน กทม. และปริมณฑลเพิ่มเติม"
              subtitle="ข้อมูล สสน. และสำนักการระบายน้ำ กรุงเทพมหานคร ผ่าน POPNIX Flood"
              feed={state.bkkrain}
              code="bkkrain"
            >
              <DataTable
                items={selectedRows('bkkrain')}
                columns={['จุดวัด / เขต', 'ฝน 24 ชม.', 'ฝน 3 ชม.', 'ฝน 1 ชม.', 'เวลาวัด']}
                numericCols={[1, 2, 3, 4]}
                render={(item) => [
                  <Place key="p" item={item} type="bkkrain" />,
                  fmt(item.rain_24h, ' มม.'),
                  fmt(item.rain_3h, ' มม.'),
                  fmt(item.rain_1h, ' มม.'),
                  time(item.rainfall_datetime),
                ]}
              />
            </Section>

            <Section
              title="ฝนสะสม 24 ชั่วโมง"
              subtitle="ค่าจากสถานีตรวจวัด ไม่ใช่ภาพเรดาร์หรือพยากรณ์"
              feed={state.rain}
              code="rain"
            >
              <DataTable
                items={selectedRows('rain')}
                columns={['สถานี / พื้นที่', 'ฝน 24 ชม.', 'ฝน 1 ชม.', 'เวลาตรวจวัด']}
                numericCols={[1, 2, 3]}
                render={(item) => [
                  <Place key="p" item={item} type="rain" />,
                  fmt(item.rain_24h, ' มม.'),
                  fmt(item.rain_1h, ' มม.'),
                  time(item.rainfall_datetime),
                ]}
              />
            </Section>

            <Section
              title="ข้อมูลพายุ"
              subtitle="แสดงรายการเมื่อแหล่งต้นทางส่งข้อมูล · ตรวจประกาศอย่างเป็นทางการก่อนเสมอ"
              feed={state.storm}
              code="storm"
              alwaysShowWhenOk
            >
              <div className="simple-note">
                {rows('storm').length
                  ? `พบข้อมูลพายุ ${rows('storm').length} รายการจากต้นทาง`
                  : 'ต้นทางไม่ส่งรายการพายุในขณะนี้'}{' '}
                ·{' '}
                <a href="https://www.tmd.go.th/" target="_blank" rel="noreferrer">
                  ดูประกาศกรมอุตุนิยมวิทยา ↗
                </a>
              </div>
            </Section>
          </div>
        )}

        {active === 'tide' && (
          <div className="content-stack">
            <Section
              title="น้ำขึ้นลงปากแม่น้ำเจ้าพระยา วันนี้"
              subtitle="ข้อมูลคาดการณ์ สำนักการระบายน้ำ กรุงเทพมหานคร ผ่าน POPNIX Flood"
              feed={state.bkktide}
              code="bkktide"
            >
              <DataTable
                items={rows('bkktide')}
                columns={['พื้นที่', 'วันพยากรณ์', 'น้ำสูงช่วงเช้า', 'น้ำสูงช่วงเย็น', 'น้ำต่ำช่วงเช้า', 'น้ำต่ำช่วงเย็น']}
                numericCols={[1, 2, 3, 4, 5]}
                render={(item) => [
                  <strong key="p" style={{ fontWeight: 500 }}>
                    {item.name_th}
                  </strong>,
                  item.date,
                  `${fmt(item.high_am?.v, ' ม.')} · ${item.high_am?.t || '—'}`,
                  `${fmt(item.high_pm?.v, ' ม.')} · ${item.high_pm?.t || '—'}`,
                  `${fmt(item.low_am?.v, ' ม.')} · ${item.low_am?.t || '—'}`,
                  `${fmt(item.low_pm?.v, ' ม.')} · ${item.low_pm?.t || '—'}`,
                ]}
              />
            </Section>

            <Section
              title="พยากรณ์ระดับน้ำทะเล"
              subtitle="ค่าจากแบบจำลอง FEWS · วันพยากรณ์ระบุเป็นรายสถานี ไม่ใช่ระดับน้ำที่วัดได้ขณะนี้"
              feed={state.tide}
              code="tide"
              alwaysShowStatus
            >
              <DataTable
                items={rows('tide')}
                columns={['สถานีชายฝั่ง', 'วันพยากรณ์', 'สูงสุด / เวลา', 'ต่ำสุด / เวลา']}
                numericCols={[1, 2, 3]}
                render={(item) => [
                  <strong key="p" style={{ fontWeight: 500 }}>
                    {item.name_th || item.code}
                  </strong>,
                  item.date || 'ไม่ระบุ',
                  `${fmt(item.max_value, ' ม.')} · ${item.max_time || '—'}`,
                  `${fmt(item.min_value, ' ม.')} · ${item.min_time || '—'}`,
                ]}
              />
            </Section>
          </div>
        )}

        {active === 'infrastructure' && (
          <div className="content-stack">
            <Section
              title="ประตูระบายน้ำและจุดตรวจวัดโครงสร้าง"
              subtitle="ชุดนี้เป็นจุดวัดประตูน้ำ ยังไม่มีข้อมูลสถานะเครื่องสูบจากต้นทาง"
              feed={state.watergate}
              code="watergate"
            >
              <DataTable
                items={selectedRows('watergate')}
                columns={['สถานี / พื้นที่', 'เหนือน้ำ', 'ท้ายน้ำ', 'เวลาตรวจวัด']}
                numericCols={[1, 2, 3]}
                render={(item) => [
                  <Place key="p" item={item} type="watergate" />,
                  fmt(item.watergate_in, ' ม.'),
                  fmt(item.watergate_out, ' ม.'),
                  time(item.watergate_datetime_in || item.watergate_datetime_out),
                ]}
              />
            </Section>

            {hasActiveFilters && infraTabFilteredCount === 0 && (
              <div className="panel">
                <Empty
                  title="ไม่พบสถานีประตูระบายน้ำตามตัวกรองที่เลือก"
                  label="ลองเปลี่ยนพื้นที่ค้นหาหรือล้างตัวกรองเพื่อดูสถานีทั้งหมด"
                  action={
                    <button type="button" className="btn-secondary" onClick={clearFilters}>
                      ล้างตัวกรอง
                    </button>
                  }
                />
              </div>
            )}
          </div>
        )}

        {active === 'roads' && (
          <div className="content-stack">
            <Section
              title="ถนน กทม. เพิ่มเติม"
              subtitle="ข้อมูลสำนักการระบายน้ำ กรุงเทพมหานคร ผ่าน POPNIX Flood · เฉพาะจุดที่ออนไลน์"
              feed={state.bkkroad}
              code="bkkroad"
            >
              <DataTable
                items={selectedRows('bkkroad')}
                columns={['ถนน / เขต', 'ระดับน้ำ', 'สถานะ', 'เวลาตรวจวัด']}
                numericCols={[1, 3]}
                render={(item) => [
                  <Place key="p" item={item} type="bkkroad" />,
                  fmt(item.floodroad_value, ' ซม.'),
                  <RoadStatusBadge key="s" item={item} />,
                  time(item.floodroad_datetime),
                ]}
              />
            </Section>

            <Section
              title="น้ำท่วมผิวถนน"
              subtitle="ระดับน้ำตามเซนเซอร์และรายการที่ต้นทางเปิดเผย"
              feed={state.floodroad}
              code="floodroad"
            >
              <DataTable
                items={selectedRows('floodroad')}
                columns={['ถนน / พื้นที่', 'ระดับน้ำ', 'สถานะ', 'เวลาตรวจวัด']}
                numericCols={[1, 3]}
                render={(item) => [
                  <Place key="p" item={item} type="floodroad" />,
                  fmt(item.floodroad_value, ' ซม.'),
                  <RoadStatusBadge key="s" item={item} />,
                  time(item.floodroad_datetime),
                ]}
              />
            </Section>

            {hasActiveFilters && roadsTabFilteredCount === 0 && (
              <div className="panel">
                <Empty
                  title="ไม่พบจุดตรวจวัดถนนตามตัวกรองที่เลือก"
                  label="เซนเซอร์ถนนส่วนใหญ่ติดตั้งในเขตกรุงเทพมหานครและปริมณฑล ลองกดล้างตัวกรองเพื่อดูทั้งหมด"
                  action={
                    <button type="button" className="btn-secondary" onClick={clearFilters}>
                      ล้างตัวกรอง
                    </button>
                  }
                />
              </div>
            )}
          </div>
        )}

        {active === 'cameras' && (
          <div className="content-stack">
            <Section
              title="กล้องสตรีมสดทั่วประเทศ"
              subtitle="ดัชนีสตรีมสาธารณะจาก MAHOLAN CCTV · แสดงเฉพาะภาพที่โหลดได้ · สตรีมต้นทางอาจหยุดได้ทุกเวลา"
              feed={state.livecctv}
              code="livecctv"
            >
              <CameraGallery
                cameras={selectedRows('livecctv')}
                onSelect={setSelectedCamera}
                source={`live-${query}-${provinceFilter}-${state.livecctv?.timestamp || 0}`}
              />
            </Section>

            <Section
              title="กล้อง กทม. ภาพใหม่ไม่เกิน 15 นาที"
              subtitle="ข้อมูลสำนักการระบายน้ำ กรุงเทพมหานคร ผ่าน POPNIX Flood · กล้องจราจรและจุดตรวจน้ำท่วม"
              feed={state.bkkcctv}
              code="bkkcctv"
            >
              <CameraGallery
                cameras={selectedRows('bkkcctv')}
                onSelect={setSelectedCamera}
                source={`bkk-${query}-${provinceFilter}-${state.bkkcctv?.timestamp || 0}`}
              />
            </Section>

            <Section
              title="กล้องจากรายการที่เปิดเผย"
              subtitle="จำนวนกล้องคือรายการที่ API ส่งมา ไม่ยืนยันว่าเปิดภาพได้ทุกตัว"
              feed={state.cctv}
              code="cctv"
            >
              <CameraGallery
                cameras={selectedRows('cctv')}
                onSelect={setSelectedCamera}
                source={`thaiwater-${query}-${provinceFilter}-${state.cctv?.timestamp || 0}`}
              />
            </Section>

            {hasActiveFilters && camerasTabFilteredCount === 0 && (
              <div className="panel">
                <Empty
                  title="ไม่พบกล้อง CCTV ในพื้นที่ที่ค้นหา"
                  label="ลองเปลี่ยนชื่อเขต จังหวัด หรือล้างตัวกรองเพื่อดูกล้องทั้งหมดที่พร้อมเปิด"
                  action={
                    <button type="button" className="btn-secondary" onClick={clearFilters}>
                      ล้างตัวกรอง
                    </button>
                  }
                />
              </div>
            )}
          </div>
        )}

        {active === 'help' && (
          <div className="help-grid">
            <section className="panel help-card is-emergency">
              <h2>
                <PhoneCall size={17} strokeWidth={1.75} aria-hidden="true" />
                ต้องการความช่วยเหลือขณะนี้
              </h2>
              <p>ติดต่อกรมป้องกันและบรรเทาสาธารณภัย (ปภ.) เพื่อแจ้งเหตุฉุกเฉินและประสานหน่วยงานในพื้นที่ตลอด 24 ชั่วโมง</p>
              <div className="help-actions">
                <a className="help-hotline" href="tel:1784">
                  <PhoneCall size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>โทร 1784</span>
                </a>
                <a className="btn-secondary" href="https://www.disaster.go.th/home" target="_blank" rel="noreferrer">
                  <span>เว็บไซต์ ปภ. และประกาศทางการ</span>
                  <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </section>

            <section className="panel help-card">
              <h2>
                <LifeBuoy size={17} strokeWidth={1.75} aria-hidden="true" />
                จุดพักพิงและข้อมูลชุมชน
              </h2>
              <p>ดูรายการอัปเดตและจุดช่วยเหลือจากเครือข่ายภาคประชาชน โปรดตรวจเวลารายงานและยืนยันกับพื้นที่ก่อนเดินทาง</p>
              <div className="help-actions">
                <a className="btn-secondary" href="https://flood69.peoplesparty.or.th/#events" target="_blank" rel="noreferrer">
                  <span>เปิดหน้าเหตุการณ์และจุดช่วยเหลือ</span>
                  <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </section>

            <div className="help-wide">
              <CommunityReports reports={reports} provinces={provinces} error={reportsError} onCreated={loadReports} />
            </div>
          </div>
        )}

        {active === 'sources' && (
          <section className="panel" aria-labelledby="sources-heading">
            <div className="panel-heading">
              <div className="panel-heading-text">
                <h1 id="sources-heading" style={{ fontSize: '1.0625rem', fontWeight: 600 }}>
                  สถานะและที่มาของข้อมูล
                </h1>
                <p>จำนวนรายการหมายถึงสิ่งที่ต้นทางส่งมาในรอบล่าสุด ไม่ใช่จำนวนสถานีทั้งหมดในประเทศไทย</p>
              </div>
            </div>

            <div className="source-summary-strip" role="status" aria-atomic="true">
              <StatusBadge tone="ok" label={`ออนไลน์ ${availableFeeds} แหล่ง`} />
              {failedFeeds > 0 && <StatusBadge tone="critical" label={`เชื่อมต่อไม่ได้ ${failedFeeds} แหล่ง`} />}
              {feeds.length - settledFeeds > 0 && (
                <StatusBadge tone="stale" label={`กำลังตรวจสอบ ${feeds.length - settledFeeds} แหล่ง`} />
              )}
            </div>

            <div className="source-grid">
              {feeds.map((feed) => {
                const feedState = state[feed.key];
                const tone = feedState?.ok ? 'ok' : feedState ? 'critical' : 'stale';
                const statusText = feedState?.ok ? 'ออนไลน์' : feedState ? 'ขัดข้อง' : 'กำลังตรวจ';
                return (
                  <div className="source-card" key={feed.key}>
                    <div className="source-card-top">
                      <strong>{feed.label}</strong>
                      <StatusBadge tone={tone} label={statusText} />
                    </div>
                    <p>
                      {feedState?.ok
                        ? `${feedState.count.toLocaleString('th-TH')} รายการ · ดึงสำเร็จ ${
                            feedState.timestamp
                              ? new Date(feedState.timestamp).toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok' })
                              : ''
                          }${
                            feedState.freshCount != null
                              ? ` · ${
                                  feed.key === 'bkkcctv'
                                    ? 'ภาพไม่เกิน 15 นาที'
                                    : feed.key === 'news'
                                      ? 'เผยแพร่ไม่เกิน 6 ชม.'
                                      : 'วัดไม่เกิน 6 ชม.'
                                } ${feedState.freshCount.toLocaleString('th-TH')}`
                              : ''
                          }`
                        : feedState
                          ? `เชื่อมต่อไม่ได้ · ${feedState.error}`
                          : 'กำลังตรวจสอบแหล่งต้นทาง...'}
                    </p>
                    <a href={feed.url} target="_blank" rel="noreferrer">
                      <span>เปิดแหล่งข้อมูล</span>
                      <ExternalLink size={13} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  </div>
                );
              })}
            </div>

            <p className="source-foot">
              ยังไม่ครอบคลุมกล้องทุกหน่วยงาน ผังเมือง เส้นคลองทุกสาย หรือภาพดาวเทียม Google · รายงานประชาชนแยกจากข้อมูลหน่วยงานและยังไม่ผ่านการยืนยัน
            </p>

            <div className="reference-links">
              <strong>เว็บอ้างอิงที่สำรวจ:</strong>
              <a href="https://flood.pop.in.th/" target="_blank" rel="noreferrer">
                POPNIX Flood
              </a>
              <a href="https://floodbangkok.bangkok.go.th/" target="_blank" rel="noreferrer">
                น้ำท่วมถนน กทม.
              </a>
              <a href="https://faonam.com/p/12" target="_blank" rel="noreferrer">
                เฝ้าน้ำ นนทบุรี
              </a>
              <a href="https://cctv.maholan.net/" target="_blank" rel="noreferrer">
                Flood CCTV Thailand
              </a>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>ข้อมูลเพื่อเฝ้าระวังเบื้องต้น · เมื่อต้องการความช่วยเหลือฉุกเฉิน โทร 1784 หรือติดต่อหน่วยงานในพื้นที่</span>
          <div className="footer-links">
            <a href="https://www.thaiwater.net/" target="_blank" rel="noreferrer">
              ThaiWater
            </a>
            <a href="https://www.tmd.go.th/" target="_blank" rel="noreferrer">
              กรมอุตุนิยมวิทยา
            </a>
            <button type="button" className="btn-ghost" onClick={() => setActive('sources')}>
              สถานะแหล่งข้อมูล
            </button>
          </div>
        </div>
      </footer>

      {selectedCamera && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="camera-modal-title"
          onClick={() => setSelectedCamera(null)}
        >
          <div className="camera-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 id="camera-modal-title">{name(selectedCamera, 'cctv')}</h2>
                <p className="num">
                  {province(selectedCamera)} ·{' '}
                  {selectedCamera.image_timestamp
                    ? `ภาพล่าสุด ${new Date(selectedCamera.image_timestamp).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}`
                    : 'ไม่ระบุเวลาภาพ'}{' '}
                  · {selectedCamera.agency?.agency_shortname?.th || 'ไม่ระบุหน่วยงาน'}
                </p>
              </div>
              <button type="button" className="modal-close" onClick={() => setSelectedCamera(null)}>
                <X size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>ปิด</span>
              </button>
            </div>

            <div className="modal-body">
              {selectedCamera.stream_url ? (
                <LiveCameraPlayer camera={selectedCamera} />
              ) : (
                <CameraImage camera={selectedCamera} className="camera-large" />
              )}
            </div>

            <div className="modal-footer">
              <span>ภาพและสตรีมดึงจากต้นทางโดยตรง อาจล่าช้าหรือหยุดชั่วคราวตามแหล่งเผยแพร่</span>
              {/^https?:\/\//.test(selectedCamera.cctv_url || '') && (
                <a className="source-inline" href={selectedCamera.cctv_url} target="_blank" rel="noreferrer">
                  <span>เปิดภาพที่ต้นทาง</span>
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Summary({ title, value, detail, tone, hasAlert, onClick }) {
  return (
    <button
      type="button"
      className={`summary-card tone-${tone} ${hasAlert ? 'has-alert' : ''}`}
      onClick={onClick}
    >
      <span className="summary-card-label">{title}</span>
      <strong className="summary-card-value">{value}</strong>
      <small className="summary-card-detail">{detail}</small>
    </button>
  );
}

function SummarySkeleton() {
  return (
    <div className="summary-card" aria-busy="true" aria-label="กำลังโหลดข้อมูลสรุป">
      <div className="skeleton-block skeleton-line" />
      <div className="skeleton-block skeleton-number" />
      <div className="skeleton-block skeleton-sub" />
    </div>
  );
}

function Empty({ title, label, action }) {
  return (
    <div className="empty-state">
      {title && <strong>{title}</strong>}
      <p>{label}</p>
      {action}
    </div>
  );
}

function Place({ item, type }) {
  return (
    <div className="place">
      <strong>{name(item, type)}</strong>
      <small>
        {item.geocode?.amphoe_name?.th ? `${item.geocode.amphoe_name.th} · ` : ''}
        {province(item)}
      </small>
    </div>
  );
}

function RiverStatusBadge({ item, type }) {
  const age = dateAge(readingTime(item, type));
  if (age === null || age >= 6 * 60 * 60 * 1000) {
    return <StatusBadge tone="stale" label="ข้อมูลเก่า" />;
  }
  if (crisis(item)) {
    return <StatusBadge tone="critical" label="วิกฤต/ล้นตลิ่ง" />;
  }
  if (riverRisk(item) === 2) {
    return <StatusBadge tone="warning" label="น้ำมาก" />;
  }
  return <StatusBadge tone="ok" label="ปกติ" />;
}

function CanalStatusBadge({ item, type }) {
  const sev = severity(item, type);
  if (sev < 0) return <StatusBadge tone="stale" label="ข้อมูลเก่า" />;
  if (sev === 3) return <StatusBadge tone="critical" label="ถึงเกณฑ์วิกฤต" />;
  if (sev === 2) return <StatusBadge tone="warning" label="เฝ้าระวัง" />;
  return <StatusBadge tone="ok" label="ปกติ" />;
}

function RoadStatusBadge({ item }) {
  const age = dateAge(item.floodroad_datetime);
  if (age === null || age >= 6 * 60 * 60 * 1000) {
    return <StatusBadge tone="stale" label="ข้อมูลเก่า" />;
  }
  const depth = numeric(item.floodroad_value);
  if (depth !== null && depth > 10) return <StatusBadge tone="critical" label="มีน้ำขังสูง" />;
  if (depth !== null && depth > 0) return <StatusBadge tone="warning" label="มีน้ำขัง" />;
  return <StatusBadge tone="ok" label="ไม่พบระดับน้ำ" />;
}

function TrendCell({ delta }) {
  const change = numeric(delta);
  if (change === null) {
    return <span className="trend-pill is-flat">ไม่มีค่าเทียบ</span>;
  }
  const cm = Math.round(change * 100);
  if (change > 0) {
    return (
      <span className="trend-pill is-up">
        <ArrowUp size={13} strokeWidth={1.75} aria-hidden="true" />
        <span>+{cm} ซม.</span>
      </span>
    );
  }
  if (change < 0) {
    return (
      <span className="trend-pill is-down">
        <ArrowDown size={13} strokeWidth={1.75} aria-hidden="true" />
        <span>{cm} ซม.</span>
      </span>
    );
  }
  return (
    <span className="trend-pill is-flat">
      <Minus size={13} strokeWidth={1.75} aria-hidden="true" />
      <span>0 ซม.</span>
    </span>
  );
}

function Section({ title, subtitle, feed, code, alwaysShowWhenOk = false, alwaysShowStatus = false, children }) {
  const filteredCount = children?.props?.items?.length ?? children?.props?.cameras?.length;

  if (!alwaysShowStatus) {
    if (!feed?.ok) return null;
    if (!alwaysShowWhenOk && (!feed.count || filteredCount === 0)) return null;
  }

  return (
    <section className="panel data-section">
      <div className="panel-heading">
        <div className="panel-heading-text">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <div className="panel-actions">
          {feed?.ok ? (
            <span className="count-meta">
              {filteredCount != null && filteredCount !== feed.count
                ? `${filteredCount.toLocaleString('th-TH')} / `
                : ''}
              {feed.count.toLocaleString('th-TH')} รายการ
            </span>
          ) : (
            <StatusBadge tone={feed ? 'critical' : 'stale'} label={feed ? 'ไม่มีข้อมูลสด' : 'กำลังตรวจ'} />
          )}
        </div>
      </div>

      {feed?.ok ? (
        children
      ) : (
        <Empty
          title={feed ? 'ยังดึงข้อมูลสดจากต้นทางไม่ได้' : 'กำลังเชื่อมต่อแหล่งข้อมูล'}
          label={feed ? feed.error || 'กรุณาตรวจสอบแหล่งต้นทางโดยตรง' : 'รอการตอบกลับจากแหล่งข้อมูลสาธารณะ'}
        />
      )}

      <div className="section-footer">
        <a className="source-inline" href={feeds.find((f) => f.key === code)?.url} target="_blank" rel="noreferrer">
          <span>ตรวจสอบแหล่งข้อมูลต้นทาง</span>
          <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function DataTable({ items, columns, numericCols = [], render }) {
  const [limit, setLimit] = useState(25);
  const [pageSize, setPageSize] = useState(25);

  useEffect(() => {
    const size = window.matchMedia('(max-width:720px)').matches ? 25 : 100;
    setLimit(size);
    setPageSize(size);
  }, []);

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c, idx) => (
              <th key={c} className={numericCols.includes(idx) ? 'col-num' : undefined}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.slice(0, limit).map((item, i) => (
            <tr key={item.id || item.station?.id || i}>
              {render(item).map((cell, j) => (
                <td key={j} data-label={columns[j]} className={numericCols.includes(j) ? 'col-num' : undefined}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && <Empty label="ไม่มีรายการตามเงื่อนไขที่เลือก" />}
      {items.length > limit && (
        <div className="load-more-wrap">
          <button type="button" className="btn-secondary" onClick={() => setLimit((n) => n + pageSize)}>
            ดูเพิ่มอีก {Math.min(pageSize, items.length - limit)} จาก {items.length.toLocaleString('th-TH')} รายการ
          </button>
        </div>
      )}
    </div>
  );
}
