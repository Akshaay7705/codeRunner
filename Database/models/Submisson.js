import mongoose from 'mongoose';

const testResultSchema = new mongoose.Schema({
  input: String,
  expectedOutput: String,
  userOutput: String,
  passed: Boolean
});

const submissionSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problemID:  { type: String, required: true },
  submissionId:  { type: String, required: true },
  language:   { type: String, enum: ['cpp', 'python', 'java'], required: true },
  code:       { type: String, required: true },
  status:     { type: String, enum: ['Accepted', 'Wrong Answer', 'Error', 'Pending'], default: 'Pending' },
  testResults: [testResultSchema],
  executionTime: Number,
  memoryUsed: Number,
  createdAt: { type: Date, default: Date.now }
});

const Submission = mongoose.model('Submission', submissionSchema);
export default Submission;
