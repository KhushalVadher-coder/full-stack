const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Task = require('./models/Task');

const app = express();

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Middleware
app.use(cors());
app.use(express.json());

// Logging Middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);
    next();
});

// Test Route
app.get('/', (req, res) => {
    res.send('Task Manager API Running');
});

// GET all tasks
app.get('/tasks', async (req, res, next) => {
    try {
        const tasks = await Task.find();

        res.status(200).json(tasks);
    } catch (err) {
        next(err);
    }
});

// GET task by ID
app.get('/tasks/:id', async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.status(200).json(task);
    } catch (err) {
        next(err);
    }
});

// POST a new task
app.post('/tasks', async (req, res, next) => {
    try {
        const {
            title,
            description,
            completed,
            priority
        } = req.body;

        const task = await Task.create({
            title,
            description,
            completed,
            priority
        });

        res.status(201).json(task);

    } catch (err) {
        if (err.name === 'ValidationError') {
            const errors = {};

            for (const field in err.errors) {
                errors[field] = err.errors[field].message;
            }

            return res.status(400).json({
                message: 'Validation failed',
                errors
            });
        }

        next(err);
    }
});

// PUT - Update a task
app.put('/tasks/:id', async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        const {
            title,
            description,
            completed,
            priority
        } = req.body;

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                completed,
                priority
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.status(200).json(task);

    } catch (err) {
        if (err.name === 'ValidationError') {
            const errors = {};

            for (const field in err.errors) {
                errors[field] = err.errors[field].message;
            }

            return res.status(400).json({
                message: 'Validation failed',
                errors
            });
        }

        next(err);
    }
});

// DELETE a task
app.delete('/tasks/:id', async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        const deletedTask = await Task.findByIdAndDelete(req.params.id);

        if (!deletedTask) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.status(200).json({
            message: 'Task deleted successfully',
            task: deletedTask
        });

    } catch (err) {
        next(err);
    }
});

// Global Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err);

    if (err.name === 'ValidationError') {
        const errors = {};

        for (const field in err.errors) {
            errors[field] = err.errors[field].message;
        }

        return res.status(400).json({
            message: 'Validation failed',
            errors
        });
    }

    res.status(500).json({
        error: 'Something went wrong'
    });
});

// Start Server
app.listen(5000, () => {
    console.log('Server running on port 5000');
});