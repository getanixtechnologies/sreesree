import '@/styles/register.css';
import RegistrationForm from '@/components/RegistrationForm';

// For the desk at the venue. Share its link or a QR code there; the site itself does not link to it.
export const metadata = { title: 'Spot registration', robots: { index: false } };

export default function SpotPage() {
  return <RegistrationForm source="spot" />;
}
