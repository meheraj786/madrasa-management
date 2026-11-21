import { db } from "./db.js";

const studentProfiles = [
  [
    { name: "Sample Student 01", nameBn: "নমুনা শিক্ষার্থী ০১", gender: "male" },
    { name: "Sample Student 02", nameBn: "নমুনা শিক্ষার্থী ০২", gender: "male" },
    { name: "Sample Student 03", nameBn: "নমুনা শিক্ষার্থী ০৩", gender: "female" },
    { name: "Sample Student 04", nameBn: "নমুনা শিক্ষার্থী ০৪", gender: "male" },
    { name: "Sample Student 05", nameBn: "নমুনা শিক্ষার্থী ০৫", gender: "female" },
  ],
  [
    { name: "Sample Student 06", nameBn: "নমুনা শিক্ষার্থী ০৬", gender: "female" },
    { name: "Sample Student 07", nameBn: "নমুনা শিক্ষার্থী ০৭", gender: "male" },
    { name: "Sample Student 08", nameBn: "নমুনা শিক্ষার্থী ০৮", gender: "female" },
    { name: "Sample Student 09", nameBn: "নমুনা শিক্ষার্থী ০৯", gender: "male" },
    { name: "Sample Student 10", nameBn: "নমুনা শিক্ষার্থী ১০", gender: "female" },
  ],
  [
    { name: "Sample Student 11", nameBn: "নমুনা শিক্ষার্থী ১১", gender: "male" },
    { name: "Sample Student 12", nameBn: "নমুনা শিক্ষার্থী ১২", gender: "female" },
    { name: "Sample Student 13", nameBn: "নমুনা শিক্ষার্থী ১৩", gender: "male" },
    { name: "Sample Student 14", nameBn: "নমুনা শিক্ষার্থী ১৪", gender: "female" },
    { name: "Sample Student 15", nameBn: "নমুনা শিক্ষার্থী ১৫", gender: "male" },
  ],
  [
    { name: "Sample Student 16", nameBn: "নমুনা শিক্ষার্থী ১৬", gender: "female" },
    { name: "Sample Student 17", nameBn: "নমুনা শিক্ষার্থী ১৭", gender: "male" },
    { name: "Sample Student 18", nameBn: "নমুনা শিক্ষার্থী ১৮", gender: "female" },
    { name: "Sample Student 19", nameBn: "নমুনা শিক্ষার্থী ১৯", gender: "male" },
    { name: "Sample Student 20", nameBn: "নমুনা শিক্ষার্থী ২০", gender: "female" },
  ],
  [
    { name: "Sample Student 21", nameBn: "নমুনা শিক্ষার্থী ২১", gender: "male" },
    { name: "Sample Student 22", nameBn: "নমুনা শিক্ষার্থী ২২", gender: "female" },
    { name: "Sample Student 23", nameBn: "নমুনা শিক্ষার্থী ২৩", gender: "male" },
    { name: "Sample Student 24", nameBn: "নমুনা শিক্ষার্থী ২৪", gender: "female" },
    { name: "Sample Student 25", nameBn: "নমুনা শিক্ষার্থী ২৫", gender: "male" },
  ],
] as const;

const seedStudents = async () => {
  const classes = await db.orm.public.Class.orderBy((record) =>
    record.createdAt.asc(),
  ).all();
  if (classes.length !== studentProfiles.length) {
    throw new Error(
      `Expected ${studentProfiles.length} classes, found ${classes.length}`,
    );
  }

  const students = await db.orm.public.Student.all();
  const studentIds = new Set(students.map((student) => student.studentId));
  let createdCount = 0;

  for (const [classIndex, classRecord] of classes.entries()) {
    const roster = students.filter(
      (student) => student.classId === classRecord.id,
    );
    if (roster.length >= 5) {
      console.log(`${classRecord.name}: already has ${roster.length} students.`);
      continue;
    }

    let rosterCount = roster.length;
    const usedRollNumbers = new Set(roster.map((student) => student.rollNumber));
    for (let roll = 1; roll <= 5 && rosterCount < 5; roll += 1) {
      const rollNumber = String(roll).padStart(2, "0");
      if (usedRollNumbers.has(rollNumber)) continue;

      const profile = studentProfiles[classIndex][roll - 1];
      const studentId = `DEMO-2026-${classIndex + 1}-${rollNumber}`;
      if (studentIds.has(studentId)) {
        throw new Error(`Seed student ID already exists: ${studentId}`);
      }

      await db.orm.public.Student.create({
        studentId,
        ...profile,
        dateOfBirth: `${2012 + (roll % 3)}-01-${String(5 + roll).padStart(2, "0")}`,
        residentialType: roll % 2 === 0 ? "residential" : "non_residential",
        admissionDate: "2026-01-05",
        classId: classRecord.id,
        rollNumber,
        guardianName: `Sample Guardian ${classIndex + 1}-${rollNumber}`,
        guardianPhone: "00000000000",
        guardianRelation: "Father",
        address: "Seed demo data",
      });

      studentIds.add(studentId);
      usedRollNumbers.add(rollNumber);
      rosterCount += 1;
      createdCount += 1;
    }

    console.log(`${classRecord.name}: now has ${rosterCount} students.`);
  }

  console.log(`Created ${createdCount} sample students.`);
};

seedStudents()
  .catch((error: unknown) => {
    console.error("Student seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
