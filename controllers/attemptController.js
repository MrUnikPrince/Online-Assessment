// PATCH /attempts/:id/answers
// User-only: Save answers for an IN_PROGRESS attempt

async function saveAnswer(req, res) {
    try {
        // 1. Authentication
        // - Ensure user is authenticated
        // - If not, return 401 Unauthorized

        // 2. Validate Attempt ID
        // - Ensure attemptId param exists and is valid
        // - If invalid, return 400 Bad Request

        // 3. Validate Request Payload
        // - Ensure questionId exists
        // - Ensure selectedOption is a valid number
        // - If invalid, return 400 Bad Request

        // 4. Fetch Attempt
        // - Fetch attempt by ID
        // - If not found, return 404 Not Found

        // 5. Authorization
        // - Ensure attempt.userId === authenticated user
        // - If not, return 403 Forbidden

        // 6. Enforce Invariant: IN_PROGRESS only
        // - If attempt.status !== 'IN_PROGRESS'
        //   → return 409 Conflict

        // 7. Enforce Timing
        // - If current time > attempt.expiresAt
        //   → trigger auto-submit OR reject with 409 Conflict

        // 8. Validate Question
        // - Ensure questionId exists in attempt.testSnapshot
        // - Ensure selectedOption index is valid
        // - If invalid, return 400 Bad Request

        // 9. Save Answer Incrementally
        // - Upsert selected answer for the question
        // - Do NOT evaluate
        // - Do NOT change attempt status

        // 10. Persist Changes
        // - Save attempt safely

        // 11. Success Response
        return res.status(200).json({
            message: 'Answer saved'
        });

    } catch (err) {
        // 12. Error Handling
        // - Log error internally
        // - Return generic 500 error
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

        // 2. Validate Attempt ID
        // - Ensure attemptId param exists and is valid
        // - If invalid, return 400 Bad Request

        // 3. Fetch Attempt
        // - Fetch attempt by ID
        // - If not found, return 404 Not Found

        // 4. Authorization
        // - Ensure attempt.userId === authenticated user
        // - If not, return 403 Forbidden

        // 5. Enforce Invariant: IN_PROGRESS only
        // - If attempt.status === 'SUBMITTED'
        //   → return 409 Conflict

        // 6. Enforce Timing
        // - If current time > attempt.expiresAt
        //   → decide auto-submit or reject

        // 7. Atomic Submission Block (Conceptual)
        // - Freeze selectedAnswers
        // - Evaluate score using testSnapshot
        // - Set status = 'SUBMITTED'
        // - Set submittedAt = server time
        // - Set score

        // 8. Persist Atomically
        // - Save attempt
        // - Ensure partial updates cannot occur

        // 9. Success Response
        return res.status(200).json({
            attemptId: 'attempt_id',
            status: 'SUBMITTED',
            score: 42,
            submittedAt: 'timestamp'
        });

    } catch (err) {
        // 10. Error Handling
        // - Log internally
        // - Return generic 500 error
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

    // 2. Validate Attempt ID
    // - Ensure attemptId param exists and is valid
    // - If invalid, return 400 Bad Request

    // 3. Fetch Attempt
    // - Fetch attempt by ID
    // - If not found, return 404 Not Found

    // 4. Authorization
    // - Ensure attempt.userId === authenticated user
    // - If not, return 403 Forbidden

    // 5. Enforce Invariant: SUBMITTED only
    // - If attempt.status !== 'SUBMITTED'
    //   → return 409 Conflict

    // 6. Success Response
    return res.status(200).json({
      attemptId: 'attempt_id',
      status: 'SUBMITTED',
      score: 42,
      submittedAt: 'timestamp'
    });

  } catch (err) {
    // 7. Error Handling
    // - Log internally
    // - Return generic 500 error
    return res.status(500).json({
      message: 'Failed to fetch attempt result'
    });
  }
}

