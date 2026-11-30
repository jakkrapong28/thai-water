'use client';

import { ArrowUpRight, Newspaper } from 'lucide-react';

export default function NewsStrip({ items }) {
  if (!items.length) return null;
  return (
    <section className="panel news-strip" aria-labelledby="news-heading">
      <div className="panel-heading">
        <div>
          <h2 id="news-heading">
            <Newspaper size={16} strokeWidth={1.75} aria-hidden="true" />
            ข่าวน้ำและประกาศล่าสุด
          </h2>
          <p>กรมประชาสัมพันธ์และกรมอุตุนิยมวิทยา · ข่าวประชาสัมพันธ์แยกจากค่าตรวจวัดสถานี</p>
        </div>
        <div className="panel-actions">
          <a className="btn-ghost" href="https://www.tmd.go.th/warning-and-events" target="_blank" rel="noreferrer">
            ประกาศกรมอุตุฯ
            <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="news-list">
        {items.slice(0, 6).map(item => (
          <a className="news-card" key={item.id} href={item.url} target="_blank" rel="noreferrer">
            <span className="news-card-meta">
              {item.source} · {new Date(item.published_at).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}
            </span>
            <strong className="news-card-title">{item.title}</strong>
            <span className="news-card-link">
              อ่านต้นฉบับ
              <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
