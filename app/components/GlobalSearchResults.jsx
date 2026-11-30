'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';

export default function GlobalSearchResults({ results, query, onSelect, onClear }) {
  const [limit, setLimit] = useState(30);
  useEffect(() => setLimit(30), [query]);

  return (
    <section className="panel global-results" aria-labelledby="search-results-heading">
      <div className="panel-heading">
        <div className="panel-heading-text">
          <h2 id="search-results-heading">
            <Search size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>ผลการค้นหาทุกหมวด</span>
          </h2>
          <p className="num">
            ค้นจากชื่อจุด เขต/อำเภอ จังหวัด และรหัสสถานี · พบ {results.length.toLocaleString('th-TH')} รายการ
          </p>
        </div>
        {onClear && (
          <button type="button" className="btn-ghost" onClick={onClear}>
            ล้างคำค้น
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <div className="global-results-list">
          {results.slice(0, limit).map((result, index) => (
            <button
              type="button"
              className="global-result-item"
              key={`${result.key}-${result.id || index}`}
              onClick={() => onSelect(result)}
            >
              <div className="global-result-top">
                <span className="result-kind">{result.category}</span>
                <span className="result-open">
                  {result.camera ? 'ดูกล้อง' : result.point ? 'ดูบนแผนที่' : 'ดูตาราง'}{' '}
                  <ArrowUpRight size={12} strokeWidth={1.75} aria-hidden="true" style={{ verticalAlign: 'middle' }} />
                </span>
              </div>
              <strong>{result.title}</strong>
              <small className="num">
                {result.area} · {result.timestamp || 'ไม่ระบุเวลา'}
              </small>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <strong>ไม่พบสถานีหรือพื้นที่ที่ตรงกับ “{query}”</strong>
          <p>ลองค้นด้วยชื่อเขต จังหวัด รหัสสถานี หรือกดล้างตัวกรองเพื่อดูข้อมูลทั้งหมด</p>
          {onClear && (
            <button type="button" className="btn-secondary" onClick={onClear}>
              ล้างตัวกรอง
            </button>
          )}
        </div>
      )}

      {results.length > limit && (
        <div className="load-more-wrap">
          <button type="button" className="btn-secondary" onClick={() => setLimit((n) => n + 30)}>
            ดูเพิ่มอีก {Math.min(30, results.length - limit)} รายการ
          </button>
        </div>
      )}
    </section>
  );
}
