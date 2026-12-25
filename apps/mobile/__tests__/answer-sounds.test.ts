import { playAnswerSound } from '@/audio/answer-sounds';
import { useSettings } from '@/state/settings';

const mockChime = jest.fn();
let mockResume: () => Promise<void> = () => Promise.resolve();
jest.mock('@/audio', () => ({
  getAudioEngine: () => ({ resume: () => mockResume(), playChime: mockChime }),
}));
jest.mock('@/audio/index', () => ({
  getAudioEngine: () => ({ resume: () => mockResume(), playChime: mockChime }),
}));

const settle = async () => {
  for (let i = 0; i < 4; i++) await Promise.resolve();
};
beforeEach(() => {
  mockChime.mockReset();
  mockResume = () => Promise.resolve();
  useSettings.setState({ sound: true, answerSounds: true });
});
afterEach(() => {
  jest.restoreAllMocks();
});

describe('Töne bei Antworten', () => {
  it('erklingt nur mit eingeschaltetem Klang und eingeschalteter Einstellung', async () => {
    playAnswerSound('correct');
    await settle();
    expect(mockChime).toHaveBeenCalledWith('correct');
    mockChime.mockClear();
    useSettings.setState({ answerSounds: false });
    playAnswerSound('correct');
    useSettings.setState({ answerSounds: true, sound: false });
    playAnswerSound('correct');
    await settle();
    expect(mockChime).not.toHaveBeenCalled();
  });
  it('entfällt, wenn der Klang zu spät startet', async () => {
    const now = jest.spyOn(Date, 'now').mockReturnValue(1000);
    playAnswerSound('incorrect');
    now.mockReturnValue(1500);
    await settle();
    expect(mockChime).not.toHaveBeenCalled();
  });
  it('schluckt Klangfehler, denn die sichtbare Rückmeldung reicht aus', async () => {
    mockResume = () => Promise.reject(new Error('blockiert'));
    playAnswerSound('correct');
    mockResume = () => Promise.resolve();
    mockChime.mockImplementation(() => {
      throw new Error('Kontext geschlossen');
    });
    playAnswerSound('correct');
    await settle();
    expect(mockChime).toHaveBeenCalledTimes(1);
  });
});
