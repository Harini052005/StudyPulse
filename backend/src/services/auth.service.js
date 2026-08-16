import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { ConflictError, UnauthorizedError, NotFoundError } from '../utils/errors.js';

class AuthService {
  /**
   * Register a new user
   * @param {object} userData 
   */
  async register({ name, email, password, course, year }) {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      course: course || null,
      year: year || null
    });

    const token = generateToken({ id: user.id, email: user.email });
    
    // Fetch plain JSON user object without password
    const userPlain = user.get({ plain: true });
    delete userPlain.password;

    return { user: userPlain, token };
  }

  /**
   * Authenticate user with credentials
   * @param {object} credentials 
   */
  async login({ email, password }) {
    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = generateToken({ id: user.id, email: user.email });

    const userPlain = user.get({ plain: true });
    delete userPlain.password;

    return { user: userPlain, token };
  }

  /**
   * Get authenticated user profile
   * @param {number} userId 
   */
  async getCurrentUser(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError('User profile not found');
    }
    return user;
  }
}

export const authService = new AuthService();
