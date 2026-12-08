import { releaseRoute } from '@/components/release-route';
import { TutorScreen } from '@/components/tutor-screen';
function TaskTutor() {
  return <TutorScreen task />;
}

export default releaseRoute('tutor', TaskTutor);
