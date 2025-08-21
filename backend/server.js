const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// --- MongoDB Connection ---
const mongoURI = 'mongodb+srv://ayush:ayush@cluster0.ndgmst3.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(mongoURI)
    .then(() => console.log('MongoDB connected successfully.'))
    .catch(err => console.error('MongoDB connection error:', err));

// --- Mongoose Schema and Model ---
const itemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    }
});

const Item = mongoose.model('Item', itemSchema);


// --- CRUD Endpoints ---

// CREATE
app.post('/items', async (req, res) => {
    try {
        const newItem = new Item({
            name: req.body.name
        });
        const savedItem = await newItem.save();
        // --- FIX IS HERE ---
        // Send back a clean object with 'id' instead of the raw document with '_id'
        res.status(201).json({
            id: savedItem._id,
            name: savedItem.name
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// READ (all items)
app.get('/items', async (req, res) => {
    try {
        const items = await Item.find();
        const itemsWithId = items.map(item => ({
            id: item._id,
            name: item.name
        }));
        res.json(itemsWithId);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// READ (single item)
app.get('/items/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) {
            return res.status(44).send('Item not found');
        }
        res.json({ id: item._id, name: item.name });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE
app.put('/items/:id', async (req, res) => {
    try {
        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            { name: req.body.name },
            { new: true }
        );
        if (!updatedItem) {
            return res.status(404).send('Item not found');
        }
        res.json({ id: updatedItem._id, name: updatedItem.name });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE
app.delete('/items/:id', async (req, res) => {
    try {
        const deletedItem = await Item.findByIdAndDelete(req.params.id);
        if (!deletedItem) {
            return res.status(404).send('Item not found');
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
