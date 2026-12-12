const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const Course = require('./models/Course');
const Notification = require('./models/Notification');
const Gallery = require('./models/Gallery');

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  // 1. Remove courses: B.Sc CS, M.Sc CS, MA, Web Development, Graphic Design
  const delCourses = await Course.deleteMany({
    name: { $in: ['B.Sc Computer Science', 'M.Sc Computer Science', 'MA (Master of Arts) - Computer Applications', 'Web Development', 'Graphic Design'] }
  });
  console.log('Deleted courses:', delCourses.deletedCount);

  // 2. Notifications: keep only first, rename to 2026-27
  const notifs = await Notification.find().sort({ createdAt: 1 });
  console.log('Notifications before:', notifs.map(n => n.title));
  if (notifs.length > 0) {
    await Notification.updateOne({ _id: notifs[0]._id }, {
      title: 'Admissions Open for 2026-27',
      message: 'Admissions are now open for the 2026-27 academic session. Register early to avail discounts.'
    });
  }
  if (notifs.length > 1) {
    const delNotifs = await Notification.deleteMany({ _id: { $in: notifs.slice(1).map(n => n._id) } });
    console.log('Deleted notifications:', delNotifs.deletedCount);
  }

  // 3. Gallery updates
  const IMG1 = 'https://images.jdmagicbox.com/v2/comp/surajpur/m1/9999p7775.7775.240210063126.y6m1/catalogue/shree-sai-computer-education-wakeel-colony-surajpur-eflpdw6iqw.jpg';
  const LAB = 'https://images.jdmagicbox.com/v2/comp/surajpur/m1/9999p7775.7775.240210063126.y6m1/catalogue/shree-sai-computer-education-wakeel-colony-surajpur-9l0smlx2hi.jpg';
  const BLDG = 'https://images.jdmagicbox.com/v2/comp/surajpur/m1/9999p7775.7775.240210063126.y6m1/catalogue/shree-sai-computer-education-wakeel-colony-surajpur-01tnmj108y.jpg';

  await Gallery.updateOne({ title: 'Modern Classroom' }, { imageUrl: IMG1 });
  await Gallery.updateOne({ title: 'Computer Lab' }, { imageUrl: LAB });
  await Gallery.updateOne({ title: 'Institute Building' }, { imageUrl: BLDG });

  const delGal = await Gallery.deleteMany({ title: { $in: ['Award Ceremony 2023', 'Practical Session'] } });
  console.log('Deleted gallery items:', delGal.deletedCount);

  const remaining = await Gallery.find().sort({ createdAt: 1 });
  console.log('Gallery now:', remaining.map(g => `${g.title} -> ${g.imageUrl.slice(-40)}`));
  const courses = await Course.find().select('name');
  console.log('Courses now:', courses.map(c => c.name));

  await mongoose.disconnect();
  process.exit(0);
};
run().catch(e => { console.error(e); process.exit(1); });
