'use client';

import { useState } from 'react';
import { ArrowUpRight, CloudRain } from 'lucide-react';

const modes = [
  { key: 'radar', label: 'เรดาร์ฝนล่าสุด', overlay: 'radar', product: 'radar', detail: 'ภาพเรดาร์ย้อนหลังจาก Windy' },
  { key: 'rain', label: 'แนวโน้มฝน', overlay: 'rain', product: 'ecmwf', detail: 'ฝนจากแบบจำลองพยากรณ์ ECMWF' },
  { key: 'wind', label: 'ลมและพายุ', overlay: 'wind', product: 'ecmwf', detail: 'ทิศทางลมจากแบบจำลองพยากรณ์ ECMWF' },
];

export default function WeatherMap() {
  const [mode, setMode] = useState(modes[0]);
  const url = `https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=%C2%B0C&metricWind=km%2Fh&zoom=5&overlay=${mode.overlay}&product=${mode.product}&level=surface&lat=15.2&lon=101`;

  return (
    <section className="panel weather-map-panel" aria-labelledby="weather-map-heading">
      <div className="panel-heading">
        <div className="panel-heading-text">
          <h2 id="weather-map-heading">
            <CloudRain size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>แผนที่ฝน ลม และพายุ</span>
          </h2>
          <p>{mode.detail} · ตรวจสอบเวลาบนแผนที่ก่อนใช้งาน</p>
        </div>
        <a
          className="source-inline"
          href="https://www.windy.com/?15.2,101,5"
          target="_blank"
          rel="noreferrer"
        >
          <span>เปิด Windy</span>
          <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>

      <div className="weather-modes" role="group" aria-label="โหมดแผนที่สภาพอากาศ">
        {modes.map((option) => (
          <button
            type="button"
            key={option.key}
            className={`map-chip ${mode.key === option.key ? 'is-active' : ''}`}
            aria-pressed={mode.key === option.key}
            onClick={() => setMode(option)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <iframe
        key={mode.key}
        src={url}
        title={`แผนที่ ${mode.label} จาก Windy`}
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />

      <div className="map-caption">
        <span>
          แผนที่ฝังจาก Windy · เรดาร์คือภาพตรวจวัดย้อนหลัง ส่วนฝนและลมเป็นแบบจำลองพยากรณ์ · หากต้นทางไม่ตอบ
          ระบบไม่สร้างภาพจำลองแทน
        </span>
      </div>
    </section>
  );
}
