'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Compass, Globe } from 'lucide-react';
import { riverRisk } from '@/lib/waterStatus';

const TYPES = [
  ['rivers', 'แม่น้ำ', '#0369a1'],
  ['canals', 'คลอง', '#0284c7'],
  ['watergates', 'ประตูน้ำ', '#0f764b'],
  ['flows', 'การไหล', '#0d6b80'],
  ['roads', 'ถนน', '#b45309'],
  ['tides', 'น้ำทะเล', '#0e7490'],
  ['rains', 'ฝน', '#2563eb'],
  ['cctvs', 'กล้อง', '#475569'],
  ['reports', 'ประชาชนแจ้ง', '#b91c1c'],
];

const number = value => (value === null || value === undefined || value === '' ? null : Number(value));
const validPoint = (lat, lng) =>
  Number.isFinite(number(lat)) && Number.isFinite(number(lng)) && number(lat) > 5 && number(lat) < 21 && number(lng) > 97 && number(lng) < 106;
const fresh = value => {
  if (!value) return false;
  const t = new Date(String(value).replace(' ', 'T') + (String(value).includes('T') ? '' : '+07:00')).getTime();
  return Number.isFinite(t) && Date.now() - t >= 0 && Date.now() - t < 6 * 60 * 60 * 1000;
};

export default function MapComponent({
  rivers = [],
  canals = [],
  watergates = [],
  flows = [],
  roads = [],
  tides = [],
  rains = [],
  cctvs = [],
  reports = [],
  focusPoint,
  searchKey = '',
  onOpenCctv,
}) {
  const container = useRef(null);
  const map = useRef(null);
  const groups = useRef({});
  const canvas = useRef(null);
  const lastSearchKey = useRef('');
  const [visible, setVisible] = useState({
    rivers: true,
    canals: true,
    watergates: false,
    flows: false,
    roads: false,
    tides: true,
    rains: false,
    cctvs: false,
    reports: true,
  });
  const [riskOnly, setRiskOnly] = useState(false);

  const counts = {
    rivers: rivers.length,
    canals: canals.length,
    watergates: watergates.length,
    flows: flows.length,
    roads: roads.length,
    tides: tides.length,
    rains: rains.length,
    cctvs: cctvs.length,
    reports: reports.length,
  };

  useEffect(() => {
    let L;
    try { L = require('leaflet'); } catch { return; }
    if (!container.current || map.current) return;
    const instance = L.map(container.current, { preferCanvas: true, scrollWheelZoom: false, zoomControl: true }).setView([15.2, 101], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>',
    }).addTo(instance);
    canvas.current = L.canvas({ padding: 0.4 });
    TYPES.forEach(([key]) => { groups.current[key] = L.layerGroup().addTo(instance); });
    map.current = instance;
    const resize = new ResizeObserver(() => instance.invalidateSize());
    resize.observe(container.current);
    return () => {
      resize.disconnect();
      instance.remove();
      map.current = null;
      groups.current = {};
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;
    const L = require('leaflet');
    function add(key, lat, lng, title, details, color, camera) {
      if (!validPoint(lat, lng)) return;
      const marker = L.circleMarker([Number(lat), Number(lng)], {
        renderer: canvas.current,
        radius: key === 'cctvs' ? 7 : 6,
        color: '#ffffff',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.95,
      });
      const popup = document.createElement('div');
      popup.className = 'map-popup';
      const heading = document.createElement('strong');
      heading.textContent = title || 'ไม่ระบุชื่อ';
      popup.append(heading);
      details.forEach(([label, value]) => {
        const row = document.createElement('div');
        row.textContent = `${label}: ${value ?? 'ไม่มีข้อมูล'}`;
        popup.append(row);
      });
      if (camera) {
        const button = document.createElement('button');
        button.textContent = 'ดูภาพจากต้นทาง ↗';
        button.onclick = () => onOpenCctv?.(camera);
        popup.append(button);
      }
      marker.bindPopup(popup).addTo(groups.current[key]);
    }

    TYPES.forEach(([key]) => groups.current[key]?.clearLayers());

    if (visible.rivers) {
      for (const item of rivers) {
        const critical = riverRisk(item) === 3;
        if (riskOnly && !(critical && fresh(item.waterlevel_datetime))) continue;
        add(
          'rivers',
          item.station?.tele_station_lat,
          item.station?.tele_station_long,
          item.station?.tele_station_name?.th,
          [
            ['จังหวัด', item.geocode?.province_name?.th],
            ['ระดับน้ำ', item.waterlevel_msl ?? item.waterlevel_m],
            ['เวลาวัด', item.waterlevel_datetime],
          ],
          !fresh(item.waterlevel_datetime) ? '#94a3b8' : critical ? '#b91c1c' : riverRisk(item) === 2 ? '#b45309' : '#0369a1'
        );
      }
    }
    if (visible.canals) {
      for (const item of canals) {
        const value = number(item.canal_value), threshold = number(item.station?.critical_level);
        if (riskOnly && !(value !== null && threshold !== null && value >= threshold && fresh(item.canal_datetime))) continue;
        add(
          'canals',
          item.station?.canal_lat,
          item.station?.canal_long,
          item.station?.canal_name?.th,
          [
            ['จังหวัด', item.geocode?.province_name?.th],
            ['ระดับน้ำ', item.canal_value],
            ['เวลาวัด', item.canal_datetime],
          ],
          !fresh(item.canal_datetime) ? '#94a3b8' : value !== null && threshold !== null && value >= threshold ? '#b91c1c' : '#0284c7'
        );
      }
    }
    if (visible.watergates) {
      for (const item of watergates) {
        add(
          'watergates',
          item.station?.tele_station_lat,
          item.station?.tele_station_long,
          item.station?.tele_station_name?.th,
          [
            ['จังหวัด', item.geocode?.province_name?.th],
            ['เหนือน้ำ', item.watergate_in],
            ['ท้ายน้ำ', item.watergate_out],
          ],
          '#0f764b'
        );
      }
    }
    if (visible.flows) {
      for (const item of flows) {
        add(
          'flows',
          item.station?.flow_lat,
          item.station?.flow_long,
          item.station?.flow_name?.th,
          [
            ['จังหวัด', item.geocode?.province_name?.th],
            ['การไหล ลบ.ม./วินาที', item.flow_value],
            ['ความเร็ว ม./วินาที', item.speed],
            ['เวลาวัด', item.flow_datetime],
          ],
          fresh(item.flow_datetime) ? '#0d6b80' : '#94a3b8'
        );
      }
    }
    if (visible.roads) {
      for (const item of roads) {
        if (riskOnly && !(Number(item.floodroad_value) > 0 && fresh(item.floodroad_datetime))) continue;
        add(
          'roads',
          item.station?.floodroad_lat,
          item.station?.floodroad_long,
          item.station?.floodroad_name?.th,
          [
            ['จังหวัด', item.geocode?.province_name?.th],
            ['ระดับน้ำบนถนน', item.floodroad_value],
            ['เวลาวัด', item.floodroad_datetime],
          ],
          !fresh(item.floodroad_datetime) ? '#94a3b8' : Number(item.floodroad_value) > 0 ? '#b91c1c' : '#b45309'
        );
      }
    }
    if (visible.tides) {
      for (const item of tides) {
        add(
          'tides',
          item.lat,
          item.long,
          item.name_th,
          [
            ['วันพยากรณ์', item.date],
            ['ระดับสูงสุด', item.max_value],
            ['เวลาสูงสุด', item.max_time],
          ],
          '#0e7490'
        );
      }
    }
    if (visible.rains) {
      for (const item of rains) {
        add(
          'rains',
          item.station?.tele_station_lat,
          item.station?.tele_station_long,
          item.station?.tele_station_name?.th,
          [
            ['จังหวัด', item.geocode?.province_name?.th],
            ['ฝน 24 ชม.', item.rain_24h],
            ['เวลาวัด', item.rainfall_datetime],
          ],
          fresh(item.rainfall_datetime) ? '#2563eb' : '#94a3b8'
        );
      }
    }
    if (visible.cctvs) {
      for (const item of cctvs) {
        add(
          'cctvs',
          item.lat,
          item.long,
          item.title,
          [
            ['จังหวัด', item.geocode?.province_name?.th],
            ['หน่วยงาน', item.agency?.agency_name?.th],
          ],
          '#475569',
          item
        );
      }
    }
    if (visible.reports) {
      for (const item of reports) {
        add(
          'reports',
          item.lat,
          item.lng,
          item.title,
          [
            ['ประเภท', 'ประชาชนแจ้ง · ยังไม่ยืนยัน'],
            ['พื้นที่', `${item.district || ''} ${item.province || ''}`],
            ['รายละเอียด', item.description],
            ['เวลาโพสต์', item.created_at],
          ],
          '#b91c1c'
        );
      }
    }
  }, [rivers, canals, watergates, flows, roads, tides, rains, cctvs, reports, onOpenCctv, riskOnly, visible]);

  useEffect(() => {
    if (!map.current) return;
    TYPES.forEach(([key]) => {
      const group = groups.current[key];
      if (!group) return;
      if (visible[key] && !map.current.hasLayer(group)) map.current.addLayer(group);
      if (!visible[key] && map.current.hasLayer(group)) map.current.removeLayer(group);
    });
  }, [visible]);

  useEffect(() => {
    if (!map.current || !searchKey || searchKey === '|all' || lastSearchKey.current === searchKey) return;
    const points = [
      ...rivers.map(item => [item.station?.tele_station_lat, item.station?.tele_station_long]),
      ...canals.map(item => [item.station?.canal_lat, item.station?.canal_long]),
      ...roads.map(item => [item.station?.floodroad_lat, item.station?.floodroad_long]),
      ...cctvs.map(item => [item.lat, item.long]),
      ...rains.map(item => [item.station?.tele_station_lat, item.station?.tele_station_long]),
    ]
      .filter(([lat, lng]) => validPoint(lat, lng))
      .map(([lat, lng]) => [Number(lat), Number(lng)]);
    if (points.length) {
      map.current.fitBounds(points, { padding: [36, 36], maxZoom: 12 });
      setRiskOnly(false);
      lastSearchKey.current = searchKey;
    }
  }, [searchKey, rivers, canals, roads, cctvs, rains]);

  useEffect(() => {
    if (map.current && focusPoint) {
      map.current.setView([focusPoint.lat, focusPoint.lng], 13);
      if (focusPoint.layer) setVisible(current => ({ ...current, [focusPoint.layer]: true }));
      setRiskOnly(false);
    }
  }, [focusPoint]);

  return (
    <div className="map-wrap">
      <div className="map-toolbar">
        <div className="map-presets">
          <button
            type="button"
            className="map-chip"
            onClick={() => {
              map.current?.setView([13.76, 100.55], 11);
              setVisible(v => ({ ...v, canals: true }));
              setRiskOnly(false);
            }}
          >
            <Compass size={15} strokeWidth={1.75} aria-hidden="true" />
            ผังคลองและจุดวัด กทม.
          </button>
          <button type="button" className="map-chip" onClick={() => map.current?.setView([15.2, 101], 6)}>
            <Globe size={15} strokeWidth={1.75} aria-hidden="true" />
            ดูทั่วประเทศ
          </button>
        </div>

        <button
          type="button"
          className={`map-chip ${riskOnly ? 'is-risk-active' : ''}`}
          aria-pressed={riskOnly}
          onClick={() => setRiskOnly(v => !v)}
        >
          <AlertTriangle size={15} strokeWidth={1.75} aria-hidden="true" />
          {riskOnly ? 'กำลังแสดงเฉพาะจุดถึงเกณฑ์' : 'กรองเฉพาะจุดถึงเกณฑ์'}
        </button>
      </div>

      <div className="map-layers" role="group" aria-label="ชั้นข้อมูลแผนที่">
        {TYPES.map(([key, label, color]) => (
          <label key={key} className={`layer-toggle ${visible[key] ? 'is-checked' : ''}`}>
            <input
              type="checkbox"
              checked={visible[key]}
              onChange={e => setVisible(v => ({ ...v, [key]: e.target.checked }))}
            />
            <span className="layer-swatch" style={{ background: color }} aria-hidden="true" />
            <span>{label}</span>
            {counts[key] > 0 && <span className="layer-count">{counts[key].toLocaleString('th-TH')}</span>}
          </label>
        ))}
      </div>

      <div ref={container} className="map-canvas" />

      <div className="map-caption">
        <div className="map-legend" aria-label="สัญลักษณ์สีจุดตรวจวัด">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#b91c1c' }} aria-hidden="true" />
            ถึงเกณฑ์วิกฤต
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#b45309' }} aria-hidden="true" />
            น้ำมาก/เฝ้าระวัง
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#0369a1' }} aria-hidden="true" />
            ปกติ (สด)
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#94a3b8' }} aria-hidden="true" />
            ข้อมูลเก่าเกิน 6 ชม.
          </span>
        </div>
        <span>
          แผนที่ OpenStreetMap · จุด กทม. ผ่าน{' '}
          <a href="https://flood.pop.in.th/" target="_blank" rel="noreferrer">
            POPNIX Flood
          </a>
        </span>
      </div>
    </div>
  );
}
