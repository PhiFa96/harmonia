import { releaseRoute } from '@/components/release-route';
import { TutorScreen } from '@/components/tutor-screen';
function TutorTab() {
  return <TutorScreen />;
}

export default releaseRoute('tutor', TutorTab);
