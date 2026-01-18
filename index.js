require('dotenv').config();
const express = require('express');
const app = express();
const userRoutes = require('./routes/userRoutes');
const testRoutes = require('./routes/testRoutes');
const attemptRoutes = require('./routes/attemptRoutes');
const PORT = process.env.PORT || 8000;
const connectDB = require('./config/db');
connectDB();
app.use(express.json());

app.use('/users', userRoutes);
app.use('/tests', testRoutes);
app.use('/attempts', attemptRoutes);
app.get('/', (req, res) => {
    res.send('Server is running');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
