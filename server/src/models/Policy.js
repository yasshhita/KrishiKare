import mongoose from 'mongoose';

const ObjectId = mongoose.Schema.Types.ObjectId;

const policySchema = new mongoose.Schema(
  {
    number: { type: String, unique: true, required: true },
    farmer: { type: ObjectId, ref: 'User', required: true },
    farmerName: String,
    plan: { type: String, required: true },
    planName: String,
    crop: { type: String, required: true },
    acres: { type: Number, required: true },
    sumInsured: { type: Number, required: true },
    premium: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'active', 'rejected'], default: 'pending' },
    claim: {
      reason: String,
      lossPercent: Number,
      amount: Number,
      status: { type: String, enum: ['none', 'submitted', 'approved', 'rejected'], default: 'none' },
      submittedAt: Date,
    },
  },
  { timestamps: true }
);
policySchema.index({ farmer: 1, createdAt: -1 });
policySchema.index({ status: 1 });

export const Policy = mongoose.model('Policy', policySchema);
