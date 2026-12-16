import Logger from '../logging/logger';
import { Validator } from '../lib/Validator';
import { generateInitResponseBody } from '../lib/route-helpers';
import epasSpecPackageJson from '@eyevinn/player-analytics-specification/package.json';

const validator = new Validator(Logger);

// Base fields shared by every event the clients send.
const base = {
  sessionId: '123-214-234',
  timestamp: 0,
  playhead: 0,
  duration: 0,
};

describe('EPAS 0.9.0 validation', () => {
  describe('heartbeat frame/latency payload (EPAS 0.8.0)', () => {
    it('accepts a heartbeat carrying droppedFrames, totalFrames and liveLatencyMs', () => {
      const event = {
        event: 'heartbeat',
        ...base,
        payload: { droppedFrames: 3, totalFrames: 1200, liveLatencyMs: 2500 },
      };
      expect(validator.validateEvent(event).valid).toBe(true);
    });

    it('accepts a heartbeat with no payload at all', () => {
      const event = { event: 'heartbeat', ...base };
      expect(validator.validateEvent(event).valid).toBe(true);
    });

    it('rejects a heartbeat whose payload carries an unknown key', () => {
      const event = { event: 'heartbeat', ...base, payload: { foo: 1 } };
      expect(validator.validateEvent(event).valid).toBe(false);
    });
  });

  describe('stopped frame-count payload (EPAS 0.8.0)', () => {
    it('accepts a stopped event carrying reason, droppedFrames and totalFrames', () => {
      const event = {
        event: 'stopped',
        ...base,
        payload: { reason: 'ended', droppedFrames: 5, totalFrames: 1500 },
      };
      expect(validator.validateEvent(event).valid).toBe(true);
    });
  });

  describe('audio_track_changed / text_track_changed events (EPAS 0.9.0)', () => {
    it('accepts audio_track_changed with { enabled: true, language: "sv" }', () => {
      const event = {
        event: 'audio_track_changed',
        ...base,
        payload: { enabled: true, language: 'sv' },
      };
      expect(validator.validateEvent(event).valid).toBe(true);
    });

    it('accepts text_track_changed with { enabled: false }', () => {
      const event = {
        event: 'text_track_changed',
        ...base,
        payload: { enabled: false },
      };
      expect(validator.validateEvent(event).valid).toBe(true);
    });

    it('rejects audio_track_changed whose payload omits the required enabled field', () => {
      const event = {
        event: 'audio_track_changed',
        ...base,
        payload: { language: 'sv' },
      };
      expect(validator.validateEvent(event).valid).toBe(false);
    });

    it('rejects audio_track_changed with a non-string language (null)', () => {
      const event = {
        event: 'audio_track_changed',
        ...base,
        payload: { enabled: true, language: null },
      };
      expect(validator.validateEvent(event).valid).toBe(false);
    });
  });

  describe('advertised EPAS version', () => {
    it('reports epasVersion 0.9.0 in the init response body', () => {
      const body = generateInitResponseBody({ sessionId: '123-214-234' });
      expect(body.epasVersion).toEqual('0.9.0');
    });

    it('pins the bundled spec package to 0.9.0', () => {
      expect(epasSpecPackageJson.version).toEqual('0.9.0');
    });
  });
});
