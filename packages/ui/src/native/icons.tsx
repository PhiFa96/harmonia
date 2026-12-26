// Eigene Symbole (24er-Raster, 2 pt Linie, runde Enden), passend zur Design-Richtung.
// Bibliotheken wurden geprüft und verworfen (docs/plan/design-richtung.md, Abschnitt Symbole).
// Symbole sind für Screenreader ausgeblendet; die Bedeutung trägt immer ein Text oder eine Beschriftung.

import type { ColorValue } from 'react-native';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { roundedRect } from '../shape.ts';

/** Alle Symbole; die Galerie zeigt sie als Übersicht. */
export const ICON_NAMES = [
  'check',
  'close',
  'alert',
  'minus',
  'plus',
  'chevronRight',
  'chevronLeft',
  'chevronDown',
  'chevronUp',
  'speaker',
  'play',
  'stop',
  'headphones',
  'microphone',
  'sparkle',
  'lock',
  'flame',
  'path',
  'metronome',
  'person',
  'globe',
  'moon',
  'vibration',
  'motion',
  'target',
  'bell',
  'crown',
  'arrowRight',
  'arrowLeft',
  'note',
  'interval',
  'chord',
  'rhythm',
  'steps',
  'keyboard',
  'tuningFork',
  'ear',
  'eye',
  'book',
  'school',
  'trophy',
  'people',
  'star',
  'bolt',
  'coin',
  'shield',
  'calendar',
  'clock',
  'refresh',
  'undo',
  'redo',
  'pencil',
  'eraser',
  'trash',
  'sliders',
  'mail',
  'document',
  'infinity',
  'bulb',
] as const;
export type IconName = (typeof ICON_NAMES)[number];

export interface IconProps {
  readonly name: IconName;
  readonly size?: number;
  readonly color: ColorValue;
  /** Gefüllte Variante (z. B. aktiver Tab), soweit vorhanden */
  readonly filled?: boolean;
  /** Linienstärke im 24er-Raster. Standard: 2 */
  readonly strokeWidth?: number;
}

/** Ein Symbol. Unbekannte Füllvarianten fallen auf die Linienform zurück. */
export function Icon({ name, size = 24, color, filled = false, strokeWidth = 2 }: IconProps) {
  const line = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  } as const;
  // Ausblenden über eine View: Am Svg selbst landen die Props im Web als ungültige DOM-Attribute
  return (
    <View aria-hidden>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {shape(name, line, color, filled)}
      </Svg>
    </View>
  );
}

interface Line {
  readonly stroke: ColorValue;
  readonly strokeWidth: number;
  readonly strokeLinecap: 'round';
  readonly strokeLinejoin: 'round';
  readonly fill: 'none';
}

function shape(name: IconName, line: Line, color: ColorValue, filled: boolean) {
  switch (name) {
    case 'check':
      return <Path d="M5 12.5l4.5 4.5L19 7.5" {...line} />;
    case 'close':
      return <Path d="M6 6l12 12M18 6L6 18" {...line} />;
    case 'alert':
      return (
        <>
          <Path d="M12 4.2l8.6 15.1H3.4z" {...line} />
          <Path d="M12 10v4.2M12 16.7v.1" {...line} />
        </>
      );
    case 'minus':
      return <Path d="M6 12h12" {...line} />;
    case 'plus':
      return <Path d="M6 12h12M12 6v12" {...line} />;
    case 'chevronRight':
      return <Path d="M9 6l6 6-6 6" {...line} />;
    case 'chevronLeft':
      return <Path d="M15 6l-6 6 6 6" {...line} />;
    case 'chevronDown':
      return <Path d="M6 9l6 6 6-6" {...line} />;
    case 'chevronUp':
      return <Path d="M6 15l6-6 6 6" {...line} />;
    case 'speaker':
      return (
        <>
          <Path d="M4 10h3l5-4v12l-5-4H4z" {...line} />
          <Path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" {...line} />
        </>
      );
    case 'play':
      return (
        <Path
          d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"
          fill={color}
        />
      );
    case 'stop':
      return <Path d={roundedRect(6, 6, 12, 12, 2.5)} fill={color} />;
    case 'bulb':
      return (
        <>
          <Path
            d="M8.8 16.2c0-1.6-.7-2.4-1.5-3.3a6.3 6.3 0 1 1 9.4 0c-.8.9-1.5 1.7-1.5 3.3z"
            {...line}
          />
          <Path d="M9.6 20h4.8" {...line} />
        </>
      );
    case 'headphones':
      return (
        <>
          <Path d="M4 15v-3a8 8 0 0 1 16 0v3" {...line} />
          <Path
            d="M4 15h3v6H5.5A1.5 1.5 0 0 1 4 19.5zM20 15h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"
            {...line}
          />
        </>
      );
    case 'microphone':
      return (
        <>
          <Path d={roundedRect(8.5, 3, 7, 11.5, 3.5)} {...line} />
          <Path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V21M9 21h6" {...line} />
        </>
      );
    case 'sparkle':
      return (
        <>
          <Path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.5l-1.8-5L5 9.7l5.2-1.8z" {...line} />
          <Path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" {...line} />
        </>
      );
    case 'lock':
      return (
        <>
          <Path
            d="M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z"
            {...line}
          />
          <Path d="M8 11V8a4 4 0 0 1 8 0v3" {...line} />
        </>
      );
    case 'flame':
      return (
        <Path
          d="M12 2.5c.9 3 4.8 4.9 4.8 10a4.8 4.8 0 0 1-9.6 0c0-2 .9-3.4 2-4.4.2 1.5 1 2.6 2.1 3.1-.4-3.6.1-6.4.7-8.7z"
          fill={color}
        />
      );
    case 'path':
      return (
        <>
          <Path d="M6 19c0-4 12-2.5 12-7S8 9 8 5" {...line} />
          <Circle cx={6} cy={19.5} r={2} fill={color} />
          <Circle cx={8} cy={4.5} r={2} fill={color} />
        </>
      );
    case 'metronome':
      return (
        <>
          {/* Gefüllt nur leicht getönt, damit das Pendel sichtbar bleibt */}
          <Path d="M9 3h6l3.5 18h-13z" {...line} fill={filled ? color : 'none'} fillOpacity={0.3} />
          <Path d="M12 15l5-9" {...line} />
          <Path d="M7 16h10" {...line} />
        </>
      );
    case 'person':
      return filled ? (
        <>
          <Circle cx={12} cy={8} r={4} fill={color} />
          <Path d="M4 21a8 8 0 0 1 16 0z" fill={color} />
        </>
      ) : (
        <>
          <Circle cx={12} cy={8} r={4} {...line} />
          <Path d="M4 21a8 8 0 0 1 16 0" {...line} />
        </>
      );
    case 'globe':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...line} />
          <Path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" {...line} />
        </>
      );
    case 'moon':
      return <Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" {...line} />;
    case 'vibration':
      return (
        <>
          <Path
            d="M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"
            {...line}
          />
          <Path d="M3 9v6M21 9v6" {...line} />
        </>
      );
    case 'motion':
      return <Path d="M3 17c3 0 3-10 6-10s3 10 6 10 3-6 6-6" {...line} />;
    case 'target':
      return (
        <>
          <Circle cx={12} cy={12} r={8} {...line} />
          <Circle cx={12} cy={12} r={4} {...line} />
          <Circle cx={12} cy={12} r={1} fill={color} />
        </>
      );
    case 'bell':
      return (
        <>
          <Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" {...line} />
          <Path d="M10 21h4" {...line} />
        </>
      );
    case 'crown':
      return (
        <Path
          d="M4.5 19.5h15M5.2 16L3.5 7.5l5 3.4L12 5l3.5 5.9 5-3.4L18.8 16z"
          {...line}
          fill={filled ? color : 'none'}
        />
      );
    case 'arrowRight':
      return <Path d="M5 12h14M13 6l6 6-6 6" {...line} />;
    case 'arrowLeft':
      return <Path d="M19 12H5M11 6l-6 6 6 6" {...line} />;
    case 'note':
      return (
        <>
          <Path d="M9 17.5V6.5l10-2v11" {...line} />
          <Ellipse cx={6.4} cy={17.7} rx={2.9} ry={2.3} fill={color} />
          <Ellipse cx={16.4} cy={15.7} rx={2.9} ry={2.3} fill={color} />
        </>
      );
    case 'interval':
      return (
        <>
          <Path d="M17.4 3.5v13.6M7.2 8.4H4.4v9.2h2.8" {...line} />
          <Ellipse cx={14} cy={17.6} rx={3.5} ry={2.5} fill={color} />
          <Ellipse cx={14} cy={8.4} rx={3.5} ry={2.5} fill={color} />
        </>
      );
    case 'chord':
      return (
        <>
          <Path d="M16.2 3.5v14.2" {...line} />
          <Ellipse cx={12.8} cy={18.2} rx={3.5} ry={2.5} fill={color} />
          <Ellipse cx={12.8} cy={12.8} rx={3.5} ry={2.5} fill={color} />
          <Ellipse cx={12.8} cy={7.4} rx={3.5} ry={2.5} fill={color} />
        </>
      );
    case 'rhythm':
      return (
        <>
          <Path d="M6.8 17.4V6.2M12.9 17.4V6.2M19 17.4V6.2" {...line} />
          <Path d="M6.8 6.2H19" {...line} strokeWidth={3.4} />
          <Ellipse cx={4.7} cy={17.8} rx={2.6} ry={2.1} fill={color} />
          <Ellipse cx={10.8} cy={17.8} rx={2.6} ry={2.1} fill={color} />
          <Ellipse cx={16.9} cy={17.8} rx={2.6} ry={2.1} fill={color} />
        </>
      );
    case 'steps':
      return <Path d="M3 19.5h4.5V15H12v-4.5h4.5V6H21" {...line} />;
    case 'keyboard':
      return (
        <>
          <Path
            d="M4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11A1.5 1.5 0 0 1 4.5 5z"
            {...line}
          />
          <Path d="M9 13.5V19M15 13.5V19" {...line} />
          <Path d="M7.4 5h3.2v8.5H7.4zM13.4 5h3.2v8.5h-3.2z" fill={color} />
        </>
      );
    case 'tuningFork':
      return (
        <>
          <Path d="M8 3v7.5a4 4 0 0 0 8 0V3" {...line} />
          <Path d="M12 14.5V21" {...line} />
        </>
      );
    case 'ear':
      return (
        <>
          <Path
            d="M6.5 9.8a5.5 5.5 0 0 1 11 0c0 3.6-2.9 4-3.5 6.7-.5 2.2-1.6 4-3.6 4a3.2 3.2 0 0 1-3.2-2.8"
            {...line}
          />
          <Path d="M9.8 10a2.2 2.2 0 0 1 4.4 0c0 1.6-1.6 1.8-2 3.3" {...line} />
        </>
      );
    case 'eye':
      return (
        <>
          <Path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" {...line} />
          <Circle cx={12} cy={12} r={2.8} {...line} />
        </>
      );
    case 'book':
      return (
        <Path
          d="M12 6.8C10 5.3 7 4.8 3.5 5.2v13c3.5-.4 6.5.1 8.5 1.6 2-1.5 5-2 8.5-1.6v-13C17 4.8 14 5.3 12 6.8zM12 6.8v13"
          {...line}
        />
      );
    case 'school':
      return (
        <>
          <Path d="M2.5 9.5L12 5l9.5 4.5L12 14z" {...line} />
          <Path d="M6.5 11.8v4.4c2.7 2.4 8.3 2.4 11 0v-4.4M21.5 9.5v5" {...line} />
        </>
      );
    case 'trophy':
      return (
        <>
          <Path d="M7.5 4h9v6a4.5 4.5 0 0 1-9 0z" {...line} fill={filled ? color : 'none'} />
          <Path
            d="M7.5 6H4c0 3.2 1.3 4.9 4 5.2M16.5 6H20c0 3.2-1.3 4.9-4 5.2M12 14.5V18M8 20.5h8M10 18h4"
            {...line}
          />
        </>
      );
    case 'people':
      return (
        <>
          <Circle cx={9} cy={8.5} r={3.3} {...line} />
          <Path d="M2.8 19.5a6.3 6.3 0 0 1 12.4 0" {...line} />
          <Path d="M15.8 5.5a3.3 3.3 0 0 1 0 6M17.6 14.2a6.3 6.3 0 0 1 3.6 5.3" {...line} />
        </>
      );
    case 'star':
      return (
        <Path
          d="M12 3.6l2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"
          {...line}
          fill={filled ? color : 'none'}
        />
      );
    case 'bolt':
      return <Path d="M13.5 2.8L5 13.6h5.6l-1 7.6L18.2 10h-5.7z" fill={color} />;
    case 'coin':
      return (
        <>
          <Circle cx={12} cy={12} r={8.5} {...line} />
          <Path d="M13.6 7.8v7" {...line} />
          <Ellipse cx={11.7} cy={15} rx={2.2} ry={1.7} fill={color} />
        </>
      );
    case 'shield':
      return (
        <>
          <Path d="M12 3l7.2 2.6v5.7c0 4.6-3 7.9-7.2 9.7-4.2-1.8-7.2-5.1-7.2-9.7V5.6z" {...line} />
          <Path d="M8.8 12l2.3 2.3 4.2-4.6" {...line} />
        </>
      );
    case 'calendar':
      return (
        <>
          <Path
            d="M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5z"
            {...line}
          />
          <Path d="M4 10h16M8.5 3v4M15.5 3v4" {...line} />
        </>
      );
    case 'clock':
      return (
        <>
          <Circle cx={12} cy={12} r={8.5} {...line} />
          <Path d="M12 7.5V12l3 2" {...line} />
        </>
      );
    case 'refresh':
      return <Path d="M19.7 13a7.8 7.8 0 1 1-1.9-6.2L20 9M20 4.2V9h-4.8" {...line} />;
    case 'undo':
      return <Path d="M4.5 9h10a5.25 5.25 0 0 1 0 10.5H9M8.5 5l-4 4 4 4" {...line} />;
    case 'redo':
      return <Path d="M19.5 9h-10a5.25 5.25 0 0 0 0 10.5H15M15.5 5l4 4-4 4" {...line} />;
    case 'pencil':
      return (
        <Path
          d="M4 20l1-4.3L16.3 4.4a2 2 0 0 1 2.8 0l.5.5a2 2 0 0 1 0 2.8L8.3 19zM14 6.7l3.3 3.3"
          {...line}
        />
      );
    case 'trash':
      return (
        <>
          <Path d="M4.5 7h15M9 7V5.2A1.2 1.2 0 0 1 10.2 4h3.6A1.2 1.2 0 0 1 15 5.2V7" {...line} />
          <Path d="M6.5 7l.8 11.1A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.9L17.5 7" {...line} />
          <Path d="M10.3 11v5M13.7 11v5" {...line} />
        </>
      );
    case 'eraser':
      return (
        <>
          <Path
            d="M8.7 19.5l-4.6-4.6a1.9 1.9 0 0 1 0-2.7l8.3-8.3a1.9 1.9 0 0 1 2.7 0l5 5a1.9 1.9 0 0 1 0 2.7l-7.9 7.9z"
            {...line}
          />
          <Path d="M8.2 8.1l7.8 7.8M8.7 19.5H20.5" {...line} />
        </>
      );
    case 'sliders':
      return (
        <>
          <Path d="M3.5 7.5h8.7M17.8 7.5h2.7M3.5 16.5h2.7M11.8 16.5h8.7" {...line} />
          <Circle cx={15} cy={7.5} r={2.7} {...line} />
          <Circle cx={9} cy={16.5} r={2.7} {...line} />
        </>
      );
    case 'mail':
      return (
        <>
          <Path
            d="M4.5 5.5h15A1.5 1.5 0 0 1 21 7v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17V7a1.5 1.5 0 0 1 1.5-1.5z"
            {...line}
          />
          <Path d="M3.8 7.5L12 13.3l8.2-5.8" {...line} />
        </>
      );
    case 'document':
      return (
        <>
          <Path d="M6 3.5h8l4.5 4.5v12.5H6z" {...line} />
          <Path d="M13.5 3.8V8.5h4.7M9 12.5h6M9 16.3h6" {...line} />
        </>
      );
    case 'infinity':
      return (
        <Path
          d="M7.3 8.5a3.5 3.5 0 1 0 0 7c3.9 0 5.5-7 9.4-7a3.5 3.5 0 1 1 0 7c-3.9 0-5.5-7-9.4-7z"
          {...line}
        />
      );
  }
}
