import { renderHook } from '@testing-library/react-native';
import { Platform } from 'react-native';
import type { ViewInstance } from 'react-native';
import { useWebChoiceInput } from '@/components/use-web-choice-input';
it('bindet die Web-Tastatur erst nach dem Laden an eine vorhandene Auswahl und löst sie beim Sperren', async () => {
  const original = Platform.OS;
  Platform.OS = 'web';
  try {
    const addEventListener = jest.fn(),
      removeEventListener = jest.fn();
    const group: { current: ViewInstance | null } = { current: null };
    const { rerender, unmount } = await renderHook(
      ({ enabled }: { enabled: boolean }) => {
        useWebChoiceInput(group, { enabled, choices: ['all', 'area.notation'], select: jest.fn() });
      },
      { initialProps: { enabled: false } },
    );
    group.current = { addEventListener, removeEventListener } as unknown as ViewInstance;
    expect(addEventListener).not.toHaveBeenCalled();
    await rerender({ enabled: true });
    expect(addEventListener).toHaveBeenCalledTimes(1);
    await rerender({ enabled: false });
    expect(removeEventListener).toHaveBeenCalledTimes(1);
    await unmount();
  } finally {
    Platform.OS = original;
  }
});
