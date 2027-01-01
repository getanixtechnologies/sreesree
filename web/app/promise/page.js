import '@/styles/sub.css';
import '@/styles/promise.css';
import Pledge from '@/components/Pledge';
import FloatingRegister from '@/components/FloatingRegister';

export const metadata = { title: 'Our promise' };

export default function PromisePage() {
  return (
    <div className="sub">
      <Pledge />
      <FloatingRegister />
    </div>
  );
}
