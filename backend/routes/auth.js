const router = require('express').Router();
const User = require('../models/User');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// REGISTER
router.post('/register', async (req, res) => {
    console.log('Register Request Body:', req.body);
    // Check if user exists
    const emailExist = await User.findOne({ email: req.body.email });
    if (emailExist) return res.status(400).send('Email already exists');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    // Create user
    const user = new User({
        username: req.body.username,
        email: req.body.email,
        password: hashedPassword
    });

    try {
        const savedUser = await user.save();
        res.send({ user: savedUser._id });
    } catch (err) {
        res.status(400).send(err);
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    console.log('Login attempt for email:', req.body.email);
    // Check if user exists
    let user = await User.findOne({ email: req.body.email });
    if (!user) {
        console.log('User not found in Users collection, checking Admin collection...');
        // Fallback to checking admins collection
        user = await Admin.findOne({ email: req.body.email });
    }

    if (!user) {
        console.log('User not found in either collection');
        return res.status(400).send('Email is not found');
    }

    console.log('User found:', user.username, 'Role:', user.role);

    // Check password
    const validPass = await bcrypt.compare(req.body.password, user.password);
    console.log('Password valid:', validPass);
    if (!validPass) return res.status(400).send('Invalid password');

    // Create and assign token
    const token = jwt.sign({ _id: user._id, role: user.role }, process.env.JWT_SECRET);
    console.log('Login successful, token generated');
    res.header('auth-token', token).send({
        token,
        userId: user._id,
        role: user.role,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt
    });
});

const multer = require('multer');
const path = require('path');

// Multer Storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Get all users (Admin only)
router.get('/all', async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET USER
router.get('/:id', async (req, res) => {
    try {
        let user = await User.findById(req.params.id);
        if (!user) return res.status(404).send('User not found');
        res.send(user);
    } catch (err) {
        res.status(400).send(err);
    }
});

// DELETE USER
router.delete('/:id', async (req, res) => {
    try {
        let deletedUser = await User.findByIdAndDelete(req.params.id);
        if (!deletedUser) return res.status(404).send('User not found');
        res.send(deletedUser);
    } catch (err) {
        res.status(500).send(err);
    }
});

// UPDATE USER (Admin can update Role too)
router.put('/update/:id', upload.single('profilePhoto'), async (req, res) => {
    try {
        const updateData = { ...req.body };
        if (req.file) {
            updateData.profilePhoto = req.file.path;
        }

        // If password is being updated, hash it
        if (updateData.password) {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(updateData.password, salt);
        }

        let updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true }
        );

        if (!updatedUser) return res.status(404).send('User not found');
        res.send(updatedUser);
    } catch (err) {
        res.status(400).send(err);
    }
});


module.exports = router;
