import crypto from 'node:crypto';
import {
  readBody,
  sendJson,
  storeGetJSON,
  storeSetJSON,
  verifyToken,
} from './_store.js';

export default async function handler(req, res) {
  try {
    const user = verifyToken(req.headers.authorization);
    if (!user) {
      return sendJson(res, 401, { error: 'Authentication required.' });
    }

    const attempts = (await storeGetJSON('apexcbt:attempts', [])) || [];

    if (req.method === 'GET') {
      if (user.role === 'admin') {
        const usersMap = (await storeGetJSON('apexcbt:users', {})) || {};
        const profilesById = {};
        for (const u of Object.values(usersMap)) {
          const { password_hash: _ignored, ...safe } = u;
          profilesById[safe.id] = safe;
        }
        return sendJson(res, 200, { attempts, profiles: profilesById });
      }

      const ownAttempts = attempts.filter((a) => a.student_id === user.id);
      return sendJson(res, 200, { attempts: ownAttempts });
    }

    if (req.method === 'POST') {
      if (user.role !== 'student') {
        return sendJson(res, 403, { error: 'Only students can submit test attempts.' });
      }

      const body = await readBody(req);
      const testId = String(body.test_id || '');
      if (!testId) {
        return sendJson(res, 400, { error: 'Missing test_id.' });
      }

      // STRICT ONE-TIME ATTEMPT ENFORCEMENT
      const duplicate = attempts.find(
        (a) => a.test_id === testId && a.student_id === user.id
      );
      if (duplicate) {
        return sendJson(res, 409, { error: 'You have already attempted this test (1 attempt limit).' });
      }

      const tests = (await storeGetJSON('apexcbt:tests', [])) || [];
      const test = tests.find((t) => t.id === testId);
      if (!test || !test.is_live) {
        return sendJson(res, 400, { error: 'This test is no longer live.' });
      }

      const newAttempt = {
        id: crypto.randomUUID(),
        test_id: testId,
        student_id: user.id,
        answers: body.answers || {},
        subject_scores: body.subject_scores || {},
        total_score: Number(body.total_score) || 0,
        max_marks: Number(body.max_marks) || test.max_marks,
        correct_count: Number(body.correct_count) || 0,
        incorrect_count: Number(body.incorrect_count) || 0,
        unattempted_count: Number(body.unattempted_count) || 0,
        accuracy_percent: Number(body.accuracy_percent) || 0,
        time_taken_seconds: Number(body.time_taken_seconds) || 0,
        tab_switch_warnings: Number(body.tab_switch_warnings) || 0,
        auto_submitted_reason: body.auto_submitted_reason || null,
        submitted_at: new Date().toISOString(),
      };

      const updated = [newAttempt, ...attempts];
      await storeSetJSON('apexcbt:attempts', updated);
      return sendJson(res, 201, { attempt: newAttempt });
    }

    return sendJson(res, 405, { error: 'Method not allowed.' });
  } catch (err) {
    return sendJson(res, 500, { error: err instanceof Error ? err.message : 'Server error' });
  }
}
