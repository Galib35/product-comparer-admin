import '@/styles/globals.scss';
import { ThemeProvider } from '@/context/ThemeContext';
import Navbar from '@/components/ui/Navbar/Navbar';

export const metadata = {
  title: 'PriceKhujo - Vendor Trust Score Admin Panel',
  description: 'Manage vendor trust scores, compute sentiment signals, and monitor social proof metrics.',
  keywords: 'admin panel, vendor trust score, product comparer admin, PriceKhujo, trust signal metric',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <Navbar />
          <main className="page-wrapper">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
