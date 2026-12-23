import { z } from 'zod';
import type { ExerciseSpec, HistoryKind } from '@harmonia/exercises';
import {
  assertKeyboardExampleScore,
  createRng,
  HISTORY_FACTS,
  generateExercise,
  MVP_SCALE_TYPES,
  MVP_TRIAD_TYPES,
  SEVENTH_TYPES,
  ambiguousFunctionDegrees,
  CADENCE_TYPES,
  MVP_METERS,
  KNOWLEDGE_TOPICS,
  ORDER_TOPICS,
  LISTENING_QUESTIONS,
  CHURCH_MODES,
  SONATA_SECTIONS,
  CONTEXT_TOPICS,
} from '@harmonia/exercises';
const range = z
  .object({
    minMidi: z.number().int().min(21).max(108),
    maxMidi: z.number().int().min(21).max(108),
  })
  .strict()
  .refine((value) => value.minMidi <= value.maxMidi, 'Ungültiger Tonumfang');
const noteParams = z
  .object({
    clefs: z
      .array(z.enum(['treble', 'bass']))
      .nonempty()
      .optional(),
    range: range.optional(),
    maxAccidentals: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
  })
  .strict();
const intervals = z.array(z.string().regex(/^(?:P|m|M|A|d)(?:[1-9]|1[0-5])$/)).nonempty();
const voiceParams = noteParams
  .extend({ level: z.union([z.literal(1), z.literal(2), z.literal(3)]) })
  .strict();
const voiceSequenceParams = voiceParams.extend({ intervals }).strict();
const meterParams = z
  .object({ meters: z.array(z.enum(MVP_METERS)).nonempty(), clefs: noteParams.shape.clefs })
  .strict();
const rhythmParams = meterParams
  .extend({
    tempos: z.array(z.number().int().min(60).max(120)).nonempty().optional(),
    level: z.enum(['basic', 'dotted', 'pulse', 'quarters', 'triplets']).optional(),
    rests: z.boolean().optional(),
    toleranceMs: z.number().int().min(40).max(180).optional(),
  })
  .strict();
const meterIdentifyParams = meterParams
  .extend({
    presentation: z.literal('pickup').optional(),
    beatDistractors: z.literal('simple-compound').optional(),
  })
  .strict()
  .refine(({ presentation, beatDistractors }) => !(presentation && beatDistractors));
const maxDots = z.union([z.literal(0), z.literal(1)]).optional();
const knowledgeParams = z
  .object({
    topics: z.array(z.enum(KNOWLEDGE_TOPICS)).nonempty(),
    includeRepeats: z.literal(true).optional(),
    maxDots,
    maxAccidentals: z.union([z.literal(1), z.literal(2)]).optional(),
  })
  .strict();
const knowledgeMcParams = knowledgeParams
  .extend({
    presentation: z.enum(['symbol', 'measure-gap']).optional(),
    targets: z
      .array(z.enum(Object.values(HISTORY_FACTS).flat() as [HistoryKind, ...HistoryKind[]]))
      .min(2)
      .optional(),
  })
  .strict();
const matchParams = knowledgeParams
  .extend({ count: z.number().int().min(2).max(4).optional() })
  .strict();
const orderParams = z
  .object({
    topics: z.array(z.enum(ORDER_TOPICS)).nonempty(),
    maxDots,
    count: z.number().int().min(3).max(6).optional(),
    direction: z.enum(['ascending', 'descending', 'both']).optional(),
  })
  .strict();
const chordParams = noteParams
  .extend({
    types: z.array(z.enum([...MVP_TRIAD_TYPES, ...SEVENTH_TYPES])).nonempty(),
    roots: z
      .array(z.string().regex(/^[A-G](?:bb|b|##|#)?$/))
      .nonempty()
      .optional(),
    diatonic: z.boolean().optional(),
    inversions: z
      .array(z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]))
      .nonempty()
      .optional(),
  })
  .strict();
const fifths = z.array(z.number().int().min(-7).max(7)).nonempty();
const scaleParams = noteParams
  .extend({
    types: z.array(z.enum(MVP_SCALE_TYPES)).nonempty(),
    fifths: fifths.optional(),
    direction: z.enum(['ascending', 'descending', 'both']).optional(),
  })
  .strict();
const signatureParams = z
  .object({
    clefs: z
      .array(z.enum(['treble', 'bass']))
      .nonempty()
      .optional(),
    modes: z
      .array(z.enum(['major', 'minor']))
      .nonempty()
      .optional(),
    fifths: fifths.optional(),
  })
  .strict();
export const exerciseSpecSchema = z
  .discriminatedUnion('type', [
    z
      .object({
        type: z.literal('CHOIR_PART'),
        params: z
          .object({
            voice: z.enum(['soprano', 'alto', 'tenor', 'bass']),
            piece: z.enum(['home', 'arch']),
            fifths: z.union([z.literal(-2), z.literal(0), z.literal(2)]).optional(),
            edition: z.literal(2).optional(),
          })
          .strict(),
      })
      .strict(),
    z
      .object({
        type: z.literal('VOICE_LEADING'),
        params: z
          .object({
            mode: z.enum(['bass', 'soprano', 'functions']),
            level: z.union([z.literal(4), z.literal(5)]),
            fifths: z.union([z.literal(-1), z.literal(0), z.literal(1)]).optional(),
          })
          .strict(),
      })
      .strict(),
    z.object({ type: z.literal('SIGHT_SING'), params: voiceParams }).strict(),
    z.object({ type: z.literal('SING_INTERVAL'), params: voiceSequenceParams }).strict(),
    z.object({ type: z.literal('PLAY_BACK'), params: voiceSequenceParams }).strict(),
    z
      .object({
        type: z.literal('CONTEXT_CHOICE'),
        params: z
          .object({
            topics: z.array(z.enum(CONTEXT_TOPICS)).nonempty(),
            years: z.array(z.number().int()).nonempty().optional(),
            features: z.literal('varied').optional(),
            modes: z
              .array(z.enum(['major', 'minor']))
              .nonempty()
              .optional(),
            rootPosition: z.boolean().optional(),
            rhythmNotation: z.literal('visible-beats').optional(),
            scaleModes: z.array(z.enum(CHURCH_MODES)).nonempty().optional(),
            sections: z.array(z.enum(SONATA_SECTIONS)).nonempty().optional(),
          })
          .strict(),
      })
      .strict(),
    z
      .object({
        type: z.literal('LISTENING_CHOICE'),
        params: z
          .object({
            question: z.enum(LISTENING_QUESTIONS),
            tempos: z.array(z.number().int().min(60).max(120)).nonempty().optional(),
            variety: z.literal('extended').optional(),
          })
          .strict(),
      })
      .strict(),
    z.object({ type: z.literal('KNOWLEDGE_MC'), params: knowledgeMcParams }).strict(),
    z.object({ type: z.literal('MATCH'), params: matchParams }).strict(),
    z.object({ type: z.literal('ORDER'), params: orderParams }).strict(),
    z.object({ type: z.literal('RHYTHM_TAP'), params: rhythmParams }).strict(),
    z
      .object({
        type: z.literal('CADENCE_IDENTIFY'),
        params: z
          .object({
            fifths: fifths.optional(),
            types: z.array(z.enum(CADENCE_TYPES)).nonempty().optional(),
          })
          .strict(),
      })
      .strict(),
    z
      .object({
        type: z.literal('FUNCTION_ANALYSIS'),
        params: z
          .object({
            fifths: fifths.optional(),
            degrees: z
              .array(
                z.union([
                  z.literal(1),
                  z.literal(2),
                  z.literal(3),
                  z.literal(4),
                  z.literal(5),
                  z.literal(6),
                  z.literal(7),
                ]),
              )
              .nonempty()
              .optional(),
            notation: z.enum(['roman', 'function']).optional(),
          })
          .strict()
          .refine(
            (params) =>
              params.notation !== 'function' ||
              !ambiguousFunctionDegrees(params.degrees ?? [1, 2, 4, 5, 6]),
            { error: 'Funktionskürzel der gewählten Stufen sind nicht eindeutig' },
          ),
      })
      .strict(),
    z
      .object({
        type: z.literal('MELODY_DICTATION'),
        params: z.object({ level: z.union([z.literal(1), z.literal(2)]).optional() }).strict(),
      })
      .strict(),
    z
      .object({
        type: z.literal('RHYTHM_DICTATION'),
        params: z
          .object({ level: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional() })
          .strict(),
      })
      .strict(),
    z.object({ type: z.literal('METER_IDENTIFY'), params: meterIdentifyParams }).strict(),
    z.object({ type: z.literal('CHORD_BUILD'), params: chordParams }).strict(),
    z
      .object({
        type: z.literal('CHORD_IDENTIFY'),
        params: chordParams
          .extend({ presentation: z.enum(['visual', 'aural']).optional() })
          .strict(),
      })
      .strict(),
    z.object({ type: z.literal('SCALE_BUILD'), params: scaleParams }).strict(),
    z.object({ type: z.literal('SCALE_IDENTIFY'), params: scaleParams }).strict(),
    z.object({ type: z.literal('KEYSIG_BUILD'), params: signatureParams }).strict(),
    z.object({ type: z.literal('KEYSIG_IDENTIFY'), params: signatureParams }).strict(),
    z
      .object({
        type: z.literal('NOTE_NAME'),
        params: noteParams
          .extend({
            includeOctave: z.boolean().optional(),
            presentation: z.enum(['octave-name', 'natural']).optional(),
            question: z.literal('staff-position').optional(),
            sourceSystem: z.enum(['helmholtz', 'scientific', 'both']).optional(),
            feedbackClef: z.literal('register').optional(),
          })
          .strict(),
      })
      .strict(),
    z.object({ type: z.literal('NOTE_PLACE'), params: noteParams }).strict(),
    z
      .object({
        type: z.literal('KEY_FIND'),
        params: noteParams
          .extend({
            presentation: z.enum(['notation', 'name', 'score', 'grand-staff', 'step']).optional(),
          })
          .strict(),
      })
      .strict(),
    z
      .object({
        type: z.literal('INTERVAL_BUILD'),
        params: noteParams
          .extend({
            intervals,
            direction: z.enum(['up', 'down', 'both']).optional(),
          })
          .strict(),
      })
      .strict(),
    z
      .object({
        type: z.literal('INTERVAL_IDENTIFY_VISUAL'),
        params: noteParams
          .extend({
            intervals,
            direction: z.enum(['up', 'down', 'both']).optional(),
            question: z
              .enum(['number', 'direction', 'motion', 'semitones', 'quality', 'perfect'])
              .optional(),
          })
          .strict(),
      })
      .strict(),
    z
      .object({
        type: z.literal('INTERVAL_IDENTIFY_AURAL'),
        params: noteParams
          .extend({
            intervals,
            playback: z.enum(['melodic-up', 'melodic-down', 'harmonic']).optional(),
          })
          .strict(),
      })
      .strict(),
  ])
  .transform((value): ExerciseSpec => {
    if (
      value.type === 'SIGHT_SING' ||
      value.type === 'SING_INTERVAL' ||
      value.type === 'PLAY_BACK'
    ) {
      const params = {
        level: value.params.level,
        ...(value.params.clefs ? { clefs: value.params.clefs } : {}),
        ...(value.params.range ? { range: value.params.range } : {}),
        ...(value.params.maxAccidentals === undefined
          ? {}
          : { maxAccidentals: value.params.maxAccidentals }),
      };
      return value.type === 'SIGHT_SING'
        ? { type: value.type, params }
        : { type: value.type, params: { ...params, intervals: value.params.intervals } };
    }
    if (value.type === 'CONTEXT_CHOICE')
      return {
        type: value.type,
        params: {
          topics: value.params.topics,
          ...(value.params.rhythmNotation ? { rhythmNotation: value.params.rhythmNotation } : {}),
          ...(value.params.years ? { years: value.params.years } : {}),
          ...(value.params.features ? { features: value.params.features } : {}),
          ...(value.params.modes ? { modes: value.params.modes } : {}),
          ...(value.params.rootPosition === undefined
            ? {}
            : { rootPosition: value.params.rootPosition }),
          ...(value.params.scaleModes ? { scaleModes: value.params.scaleModes } : {}),
          ...(value.params.sections ? { sections: value.params.sections } : {}),
        },
      };
    if (value.type === 'LISTENING_CHOICE')
      return {
        type: value.type,
        params: {
          question: value.params.question,
          ...(value.params.tempos ? { tempos: value.params.tempos } : {}),
          ...(value.params.variety ? { variety: value.params.variety } : {}),
        },
      };
    if (value.type === 'KNOWLEDGE_MC')
      return {
        type: value.type,
        params: {
          ...(value.params.includeRepeats ? { includeRepeats: true as const } : {}),
          ...(value.params.presentation ? { presentation: value.params.presentation } : {}),
          topics: value.params.topics,
          ...(value.params.targets ? { targets: value.params.targets } : {}),
          ...(value.params.maxDots === undefined ? {} : { maxDots: value.params.maxDots }),
          ...(value.params.maxAccidentals === undefined
            ? {}
            : { maxAccidentals: value.params.maxAccidentals }),
        },
      };
    if (value.type === 'MATCH')
      return {
        type: value.type,
        params: {
          ...(value.params.includeRepeats ? { includeRepeats: true as const } : {}),
          topics: value.params.topics,
          ...(value.params.maxDots === undefined ? {} : { maxDots: value.params.maxDots }),
          ...(value.params.count === undefined ? {} : { count: value.params.count }),
          ...(value.params.maxAccidentals === undefined
            ? {}
            : { maxAccidentals: value.params.maxAccidentals }),
        },
      };
    if (value.type === 'ORDER')
      return {
        type: value.type,
        params: {
          topics: value.params.topics,
          ...(value.params.maxDots === undefined ? {} : { maxDots: value.params.maxDots }),
          ...(value.params.count === undefined ? {} : { count: value.params.count }),
          ...(value.params.direction ? { direction: value.params.direction } : {}),
        },
      };
    if (value.type === 'CHOIR_PART')
      return {
        type: value.type,
        params: {
          voice: value.params.voice,
          piece: value.params.piece,
          ...(value.params.fifths === undefined ? {} : { fifths: value.params.fifths }),
          ...(value.params.edition === undefined ? {} : { edition: value.params.edition }),
        },
      };
    if (value.type === 'VOICE_LEADING')
      return {
        type: value.type,
        params: {
          mode: value.params.mode,
          level: value.params.level,
          ...(value.params.fifths === undefined ? {} : { fifths: value.params.fifths }),
        },
      };
    if (value.type === 'CADENCE_IDENTIFY')
      return {
        type: value.type,
        params: {
          ...(value.params.fifths ? { fifths: value.params.fifths } : {}),
          ...(value.params.types ? { types: value.params.types } : {}),
        },
      };
    if (value.type === 'FUNCTION_ANALYSIS')
      return {
        type: value.type,
        params: {
          ...(value.params.fifths ? { fifths: value.params.fifths } : {}),
          ...(value.params.degrees ? { degrees: value.params.degrees } : {}),
          ...(value.params.notation ? { notation: value.params.notation } : {}),
        },
      };
    if (value.type === 'MELODY_DICTATION' || value.type === 'RHYTHM_DICTATION')
      return { type: value.type, params: value.params.level ? { level: value.params.level } : {} };
    if (value.type === 'RHYTHM_TAP' || value.type === 'METER_IDENTIFY')
      return {
        type: value.type,
        params: {
          meters: value.params.meters,
          ...(value.params.clefs ? { clefs: value.params.clefs } : {}),
          ...(value.type === 'METER_IDENTIFY' && value.params.beatDistractors
            ? { beatDistractors: value.params.beatDistractors }
            : {}),
          ...(value.type === 'METER_IDENTIFY' && value.params.presentation
            ? { presentation: value.params.presentation }
            : {}),
          ...(value.type === 'RHYTHM_TAP'
            ? {
                ...(value.params.tempos ? { tempos: value.params.tempos } : {}),
                ...(value.params.level ? { level: value.params.level } : {}),
                ...(value.params.rests !== undefined ? { rests: value.params.rests } : {}),
                ...(value.params.toleranceMs !== undefined
                  ? { toleranceMs: value.params.toleranceMs }
                  : {}),
              }
            : {}),
        },
      };
    if (value.type === 'KEYSIG_BUILD' || value.type === 'KEYSIG_IDENTIFY')
      return {
        type: value.type,
        params: {
          ...(value.params.clefs ? { clefs: value.params.clefs } : {}),
          ...(value.params.modes ? { modes: value.params.modes } : {}),
          ...(value.params.fifths ? { fifths: value.params.fifths } : {}),
        },
      };
    const base = {
      ...(value.params.clefs ? { clefs: value.params.clefs } : {}),
      ...(value.params.range ? { range: value.params.range } : {}),
      ...(value.params.maxAccidentals !== undefined
        ? { maxAccidentals: value.params.maxAccidentals }
        : {}),
    };
    if (value.type === 'CHORD_BUILD' || value.type === 'CHORD_IDENTIFY')
      return {
        type: value.type,
        params: {
          ...base,
          types: value.params.types,
          ...(value.params.roots ? { roots: value.params.roots } : {}),
          ...(value.params.inversions ? { inversions: value.params.inversions } : {}),
          ...(value.params.diatonic === undefined ? {} : { diatonic: value.params.diatonic }),
          ...(value.type === 'CHORD_IDENTIFY' && value.params.presentation
            ? { presentation: value.params.presentation }
            : {}),
        },
      };
    if (value.type === 'SCALE_BUILD' || value.type === 'SCALE_IDENTIFY')
      return {
        type: value.type,
        params: {
          ...base,
          types: value.params.types,
          ...(value.params.direction ? { direction: value.params.direction } : {}),
          ...(value.params.fifths ? { fifths: value.params.fifths } : {}),
        },
      };
    if (value.type === 'KEY_FIND')
      return {
        type: value.type,
        params: {
          ...base,
          ...(value.params.presentation ? { presentation: value.params.presentation } : {}),
        },
      };
    if (value.type === 'NOTE_NAME')
      return {
        type: value.type,
        params: {
          ...base,
          ...(value.params.presentation ? { presentation: value.params.presentation } : {}),
          ...(value.params.question ? { question: value.params.question } : {}),
          ...(value.params.sourceSystem ? { sourceSystem: value.params.sourceSystem } : {}),
          ...(value.params.feedbackClef ? { feedbackClef: value.params.feedbackClef } : {}),
          ...(value.params.includeOctave === undefined
            ? {}
            : { includeOctave: value.params.includeOctave }),
        },
      };
    if (value.type === 'NOTE_PLACE') return { type: value.type, params: base };
    if (value.type === 'INTERVAL_IDENTIFY_VISUAL' || value.type === 'INTERVAL_BUILD')
      return {
        type: value.type,
        params: {
          ...base,
          intervals: value.params.intervals,
          ...(value.params.direction ? { direction: value.params.direction } : {}),
          ...(value.type === 'INTERVAL_IDENTIFY_VISUAL' && value.params.question
            ? { question: value.params.question }
            : {}),
        },
      };
    return {
      type: value.type,
      params: {
        ...base,
        intervals: value.params.intervals,
        ...(value.params.playback ? { playback: value.params.playback } : {}),
      },
    };
  })
  .superRefine((spec, context) => {
    try {
      generateExercise(spec, createRng('content-validation'));
    } catch {
      context.addIssue({
        code: 'custom',
        message: 'Ungültige Übungsparameter oder keine gültige Aufgabenvariante',
      });
    }
  });
export const contentIdSchema = z.string().regex(/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/);
export const contentTextKeySchema = z
  .string()
  .regex(/^content\.[a-zA-Z][a-zA-Z0-9]*(?:\.[a-zA-Z][a-zA-Z0-9]*)+$/)
  .refine(
    (value) =>
      !value.split('.').some((part) => ['constructor', 'prototype', '__proto__'].includes(part)),
    'Unzulässiger Textpfad',
  )
  .transform((value) => value as `content.${string}`);
export const contentStatusSchema = z.enum(['entwurf', 'in_pruefung', 'freigegeben']);
export const exampleSchema = z
  .object({ score: z.string().min(1), captionKey: contentTextKeySchema })
  .extend({
    /** Explicit separate parts instead of the historical single-target grand-staff image. */
    staffPresentation: z.literal('parts').optional(),
    pulse: z
      .object({ bpm: z.number().int().min(60).max(120) })
      .strict()
      .optional(),
    keyboard: z
      .object({
        first: z.number().int().min(21).max(108),
        last: z.number().int().min(21).max(108),
        showOctaves: z.boolean().optional(),
      })
      .strict()
      .refine((value) => value.first <= value.last, 'Ungültiger Klaviatur-Ausschnitt')
      .optional(),
  })
  .strict()
  .refine((value) => !(value.pulse && value.keyboard), 'Ein Beispiel hat nur eine Darstellungsart')
  .superRefine(({ score: source, keyboard, pulse, staffPresentation }, context) => {
    const repeat = /\|\s*:|:\s*\|/u.test(source);
    if (!keyboard && !repeat) return;
    if (repeat && pulse) {
      context.addIssue({
        code: 'custom',
        path: ['pulse'],
        message: 'Pulsübungen haben keine Wiederholungszeichen',
      });
      return;
    }
    if (staffPresentation === 'parts') {
      context.addIssue({
        code: 'custom',
        path: ['staffPresentation'],
        message: 'Separate Stimmen benötigen zwei Systeme ohne Klaviatur-Zielbild',
      });
      return;
    }
    try {
      assertKeyboardExampleScore(source);
    } catch (error) {
      context.addIssue({
        code: 'custom',
        path: ['score'],
        message: error instanceof Error ? error.message : 'Ungültiges Klaviatur-Zielbild',
      });
    }
  });
export const introductionSchema = z
  .object({
    titleKey: contentTextKeySchema,
    bodyKey: contentTextKeySchema,
    examples: z.array(exampleSchema).nonempty(),
  })
  .strict();

/** Aufgelöste Lektion für den vorhandenen Spieler; Aufgabenanzahl ist nicht fest verdrahtet. */
export const lessonSchema = z
  .object({
    id: contentIdSchema,
    contentVersion: z.number().int().positive(),
    status: contentStatusSchema,
    titleKey: contentTextKeySchema,
    introduction: z.array(introductionSchema),
    exercises: z.array(exerciseSpecSchema).min(1).max(200),
    minimumChoirCorrect: z.literal(1).optional(),
    distinctTasks: z.literal(true).optional(),
  })
  .strict();
export type LessonContent = z.infer<typeof lessonSchema>;
