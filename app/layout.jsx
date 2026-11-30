import { IBM_Plex_Mono, IBM_Plex_Sans_Thai } from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: 'เฝ้าระวังน้ำไทย | แผนที่ระดับน้ำ ฝน ถนน และน้ำทะเล',
  description: 'ข้อมูลสถานีตรวจวัดน้ำจากแหล่งสาธารณะทั่วประเทศไทย แสดงเวลาตรวจวัดจริงและสถานะต้นทางอย่างโปร่งใส',
  keywords: 'ระดับน้ำ, น้ำท่วม, คลอง, สถานีสูบน้ำ, น้ำทะเลหนุน, CCTV, สสน, กรมชลประทาน, แผนที่น้ำ',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0369a1',
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className={`${ibmPlexSansThai.variable} ${ibmPlexMono.variable}`}>
      <head>
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%230369a1'/><path d='M5 17c2.2-2.2 4.3-2.2 6.5 0s4.3 2.2 6.5 0 4.3-2.2 6.5 0 1.8 1.2 2.5 1.2' fill='none' stroke='%23ffffff' stroke-width='2.5' stroke-linecap='round'/><path d='M5 23c2.2-2.2 4.3-2.2 6.5 0s4.3 2.2 6.5 0 4.3-2.2 6.5 0 1.8 1.2 2.5 1.2' fill='none' stroke='%23bae6fd' stroke-width='2.2' stroke-linecap='round'/></svg>"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          ข้ามไปยังเนื้อหาหลัก
        </a>
        {children}
      </body>
    </html>
  );
}
