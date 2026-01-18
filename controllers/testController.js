exports.getTests = (req, res) => {
    res.json({
        message: "Get all tests",
        tests: [
            { id: 1, name: "Test 1" },
            { id: 2, name: "Test 2" }
        ]
    });
};
// POST /tests
// Admin-only: Create a draft test

async function createTest(req, res) {
    try {
        // 1. Authorization
        // - Ensure user is authenticated
        // - Ensure user role === 'ADMIN'
        // - If not, return 403 Forbidden

        // 2. Input Validation
        // - Validate title exists and is non-empty
        // - Validate durationSeconds exists and >= 60
        // - Reject any client-controlled fields like:
        //   status, publishedAt, questions

        // 3. Create Draft Test
        // - Initialize test with:
        //   - title
        //   - description (optional)
        //   - durationSeconds
        //   - status = 'DRAFT'
        // - Do NOT add questions here
        // - Do NOT allow publish here

        // 4. Persist Test
        // - Save test to database
        // - Handle persistence failure safely

        // 5. Success Response
        // - Return 201 Created
        // - Return testId and status only
        return res.status(201).json({
            testId: 'generated_test_id',
            status: 'DRAFT'
        });

    } catch (err) {
        // 6. Error Handling
        // - Log error internally
        // - Return generic 500 response
        return res.status(500).json({
            message: 'Failed to create test'
        });
    }
}

// PUT /tests/:id/questions
// Admin-only: Add or update questions in a DRAFT test

async function addQuestionsToTest(req, res) {
    try {
        // 1. Authorization
        // - Ensure user is authenticated
        // - Ensure user role === 'ADMIN'
        // - If not, return 403 Forbidden

        // 2. Validate Test ID
        // - Ensure testId param exists
        // - If invalid format, return 400 Bad Request

        // 3. Fetch Test
        // - Fetch test by ID
        // - If not found, return 404 Not Found

        // 4. Enforce Invariant: DRAFT only
        // - If test.status === 'PUBLISHED'
        //   → reject with 409 Conflict (immutable resource)

        // 5. Validate Request Payload
        // - Ensure questions array exists and is non-empty
        // - For each question:
        //   - text is non-empty
        //   - options length >= 2
        //   - correctAnswer index is valid
        //   - marks is positive
        // - Reject malformed payloads (400)

        // 6. Apply Question Changes
        // - Add or replace questions on the test
        // - Do NOT allow partial publish logic here
        // - Do NOT evaluate anything here

        // 7. Persist Changes
        // - Save updated test
        // - Handle DB failures safely

        // 8. Success Response
        // - Return 200 OK
        // - Return testId and number of questions added
        return res.status(200).json({
            testId: 'test_id',
            totalQuestions: 10
        });

    } catch (err) {
        // 9. Error Handling
        // - Log internally
        // - Return generic 500 error
        return res.status(500).json({
            message: 'Failed to update test questions'
        });
    }
}

// POST /tests/:id/publish
// Admin-only: Publish a test (one-way, irreversible)

async function publishTest(req, res) {
    try {
        // 1. Authorization
        // - Ensure user is authenticated
        // - Ensure user role === 'ADMIN'
        // - If not, return 403 Forbidden

        // 2. Validate Test ID
        // - Ensure testId param exists
        // - If invalid format, return 400 Bad Request

        // 3. Fetch Test
        // - Fetch test by ID
        // - If not found, return 404 Not Found

        // 4. Enforce Invariant: One-way publish
        // - If test.status === 'PUBLISHED'
        //   → reject with 409 Conflict (already published)

        // 5. Pre-publish Validation
        // - Ensure test has at least one question
        // - Ensure each question has:
        //   - valid options
        //   - valid correctAnswer index
        //   - positive marks
        // - If validation fails, return 400 Bad Request

        // 6. Publish Test
        // - Set status = 'PUBLISHED'
        // - Set publishedAt = current server time
        // - Do NOT modify questions after this point

        // 7. Persist Changes
        // - Save updated test
        // - Handle DB failure safely

        // 8. Success Response
        // - Return 200 OK
        // - Return testId, status, publishedAt
        return res.status(200).json({
            testId: 'test_id',
            status: 'PUBLISHED',
            publishedAt: 'timestamp'
        });

    } catch (err) {
        // 9. Error Handling
        // - Log internally
        // - Return generic 500 error
        return res.status(500).json({
            message: 'Failed to publish test'
        });
    }
}


// POST /tests/:id/attempts
// User-only: Start a new attempt on a published test

async function startAttempt(req, res) {
    try {
        // 1. Authentication
        // - Ensure user is authenticated
        // - If not, return 401 Unauthorized

        // 2. Validate Test ID
        // - Ensure testId param exists and is valid
        // - If invalid, return 400 Bad Request

        // 3. Fetch Test
        // - Fetch test by ID
        // - If not found, return 404 Not Found

        // 4. Enforce Invariant: Test must be PUBLISHED
        // - If test.status !== 'PUBLISHED'
        //   → return 409 Conflict

        // 5. Enforce Invariant: One attempt per user per test
        // - Check if an attempt already exists for (userId, testId)
        // - If exists, return 409 Conflict

        // 6. Create Attempt
        // - status = 'IN_PROGRESS'
        // - startedAt = server time
        // - expiresAt = startedAt + test.durationSeconds
        // - capture testSnapshot
        // - associate userId and testId

        // 7. Persist Attempt
        // - Save attempt safely
        // - Handle persistence failure

        // 8. Success Response
        return res.status(201).json({
            attemptId: 'generated_attempt_id',
            status: 'IN_PROGRESS',
            startedAt: 'timestamp',
            expiresAt: 'timestamp'
        });

    } catch (err) {
        // 9. Error Handling
        // - Log error internally
        // - Return generic 500 error
        return res.status(500).json({
            message: 'Failed to start attempt'
        });
    }
}

exports.createTest = createTest;
exports.addQuestionsToTest = addQuestionsToTest;
exports.publishTest = publishTest;
exports.startAttempt = startAttempt;
