const router = require('express').Router();
const Appointment = require('../models/Appointment');
const auth = require('../middleware/auth');

// Book appointment
router.post('/', auth, async (req, res) => {
  try {
    const { doctorId, date, time, reason } = req.body;
    const appointment = await Appointment.create({
      patient: req.user.id,
      doctor: doctorId,
      date, time, reason
    });
    await appointment.populate(['patient', 'doctor']);
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my appointments
router.get('/my', auth, async (req, res) => {
  try {
    let query = req.user.role === 'doctor'
      ? { doctor: req.user.id }
      : { patient: req.user.id };

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update status
router.patch('/:id', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate('patient', 'name email').populate('doctor', 'name specialization');
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete appointment
router.delete('/:id', auth, async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
