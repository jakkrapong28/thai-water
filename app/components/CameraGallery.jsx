'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Camera } from 'lucide-react';

export function CameraImage({ camera, className = '', onUnavailable }) {
  const [failed, setFailed] = useState(false);
  const src =
    camera.image_url ||
    (camera.media_type === 'img' && camera.cctv_url?.startsWith('https://') ? camera.cctv_url : null);

  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div className={`camera-image-fallback ${className}`}>
        <Camera size={20} strokeWidth={1.75} aria-hidden="true" />
        <span>{failed ? 'ต้นทางไม่ส่งภาพขณะนี้' : 'ไม่มีภาพที่ฝังได้'}</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={`ภาพล่าสุดจาก ${camera.title || 'กล้อง'}`}
      loading="lazy"
      decoding="async"
      onError={() => {
        setFailed(true);
        onUnavailable?.(camera.id);
      }}
    />
  );
}

export default function CameraGallery({ cameras, onSelect, source }) {
  const [limit, setLimit] = useState(48);
  const [unavailable, setUnavailable] = useState(new Set());
  const filterKey = source.replace(/-\d+$/, '');

  useEffect(() => setLimit(48), [filterKey]);
  useEffect(() => setUnavailable(new Set()), [source]);

  const available = cameras.filter(
    (camera) =>
      (camera.image_url || (camera.media_type === 'img' && camera.cctv_url?.startsWith('https://'))) &&
      !unavailable.has(camera.id)
  );
  const shown = available.slice(0, limit);

  if (!available.length) return <span className="camera-empty" hidden />;

  return (
    <>
      <div className="gallery-meta num">
        พบ {available.length.toLocaleString('th-TH')} กล้องที่มีภาพพร้อมเปิด · ภาพที่ต้นทางไม่ตอบจะซ่อนอัตโนมัติ
      </div>
      <div className="camera-grid">
        {shown.map((item, i) => {
          const isStream = item.media_type === 'hls' || item.media_type === 'mjpeg';
          return (
            <button
              type="button"
              className="camera-card"
              key={item.id || i}
              onClick={() => onSelect(item)}
            >
              <div className="camera-thumb-wrap">
                <CameraImage
                  camera={item}
                  className="camera-thumb"
                  onUnavailable={(id) => setUnavailable((current) => new Set(current).add(id))}
                />
                <span className="camera-type-tag">{isStream ? 'สตรีมสด' : 'ภาพล่าสุด'}</span>
              </div>
              <div className="camera-card-body">
                <strong>{item.title || 'ไม่ระบุกล้อง'}</strong>
                <small className="num">
                  {item.agency?.agency_shortname?.th || item.geocode?.province_name?.th || 'ไม่ระบุหน่วยงาน'} ·{' '}
                  {isStream
                    ? 'ถ่ายทอดสด'
                    : item.image_timestamp
                      ? new Date(item.image_timestamp).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })
                      : 'ไม่ระบุเวลาภาพ'}
                </small>
                <span className="camera-card-cta">
                  เปิดดูภาพ
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
      {available.length > limit && (
        <div className="load-more-wrap">
          <button type="button" className="btn-secondary" onClick={() => setLimit((n) => n + 48)}>
            ดูเพิ่มอีก {Math.min(48, available.length - limit)} กล้อง
          </button>
        </div>
      )}
    </>
  );
}
