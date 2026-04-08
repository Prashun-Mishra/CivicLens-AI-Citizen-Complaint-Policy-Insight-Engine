const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, password, role } = req.body;
    const normalizedEmail = req.body.email?.trim().toLowerCase();

    try {
        if (!normalizedEmail) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const userExists = await User.findOne({ email: normalizedEmail });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Check if the registering email is the designated permanent admin email
        const assignedRole = normalizedEmail === 'admin@civiclens.com' ? 'Admin' : (role || 'Citizen');

        const user = await User.create({
            name,
            email: normalizedEmail,
            password,
            role: assignedRole, 
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { password } = req.body;
    const normalizedEmail = req.body.email?.trim().toLowerCase();

    try {
        if (!normalizedEmail) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const user = await User.findOne({ email: normalizedEmail });

        if (user && (await user.matchPassword(password))) {
            // Retroactively upgrade the designated admin email to Admin role on login 
            if (user.email.toLowerCase() === 'admin@civiclens.com' && user.role !== 'Admin') {
                user.role = 'Admin';
                await user.save();
            }

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser };
