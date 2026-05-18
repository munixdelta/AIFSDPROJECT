/**
 * Employee Mongoose Model
 * Manages employee statistics, details, and evaluation scores.
 */

const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Employee name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Employee email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email address'
      ]
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true
    },
    skills: {
      type: [String],
      required: [true, 'At least one skill is required'],
      // Standard validation to make sure array is not empty
      validate: {
        validator: function (skillsArray) {
          return skillsArray && skillsArray.length > 0;
        },
        message: 'Employee must have at least one skill'
      }
    },
    performanceScore: {
      type: Number,
      required: [true, 'Performance score is required'],
      min: [0, 'Performance score cannot be less than 0'],
      max: [100, 'Performance score cannot exceed 100'],
      default: 0
    },
    experience: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: [0, 'Experience cannot be less than 0'],
      default: 0
    }
  },
  {
    timestamps: true // Automatically tracks registration & edit times
  }
);

module.exports = mongoose.model('Employee', employeeSchema);
