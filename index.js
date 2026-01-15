const express = require('express');
const app = express();
const userRoutes = require('./routes/userRoutes');
const testRoutes = require('./routes/testRoutes');
const PORT = process.env.PORT || 8000;

app.use(express.json());

app.use('/users', userRoutes);
app.use('/tests', testRoutes);
app.get('/', (req, res) => {
    res.send('Server is running');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
