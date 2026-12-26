// Lektionen, die es nur in der internen Vorschau gibt. Der veröffentlichte Katalog enthält keine davon.

import { catalogue } from '@harmonia/content/catalogue';

/** Neue Einheiten der Stufe 5 */
export const levelFiveDraftLessons = () =>
  catalogue.lessons.filter(
    (lesson) =>
      /^(counterpoint|forms|analysis|contemporary|world)\.l5\./.test(lesson.id) &&
      lesson.status === 'entwurf',
  );

/** Chor-Trainer */
export const choirDraftLessons = () =>
  catalogue.lessons.filter(
    (lesson) => lesson.id.startsWith('aural.l4.choir.') && lesson.status === 'entwurf',
  );

/** Vierstimmiger Satz */
export const partWritingDraftLessons = () =>
  catalogue.lessons.filter(
    (lesson) => /^satz\.l[45]\.writing\./.test(lesson.id) && lesson.status !== 'freigegeben',
  );
