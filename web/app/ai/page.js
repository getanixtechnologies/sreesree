import '@/styles/sub.css';
import '@/styles/ai.css';
import AiSession from '@/components/AiSession';
import FloatingRegister from '@/components/FloatingRegister';

export const metadata = { title: 'AI, but smart' };

export default function AiPage() {
  return (
    <div className="sub">
      <AiSession />
      <FloatingRegister />
    </div>
  );
}
