import User from "../models/User.js";

export const linkStudentWithParent = async (student) => {
  if (!student.parentEmail) return;

  const parent = await User.findOne({
    email: student.parentEmail,
    role: "parent"
  });

  if (!parent) return;

  // link both sides
  student.parent = parent._id;
  await student.save();

  parent.children.push(student._id);
  await parent.save();
};
