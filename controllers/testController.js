const mongoose = require('mongoose');
const Test = require('../models/Test');
const Attempt = require('../models/Attempt');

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
        const user = req.user;
        if (!user || user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Forbidden'
            });
        }

        // 2. Input Validation
        // - Validate title exists and is non-empty
        // - Validate durationSeconds exists and >= 60
        // - Reject any client-controlled fields like:
        //   status, publishedAt, questions
        const { title, description, durationSeconds } = req.body;
        if (!title || typeof durationSeconds !== 'number' || durationSeconds < 60) {
            return res.status(400).json({
                message: 'Invalid input'
            });
        }
        // 3. Create Draft Test
        // - Initialize test with:
        //   - title
        //   - description (optional)
        //   - durationSeconds
        //   - status = 'DRAFT'
        // - Do NOT add questions here
        // - Do NOT allow publish here
        const test = new Test({
            title,
            description,
            durationSeconds,
            status: 'DRAFT'
        });

        // 4. Persist Test
        // - Save test to database
        // - Handle persistence failure safely
        await test.save();

        // 5. Success Response
        // - Return 201 Created
        // - Return testId and status only
        return res.status(201).json({
            testId: test._id,
            status: test.status
        });


    } catch (err) {
        // 6. Error Handling
        // - Log error internally
        // - Return generic 500 response
        console.error('createTest error', err);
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
        const user = req.user;
        if (!user || user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Forbidden'
            });
        }

        // 2. Validate Test ID
        // - Ensure testId param exists
        // - If invalid format, return 400 Bad Request
        const testId = req.params.id;
        if (!testId || !mongoose.Types.ObjectId.isValid(testId)) {
            return res.status(400).json({
                message: 'Invalid test ID'
            });
        }

        // 3. Fetch Test
        // - Fetch test by ID
        // - If not found, return 404 Not Found
        const test = await Test.findById(testId);
        if (!test) {
            return res.status(404).json({
                message: 'Test not found'
            });
        }

        // 4. Enforce Invariant: DRAFT only
        // - If test.status === 'PUBLISHED'
        //   → reject with 409 Conflict (immutable resource)
        if (test.status === 'PUBLISHED') {
            return res.status(409).json({
                message: 'Test is already published'
            });
        }
        // 5. Validate Request Payload
        // - Ensure questions array exists and is non-empty
        // - For each question:
        //   - text is non-empty
        //   - options length >= 2
        //   - correctAnswer index is valid
        //   - marks is positive
        // - Reject malformed payloads (400)
        const { questions } = req.body;
        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({
                message: 'Invalid questions payload'
            });
        }
        for (const q of questions) {
            if (
                !q.text ||
                !q.options ||
                !Array.isArray(q.options) ||
                q.options.length < 2 ||
                typeof q.correctAnswer !== 'number' ||
                q.correctAnswer < 0 ||
                q.correctAnswer >= q.options.length ||
                !q.marks ||
                q.marks <= 0
            ) {
                return res.status(400).json({
                    message: 'Invalid question format'
                });
            }
        }
        // 6. Apply Question Changes
        // - Add or replace questions on the test
        // - Do NOT allow partial publish logic here
        // - Do NOT evaluate anything here
        test.questions = questions;
        // 7. Persist Changes
        // - Save updated test
        // - Handle DB failures safely
        await test.save();
        // 8. Success Response
        // - Return 200 OK
        // - Return testId and number of questions added
        return res.status(200).json({
            testId: test._id,
            totalQuestions: test.questions.length
        });

    } catch (err) {
        // 9. Error Handling
        // - Log internally
        // - Return generic 500 error
        console.error('addQuestionsToTest error', err);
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
        const user = req.user;
        if (!user || user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Forbidden'
            });
        }

        // 2. Validate Test ID
        // - Ensure testId param exists
        // - If invalid format, return 400 Bad Request
        const testId = req.params.id;
        if (!testId || !mongoose.Types.ObjectId.isValid(testId)) {
            return res.status(400).json({
                message: 'Invalid test ID'
            });
        }

        // 3. Fetch Test
        // - Fetch test by ID
        // - If not found, return 404 Not Found
        const test = await Test.findById(testId);
        if (!test) {
            return res.status(404).json({
                message: 'Test not found'
            });
        }

        // 4. Enforce Invariant: One-way publish
        // - If test.status === 'PUBLISHED'
        //   → reject with 409 Conflict (already published)
        if (test.status === 'PUBLISHED') {
            return res.status(409).json({
                message: 'Test is already published'
            });
        }

        // 5. Pre-publish Validation
        // - Ensure test has at least one question
        // - Ensure each question has:
        //   - valid options
        //   - valid correctAnswer index
        //   - positive marks
        // - If validation fails, return 400 Bad Request
        if (!Array.isArray(test.questions) || test.questions.length === 0) {
            return res.status(400).json({
                message: 'Test must have at least one question'
            });
        }

        for (const q of test.questions) {
            if (
                !q.options ||
                q.options.length < 2 ||
                typeof q.correctAnswer !== 'number' ||
                q.correctAnswer < 0 ||
                q.correctAnswer >= q.options.length ||
                !q.marks ||
                q.marks <= 0
            ) {
                return res.status(400).json({
                    message: `Invalid question data: ${q.text || 'Unknown question'}`
                });
            }
        }


        // 6. Publish Test
        // - Set status = 'PUBLISHED'
        // - Set publishedAt = current server time
        // - Do NOT modify questions after this point
        test.status = 'PUBLISHED';
        test.publishedAt = new Date();

        // 7. Persist Changes
        // - Save updated test
        // - Handle DB failure safely
        await test.save();

        // 8. Success Response
        // - Return 200 OK
        // - Return testId, status, publishedAt
        return res.status(200).json({
            testId: test._id,
            status: test.status,
            publishedAt: test.publishedAt
        })

    } catch (err) {
        // 9. Error Handling
        // - Log internally
        // - Return generic 500 error
        console.error('publishTest error', err);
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
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                message: 'Unauthorized'
            });
        }

        // 2. Validate Test ID
        // - Ensure testId param exists and is valid
        // - If invalid, return 400 Bad Request
        const testId = req.params.id;
        // Validate ObjectId first to avoid CastError
        if (!testId || !mongoose.Types.ObjectId.isValid(testId)) {
            return res.status(400).json({
                message: 'Invalid Test ID'
            });
        }

        // 3. Fetch Test
        // - Fetch test by ID
        // - If not found, return 404 Not Found
        const test = await Test.findById(testId);
        if (!test) {
            return res.status(404).json({
                message: 'Test not found'
            });
        }

        // 4. Enforce Invariant: Test must be PUBLISHED
        // - If test.status !== 'PUBLISHED'
        //   → return 409 Conflict
        if (test.status !== 'PUBLISHED') {
            return res.status(409).json({
                message: 'Test is not published'
            });
        }

        // 5. Enforce Invariant: One attempt per user per test
        // - Check if an attempt already exists for (userId, testId)
        // - If exists, return 409 Conflict
        const existingAttempt = await Attempt.findOne({
            userId: user._id,
            testId: test._id
        });
        if (existingAttempt) {
            return res.status(409).json({
                message: 'You have already attempted this test'
            });
        }

        // 6. Create Attempt
        // - status = 'IN_PROGRESS'
        // - startedAt = server time
        // - expiresAt = startedAt + test.durationSeconds
        // - capture testSnapshot
        // - associate userId and testId
        const startedAt = new Date();
        const attempt = new Attempt({
            userId: user._id,
            testId: test._id,
            status: 'IN_PROGRESS',
            startedAt: startedAt,
            expiresAt: new Date(startedAt.getTime() + test.durationSeconds * 1000),
            testSnapshot: {
                title: test.title,
                durationSeconds: test.durationSeconds,
                questions: test.questions.map(q => ({
                    text: q.text,
                    options: q.options,
                    correctAnswer: q.correctAnswer,
                }))
            }
        });

        // 7. Persist Attempt
        // - Save attempt safely
        // - Handle persistence failure
        await attempt.save();

        // 8. Success Response
        return res.status(201).json({
            attemptId: attempt._id,
            status: attempt.status,
            startedAt: attempt.startedAt,
            expiresAt: attempt.expiresAt
        });

    } catch (err) {
        // 9. Error Handling
        // - Log error internally
        // - Return generic 500 error
        console.error('startAttempt error', err);
        return res.status(500).json({
            message: 'Failed to start attempt'
        });
    }
}

exports.createTest = createTest;
exports.addQuestionsToTest = addQuestionsToTest;
exports.publishTest = publishTest;
exports.startAttempt = startAttempt;
