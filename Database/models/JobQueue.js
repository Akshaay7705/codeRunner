import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  submissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true },
  status: { type: String, enum: ['queued', 'running', 'done', 'error'], default: 'queued' },
  retryCount: { type: Number, default: 0 },
  log: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const JobQueue = mongoose.model('JobQueue', jobSchema);
export default JobQueue;
