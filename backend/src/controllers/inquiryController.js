import Inquiry from '../models/Inquiry.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';

// Public: Submit reservation or general inquiry
export const createInquiry = catchAsync(async (req, res) => {
  const inquiry = await Inquiry.create({
    type: req.body.type || 'reservation',
    customerName: req.body.customerName.trim(),
    phone: req.body.phone.trim(),
    email: (req.body.email || '').trim(),
    partySize: req.body.partySize ? Number(req.body.partySize) : 2,
    preferredDate: req.body.preferredDate || null,
    preferredTime: (req.body.preferredTime || '').trim() || 'Dinner (7:00 PM – 11:00 PM)',
    message: (req.body.message || '').trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Your table request has been received. Our team will confirm shortly.',
    data: {
      _id: inquiry._id,
      status: inquiry.status,
    },
  });
});

// Admin: Get all inquiries
export const getAdminInquiries = catchAsync(async (req, res) => {
  const query = {};
  if (req.query.status && req.query.status !== 'all') {
    query.status = req.query.status;
  }
  const inquiries = await Inquiry.find(query).sort({ createdAt: -1 }).limit(100);
  res.status(200).json({
    success: true,
    count: inquiries.length,
    data: inquiries,
  });
});

// Admin: Update inquiry status / notes
export const updateInquiryStatus = catchAsync(async (req, res, next) => {
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) return next(new AppError('Inquiry not found', 404));

  if (req.body.status) inquiry.status = req.body.status;
  if (typeof req.body.adminNotes === 'string') inquiry.adminNotes = req.body.adminNotes.trim();
  await inquiry.save();

  res.status(200).json({
    success: true,
    message: 'Inquiry updated',
    data: inquiry,
  });
});

// Admin: Delete inquiry
export const deleteInquiry = catchAsync(async (req, res, next) => {
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) return next(new AppError('Inquiry not found', 404));
  await inquiry.deleteOne();
  res.status(200).json({ success: true, message: 'Inquiry deleted' });
});
