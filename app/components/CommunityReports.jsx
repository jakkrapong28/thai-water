'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Camera, ChevronDown, ChevronUp, MapPin, MessageSquarePlus, Send, X } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

const labels = {
  flood: 'แจ้งน้ำท่วม',
  help: 'ขอความช่วยเหลือ',
  road: 'ถนนผ่านไม่ได้',
  shelter: 'จุดพักพิง/ช่วยเหลือ',
};

const kindTones = {
  help: 'critical',
  flood: 'warning',
  road: 'warning',
  shelter: 'ok',
};

export default function CommunityReports({ reports, provinces, onCreated, error }) {
  const [form, setForm] = useState({
    kind: 'help',
    title: '',
    description: '',
    province: '',
    district: '',
    lat: '',
    lng: '',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const locate = () => {
    if (!navigator.geolocation) {
      setMessage('อุปกรณ์นี้ไม่รองรับการอ่านพิกัด กรุณากรอกเอง');
      setMessageIsError(true);
      return;
    }
    setLocating(true);
    setMessage('');
    setMessageIsError(false);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((current) => ({
          ...current,
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6),
        }));
        setMessage('ได้พิกัดปัจจุบันแล้ว กรุณาตรวจตำแหน่งก่อนส่งรายงาน');
        setMessageIsError(false);
        setLocating(false);
      },
      () => {
        setMessage('อ่านพิกัดไม่ได้ กรุณาอนุญาตตำแหน่งหรือกรอกพิกัดเอง');
        setMessageIsError(true);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('กำลังบันทึกรายงาน...');
    setMessageIsError(false);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      if (file) body.append('image', file);
      const response = await fetch('/api/reports', { method: 'POST', body });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'บันทึกไม่สำเร็จ');
      setForm({ kind: 'help', title: '', description: '', province: '', district: '', lat: '', lng: '' });
      setFile(null);
      setMessage('บันทึกรายงานแล้ว ข้อมูลนี้แสดงเป็นรายงานประชาชนที่ยังไม่ยืนยัน');
      setMessageIsError(false);
      onCreated?.();
    } catch (submissionError) {
      // Preserve all entered form values on failure
      setMessage(submissionError.message);
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="report-layout">
      <section className="panel report-composer" aria-labelledby="report-form-heading">
        <div className="panel-heading">
          <div className="panel-heading-text">
            <h2 id="report-form-heading">
              <MessageSquarePlus size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>โพสต์อัปเดตจากจุดเกิดเหตุ</span>
            </h2>
            <p>แจ้งน้ำท่วม ขอความช่วยเหลือ หรือแนบรูป ณ พิกัดจริง</p>
          </div>
        </div>

        <form onSubmit={submit} className="report-form">
          {error && (
            <p className="report-feedback is-error" role="alert">
              ระบบรับรายงานยังไม่พร้อมเชื่อมต่อในขณะนี้ กรุณาลองใหม่ภายหลัง
            </p>
          )}

          <div className="field-group">
            <label htmlFor="report-kind">ประเภทเหตุการณ์</label>
            <select
              id="report-kind"
              className="field-select"
              value={form.kind}
              onChange={(event) => update('kind', event.target.value)}
            >
              {Object.entries(labels).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="report-title">หัวข้อ</label>
            <input
              id="report-title"
              className="field-input"
              required
              minLength={4}
              maxLength={120}
              placeholder="เช่น น้ำท่วมหน้าตลาด ขอเรือรับผู้สูงอายุ"
              value={form.title}
              onChange={(event) => update('title', event.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="report-description">รายละเอียด</label>
            <textarea
              id="report-description"
              className="field-textarea"
              required
              minLength={8}
              maxLength={1500}
              rows={4}
              placeholder="ระดับน้ำโดยประมาณ เวลาเกิดเหตุ และสิ่งที่ต้องการให้ช่วย"
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
            />
          </div>

          <div className="report-form-row">
            <div className="field-group">
              <label htmlFor="report-province">จังหวัด</label>
              <input
                id="report-province"
                className="field-input"
                required
                list="report-provinces"
                placeholder="ระบุจังหวัด"
                maxLength={80}
                value={form.province}
                onChange={(event) => update('province', event.target.value)}
              />
              <datalist id="report-provinces">
                {provinces.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>
            <div className="field-group">
              <label htmlFor="report-district">เขต/อำเภอ</label>
              <input
                id="report-district"
                className="field-input"
                placeholder="เขตหรืออำเภอ"
                maxLength={80}
                value={form.district}
                onChange={(event) => update('district', event.target.value)}
              />
            </div>
          </div>

          <div className="report-location">
            <button type="button" className="btn-secondary" onClick={locate} disabled={locating}>
              <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{locating ? 'กำลังอ่านพิกัด...' : 'ใช้ตำแหน่งปัจจุบัน'}</span>
            </button>
            <span>หรือกรอกพิกัดละติจูด/ลองจิจูดด้านล่าง</span>
          </div>

          <div className="report-form-row">
            <div className="field-group">
              <label htmlFor="report-lat">ละติจูด</label>
              <input
                id="report-lat"
                className="field-input mono"
                required
                type="number"
                step="any"
                min="5"
                max="21"
                placeholder="13.7563"
                value={form.lat}
                onChange={(event) => update('lat', event.target.value)}
              />
            </div>
            <div className="field-group">
              <label htmlFor="report-lng">ลองจิจูด</label>
              <input
                id="report-lng"
                className="field-input mono"
                required
                type="number"
                step="any"
                min="97"
                max="106"
                placeholder="100.5018"
                value={form.lng}
                onChange={(event) => update('lng', event.target.value)}
              />
            </div>
          </div>

          <label className="report-file">
            <Camera size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{file ? file.name : 'แนบรูปจากจุดเกิดเหตุ (JPG, PNG, WebP ไม่เกิน 4 MB)'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
            />
          </label>

          {preview && (
            <div className="report-preview-wrap">
              <img className="report-preview" src={preview} alt="ตัวอย่างรูปก่อนส่ง" />
              <button type="button" className="btn-secondary" onClick={() => setFile(null)}>
                <X size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>ลบรูป</span>
              </button>
            </div>
          )}

          <p className="report-disclosure">
            รายงานจะปรากฏบนเว็บทันทีพร้อมป้าย “ประชาชนแจ้ง · ยังไม่ยืนยัน” ระบบนี้ยังไม่ส่งเรื่องถึงหน่วยงานรัฐอัตโนมัติ
            หากต้องการความช่วยเหลือเร่งด่วนให้โทร 1784 โปรดอย่าใส่เบอร์โทรหรือข้อมูลส่วนตัวของผู้อื่นในข้อความ
          </p>

          <button className="btn-primary" disabled={busy || Boolean(error)} type="submit">
            <Send size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{busy ? 'กำลังบันทึก...' : 'ส่งรายงานและปักหมุด'}</span>
          </button>

          {message && (
            <p
              className={`report-feedback ${messageIsError ? 'is-error' : ''}`}
              role={messageIsError ? 'alert' : 'status'}
              aria-atomic="true"
            >
              {message}
            </p>
          )}
        </form>
      </section>

      <section className="panel report-feed" aria-labelledby="report-feed-heading">
        <div className="panel-heading">
          <div className="panel-heading-text">
            <h2 id="report-feed-heading">รายงานล่าสุดจากประชาชน</h2>
            <p>เรียงจากเวลาโพสต์ล่าสุด · ทุกจุดยังไม่ผ่านการยืนยัน</p>
          </div>
          <span className="panel-meta">{reports.length.toLocaleString('th-TH')} จุด</span>
        </div>

        {error && (
          <div style={{ padding: '16px 20px' }}>
            <p className="report-feedback is-error" role="alert">
              {error}
            </p>
          </div>
        )}

        {!reports.length && !error && (
          <div className="empty-state">
            <strong>ยังไม่มีรายงานจากประชาชน</strong>
            <p>รายงานสถานการณ์ที่ส่งผ่านแบบฟอร์มด้านซ้ายจะแสดงที่นี่พร้อมพิกัดบนแผนที่</p>
          </div>
        )}

        {reports.map((report) => (
          <article className="report-card" key={report.id}>
            <div className="report-card-head">
              <StatusBadge tone={kindTones[report.kind] || 'info'} label={labels[report.kind] || 'รายงาน'} />
              <StatusBadge tone="stale" label="ประชาชนแจ้ง · ยังไม่ยืนยัน" />
            </div>
            <h3>{report.title}</h3>
            <p>{report.description}</p>
            {report.image_url && (
              <img src={report.image_url} alt={`ภาพจากรายงาน ${report.title}`} loading="lazy" />
            )}
            <div className="report-card-foot">
              <span>
                {report.district ? `${report.district} · ` : ''}
                {report.province}
              </span>
              <time className="mono" dateTime={report.created_at}>
                {new Date(report.created_at).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}
              </time>
              <a
                href={`https://www.openstreetmap.org/?mlat=${report.lat}&mlon=${report.lng}#map=15/${report.lat}/${report.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                ดูพิกัดบนแผนที่ <ArrowUpRight size={12} strokeWidth={1.75} aria-hidden="true" style={{ verticalAlign: 'middle' }} />
              </a>
            </div>
            <ReportUpdates report={report} />
          </article>
        ))}
      </section>
    </div>
  );
}

function ReportUpdates({ report }) {
  const [open, setOpen] = useState(false);
  const [updates, setUpdates] = useState([]);
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const response = await fetch(`/api/reports/${report.id}/updates`, { cache: 'no-store' });
      if (!response.ok) throw new Error('อ่านอัปเดตไม่ได้');
      const payload = await response.json();
      setUpdates(Array.isArray(payload.data) ? payload.data : []);
    } catch {
      setStatus('อ่านอัปเดตไม่ได้ในขณะนี้');
    }
  };

  useEffect(() => {
    if (open) load();
  }, [open, report.id]);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      const body = new FormData();
      body.append('message', message);
      if (file) body.append('image', file);
      const response = await fetch(`/api/reports/${report.id}/updates`, { method: 'POST', body });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'บันทึกไม่สำเร็จ');
      setMessage('');
      setFile(null);
      setStatus('บันทึกอัปเดตแล้ว · ยังไม่ยืนยัน');
      await load();
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="report-updates">
      <button
        type="button"
        className="btn-secondary"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <>
            <ChevronUp size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>ซ่อนอัปเดต</span>
          </>
        ) : (
          <>
            <ChevronDown size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>ดูหรือเพิ่มอัปเดตที่จุดนี้</span>
          </>
        )}
      </button>

      {open && (
        <div className="report-updates-body">
          <form onSubmit={submit}>
            <textarea
              className="field-textarea"
              maxLength={1000}
              rows={2}
              placeholder="อัปเดตระดับน้ำ การช่วยเหลือ หรือสถานะล่าสุด"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
            <label className="report-file">
              <Camera size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{file ? file.name : 'แนบรูปเพิ่มเติม (ไม่บังคับ)'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
            </label>
            <div>
              <button className="btn-primary" type="submit" disabled={busy}>
                {busy ? 'กำลังส่ง...' : 'ส่งอัปเดต'}
              </button>
            </div>
          </form>

          {status && (
            <p className="report-feedback" role="status" aria-atomic="true">
              {status}
            </p>
          )}

          {updates.map((update) => (
            <div className="report-update" key={update.id}>
              <small className="mono">
                {new Date(update.created_at).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })} ·
                ประชาชนแจ้ง ยังไม่ยืนยัน
              </small>
              {update.message && <p>{update.message}</p>}
              {update.image_url && (
                <img src={update.image_url} alt={`ภาพอัปเดตจุด ${report.title}`} loading="lazy" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
