// Gemeinfreie Musikstücke zum Mitlesen und Hören (ADR 0097): nur Typen, keine Entwurfsdaten.

export type PieceId = 'ode' | 'lindenbaum' | 'lascia' | 'sonata' | 'chorale';
export type PiecePart = 'melody' | 'rightHand' | 'leftHand' | 'soprano' | 'alto' | 'tenor' | 'bass';

export interface Piece {
  readonly id: PieceId;
  readonly status: 'entwurf' | 'freigegeben';
  readonly composer: string;
  /** Todesjahre aller Urheber einschließlich Textdichter: gemeinfrei ab 70 Jahren danach. */
  readonly authorsDied: readonly number[];
  readonly year: number;
  /** Viertel je Minute im Originaltempo der App. */
  readonly bpm: number;
  readonly score: string;
  /** Einzeln hörbare Stimmen; bei nur einer Stimme leer. */
  readonly parts: readonly {
    readonly id: PiecePart;
    readonly staff: number;
    readonly voice: number;
  }[];
  /** Hörstellen: Taktindex von/bis (einschließlich, Auftakt = 0). Texte `spot1` … in derselben Reihenfolge. */
  readonly spots: readonly { readonly from: number; readonly to: number }[];
}
