import { Metadata } from 'next';
import FixedMeetingRoom from '@/components/MeetingRoom';
import AuthGuard from '@/components/AuthGuard';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Meeting ${id} - CollabSpace`,
    description: 'Join your AI-powered collaborative meeting',
  };
}

export default async function MeetingPage({ params }: PageProps) {
  const { id } = await params;
  
  return (
    <AuthGuard>
      <FixedMeetingRoom meetingId={id} />
    </AuthGuard>
  );
}