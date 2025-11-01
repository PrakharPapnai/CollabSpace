import { Metadata } from 'next';
import JoinMeetingPage from '@/components/JoinMeeting';

export const metadata: Metadata = {
  title: 'Join Meeting - CollabSpace',
  description: 'Join an existing meeting room with AI-powered collaboration features',
};

export default function JoinMeeting() {
  return <JoinMeetingPage />;
}