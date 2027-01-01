import { Caveat_Brush, Montserrat } from 'next/font/google';
import './globals.css';

const caveat = Caveat_Brush({ weight: '400', subsets: ['latin'], variable: '--font-caveat' });
const montserrat = Montserrat({ weight: ['500', '600', '700'], subsets: ['latin'], variable: '--font-montserrat' });

export const metadata = {
  title: { default: 'Vibes 2.0: GenZ with Gurudev, Kochi', template: '%s: Vibes 2.0' },
  description: 'Vibes 2.0, GenZ with Gurudev. 15 February 2027, 10 AM to 1 PM, Rajiv Gandhi Indoor Stadium, Kochi.',
};
export const viewport = { themeColor: '#4a1085' };

// The pages' scripts add a "js" class to <html>, hence suppressHydrationWarning
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${caveat.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
