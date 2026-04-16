import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    awardedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },
    role: {
      type: String,
      enum: ['student', 'instructor', 'admin'],
      default: 'student',
      index: true
    },
    interests: {
      type: [String],
      default: []
    },
    points: {
      type: Number,
      default: 0,
      index: true
    },
    badges: {
      type: [badgeSchema],
      default: []
    },
    stats: {
      enrollments: { type: Number, default: 0 },
      coursesCompleted: { type: Number, default: 0 },
      assessmentsCompleted: { type: Number, default: 0 }
    },
    avatar: {
      type: String,
      default: ''
    },
    headline: {
      type: String,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    },
    hashedRefreshToken: {
      type: String,
      select: false,
      default: null
    },
    lastActiveAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.hashedRefreshToken;
        return ret;
      }
    }
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;

