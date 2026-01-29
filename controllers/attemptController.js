// PATCH /attempts/:id/answers
// User-only: Save answers for an IN_PROGRESS attempt
const mongoose = require('mongoose');
const Attempt = require('../models/Attempt');

async function saveAnswer(req, res) {
  try {
    // 1. Authentication
    // - Ensure user is authenticated
    // - If not, return 401 Unauthorized
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        message: 'Unauthorized'
      });
    }

    // 2. Validate Attempt ID
    // - Ensure attemptId param exists and is valid
    // - If invalid, return 400 Bad Request
    const attemptId = req.params.id;
    if (!attemptId || !mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({
        message: 'Invalid attempt ID'
      });
    }

    // 3. Validate Request Payload
    // - Ensure questionId exists and is a valid ObjectId
    // - Ensure selectedOption is a valid number
    // - If invalid, return 400 Bad Request
    const { questionId, selectedOption } = req.body;
    if (!questionId || !mongoose.Types.ObjectId.isValid(questionId) || typeof selectedOption !== 'number') {
      return res.status(400).json({
        message: 'Invalid request payload'
      });
    }
    // 4. Fetch Attempt
    // - Fetch attempt by ID
    // - If not found, return 404 Not Found
    const attempt = await Attempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({
        message: 'Attempt not found'
      });
    }

    // 5. Authorization
    // - Ensure attempt.userId === authenticated user
    // - If not, return 403 Forbidden
    if (attempt.userId.toString() !== user._id.toString()) {
      return res.status(403).json({
        message: 'Forbidden'
      });
    }

    // 6. Enforce Invariant: IN_PROGRESS only
    // - If attempt.status !== 'IN_PROGRESS'
    //   → return 409 Conflict
    if (attempt.status !== 'IN_PROGRESS') {
      return res.status(409).json({
        message: 'Attempt is not in progress'
      });
    }
    // 7. Enforce Timing
    // - If current time > attempt.expiresAt
    //   → reject with 409 Conflict
    const currentTime = Date.now();
    if (currentTime > attempt.expiresAt) {
      return res.status(409).json({
        message: 'Attempt has expired'
      });
    }
    // 8. Validate Question
    // - Ensure questionId exists in attempt.testSnapshot
    // - Ensure selectedOption index is valid
    // - If invalid, return 400 Bad Request
    const question = attempt.testSnapshot.questions.find(q => q._id.toString() === questionId);
    if (!question) {
      return res.status(400).json({
        message: 'Question not found'
      });
    }
    if (selectedOption < 0 || selectedOption >= question.options.length) {
      return res.status(400).json({
        message: 'Invalid option selected'
      });
    }
    // 9. Save Answer Incrementally
    // - Upsert selected answer for the question
    // - Do NOT evaluate
    // - Do NOT change attempt status

    // Check if the answer for this question already exists
    const existingAnswerIndex = attempt.selectedAnswers.findIndex(
      (ans) => ans.questionId.toString() === questionId
    );

    if (existingAnswerIndex > -1) {
      // Update existing answer
      attempt.selectedAnswers[existingAnswerIndex].selectedOption = selectedOption;
    } else {
      // Add new answer
      attempt.selectedAnswers.push({
        questionId: questionId,
        selectedOption: selectedOption
      });
    }
    // 10. Persist Changes
    // - Save attempt safely
    await attempt.save();
    // 11. Success Response
    return res.status(200).json({
      message: 'Answer saved'
    });

  } catch (err) {
    // 12. Error Handling
    // - Log error internally
    // - Return generic 500 error
    console.error('saveAnswer error', err);
    return res.status(500).json({
      message: 'Failed to save answer'
    });
  }
}

// POST /attempts/:id/submit
// User-only: Atomically submit an attempt and evaluate result

async function submitAttempt(req, res) {
  try {
    // 1. Authentication
    // - Ensure user is authenticated
    // - If not, return 401 Unauthorized
    const { user } = req.user;
    if (!user) {
      return res.status(401).json({
        message: 'Unauthorized'
      });
    }

    // 2. Validate Attempt ID
    // - Ensure attemptId param exists and is valid
    // - If invalid, return 400 Bad Request
    const attemptId = req.params.id;
    if (!attemptId || !mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({
        message: 'Invalid attempt ID'
      });
    }

    // 3. Fetch Attempt
    // - Fetch attempt by ID
    // - If not found, return 404 Not Found
    const attempt = await Attempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({
        message: 'Attempt not found'
      });
    }

    // 4. Authorization
    // - Ensure attempt.userId === authenticated user
    // - If not, return 403 Forbidden
    if (attempt.userId.toString() !== user._id.toString()) {
      return res.status(403).json({
        message: 'Forbidden'
      });
    }

    // 5. Enforce Invariant: IN_PROGRESS only
    // - If attempt.status !== 'IN_PROGRESS'
    //   → return 409 Conflict
    if (attempt.status !== 'IN_PROGRESS') {
      return res.status(409).json({
        message: 'Attempt is not in progress'
      });
    }

    // 6. Enforce Timing
    // - If current time > attempt.expiresAt
    //   → decide auto-submit or reject
    const currentTime = Date.now();
    if (currentTime > attempt.expiresAt) {
      // Auto-submit: Proceed to submission logic, but ensure we don't save any NEW answers (handled by other endpoints being blocked/rejected)
      // Just fall through to submission
      console.log(`Auto-submitting expired attempt ${attemptId}`);
    }

    // 7. Atomic Submission Block (Conceptual)
    // - Freeze selectedAnswers
    // - Evaluate score using testSnapshot
    // - Set status = 'SUBMITTED'
    // - Set submittedAt = server time
    // - Set score

    attempt.status = 'SUBMITTED';
    attempt.submittedAt = new Date();
    attempt.score = calculateScore(attempt.selectedAnswers, attempt.testSnapshot);

    // 8. Persist Atomically
    // - Save attempt
    // - Ensure partial updates cannot occur
    await attempt.save();

    // 9. Success Response
    return res.status(200).json({
      message: 'Attempt submitted successfully',
      attemptId: attempt._id,
      status: 'SUBMITTED',
      score: attempt.score,
      submittedAt: attempt.submittedAt
    });

  } catch (err) {
    // 10. Error Handling
    // - Log internally
    // - Return generic 500 error
    console.error('submitAttempt error', err);
    return res.status(500).json({
      message: 'Failed to submit attempt'
    });
  }
}

// GET /attempts/:id/result
// User-only: Fetch result of a submitted attempt

async function getAttemptResult(req, res) {
  try {
    // 1. Authentication
    // - Ensure user is authenticated
    // - If not, return 401 Unauthorized
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        message: 'Unauthorized'
      });
    }

    // 2. Validate Attempt ID
    // - Ensure attemptId param exists and is valid
    // - If invalid, return 400 Bad Request
    const attemptId = req.params.id;
    if (!attemptId || !mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({
        message: 'Invalid attempt ID'
      });
    }

    // 3. Fetch Attempt
    // - Fetch attempt by ID
    // - If not found, return 404 Not Found
    const attempt = await Attempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({
        message: 'Attempt not found'
      });
    }

    // 4. Authorization
    // - Ensure attempt.userId === authenticated user
    // - If not, return 403 Forbidden
    if (attempt.userId.toString() !== user._id.toString()) {
      return res.status(403).json({
        message: 'Forbidden'
      });
    }

    // 5. Enforce Invariant: SUBMITTED only
    // - If attempt.status !== 'SUBMITTED'
    //   → return 409 Conflict
    if (attempt.status !== 'SUBMITTED') {
      return res.status(409).json({
        message: 'Attempt is not submitted'
      });
    }

    // 6. Success Response
    return res.status(200).json({
      attemptId: attempt._id,
      status: attempt.status,
      score: attempt.score,
      submittedAt: attempt.submittedAt
    });

  } catch (err) {
    // 7. Error Handling
    // - Log internally
    // - Return generic 500 error
    console.error('getAttemptResult error', err);
    return res.status(500).json({
      message: 'Failed to fetch attempt result'
    });
  }
}

exports.saveAnswer = saveAnswer;
exports.submitAttempt = submitAttempt;
exports.getAttemptResult = getAttemptResult;

/**
 * Helper to calculate score based on selected answers and test snapshot.
 * @param {Array} selectedAnswers - Array of { questionId, selectedOption }
 * @param {Object} testSnapshot - Snapshot containing questions array
 * @returns {Number} Calculated score
 */
function calculateScore(selectedAnswers, testSnapshot) {
  let score = 0;
  if (!testSnapshot || !testSnapshot.questions) {
    return 0;
  }

  // Map questionId to correct answer for O(1) lookup or just iterate
  // Since we need to iterate questions anyway to sum up score?
  // Or iterate answers?
  // Usually score is based on correct answers.

  // Create a map of questionId -> correctOptionIndex
  const questionMap = new Map();
  testSnapshot.questions.forEach(q => {
    // Assuming correctAnswer is the index of the correct option
    if (q._id && typeof q.correctAnswer === 'number') {
      questionMap.set(q._id.toString(), q.correctAnswer);
    }
  });

  // Iterate selected answers
  if (Array.isArray(selectedAnswers)) {
    selectedAnswers.forEach(ans => {
      if (ans.questionId && typeof ans.selectedOption === 'number') {
        const correctOption = questionMap.get(ans.questionId.toString());
        if (correctOption !== undefined && ans.selectedOption === correctOption) {
          score++;
        }
      }
    });
  }

  return score;
}
