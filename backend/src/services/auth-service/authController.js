const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const userRepository = require('../../repositories/userRepository');

const authController = {
  async register(req, res) {
    try {
      const { email, password, fullName, phone, role } = req.body;
      
      const allowedRoles = ['renter', 'seller', 'buyer'];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({ error: 'Invalid role specified' });
      }
      
      const existingUser = await userRepository.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: 'User already exists' });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const userId = uuidv4();
      const user = await userRepository.create({
        id: userId,
        email,
        password: hashedPassword,
        fullName,
        phone,
        role,
        createdAt: new Date(),
        emailVerified: true  // AUTO-VERIFY - NO EMAIL NEEDED
      });
      
      const accessToken = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'mySuperSecretKey12345',
        { expiresIn: '7d' }
      );
      
      res.status(201).json({
        message: 'User registered successfully',
        accessToken,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },
  
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      const user = await userRepository.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      // REMOVED email verification check - ALLOW ALL LOGINS
      // if (!user.emailVerified) {
      //   return res.status(403).json({ error: 'Please verify your email first' });
      // }
      
      await userRepository.updateLastLogin(user.id);
      
      const accessToken = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'mySuperSecretKey12345',
        { expiresIn: '7d' }
      );
      
      res.json({
        message: 'Login successful',
        accessToken,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          profilePicture: user.profile_picture
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },
  
  async logout(req, res) {
    res.json({ message: 'Logout successful' });
  },
  
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'myRefreshSecret67890');
      const user = await userRepository.findById(decoded.userId);
      
      if (!user) {
        return res.status(401).json({ error: 'Invalid refresh token' });
      }
      
      const newAccessToken = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'mySuperSecretKey12345',
        { expiresIn: '15m' }
      );
      
      res.json({ accessToken: newAccessToken });
    } catch (error) {
      res.status(401).json({ error: 'Invalid refresh token' });
    }
  },
  
  async forgotPassword(req, res) {
    res.json({ message: 'Password reset link sent (demo)' });
  },
  
  async resetPassword(req, res) {
    res.json({ message: 'Password reset successful (demo)' });
  },
  
  async verifyEmail(req, res) {
    res.json({ message: 'Email verified (demo)' });
  }
};

module.exports = authController;