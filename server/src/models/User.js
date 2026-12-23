import mongoose from 'mongoose';
import { ROLES } from '../constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Only a scrambled ("hashed") password is stored. select:false keeps it out of query results.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true },
    state: { type: String, required: true },
    district: { type: String, required: true },
    suspended: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false }, // the one-click demo logins
    isSample: { type: Boolean, default: false }, // everyone created by the seed script
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function toPublic() {
  const { _id, name, email, role, state, district, isDemo } = this;
  return { id: _id, name, email, role, state, district, isDemo };
};

export const User = mongoose.model('User', userSchema);
