
exports.getUsers = (req, res) => {
    res.json({
        message: "Get all users",
        users: [
            { id: 1, name: "John Doe" },
            { id: 2, name: "Jane Doe" }
        ]
    });
};
