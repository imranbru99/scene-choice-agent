import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { MATCH_LINE, MISS_LINE, SEEDED_SCENES, sceneSentencesOk } from "../src/lib/scene";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.sceneFiling.deleteMany();
  await prisma.scenePick.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.job.deleteMany();
  await prisma.scene.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Scene Choice install, including roles, account deletion, sceneEnabled, and every scene.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Desk staff. Add scenes, run AIM_FILE, and edit the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Learner desk. Keep your own scenes, pick line A or line B, and download your own CSV.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@scenechoice.test",
      passwordHash: adminHash,
      name: "Nia Okonkwo",
      phone: "0113 555 014",
      address: "18 Clay Court, Leeds",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@scenechoice.test",
      passwordHash: staffHash,
      name: "Harun Rahman",
      phone: "0113 555 018",
      address: "18 Clay Court, Leeds",
      roleId: staffRole.id,
    },
  });
  const learner = await prisma.user.create({
    data: {
      email: "user@scenechoice.test",
      passwordHash: userHash,
      name: "Elise Ward",
      phone: "0113 555 042",
      address: "4 Slate Walk, Leeds",
      notifyOnScene: true,
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Scene Choice" },
      { key: "supportEmail", value: "hello@scenechoice.test" },
      { key: "deskName", value: "Clay Court desk" },
      { key: "sceneEnabled", value: "true" },
    ],
  });

  const scenes = [];
  for (const item of SEEDED_SCENES) {
    if (!sceneSentencesOk(item.aim, item.lineA, item.lineB)) {
      throw new Error(`Seed scene "${item.title}" is not a pair of workplace sentences.`);
    }
    scenes.push(
      await prisma.scene.create({
        data: {
          ownerId: learner.id,
          authorId: admin.id,
          title: item.title,
          aim: item.aim,
          lineA: item.lineA,
          lineB: item.lineB,
          key: item.key,
        },
      }),
    );
  }

  const deadline = scenes[0];
  const notes = scenes[1];
  await prisma.scenePick.create({ data: { sceneId: deadline.id, pickerId: learner.id, choice: "A" } });
  await prisma.scenePick.create({ data: { sceneId: notes.id, pickerId: learner.id, choice: "A" } });

  await prisma.job.create({
    data: {
      type: "AIM_FILE",
      payload: JSON.stringify({}),
      status: "pending",
      createdById: admin.id,
    },
  });
  await processDueJobs();

  const filedDeadline = await prisma.scene.findUnique({ where: { id: deadline.id }, include: { picks: true } });
  const filedNotes = await prisma.scene.findUnique({ where: { id: notes.id }, include: { picks: true } });
  if (!filedDeadline || !filedNotes) throw new Error("Seeded scenes are missing.");
  if (filedDeadline.lineA !== "Could you tell me the deadline for the draft?") {
    throw new Error(`Deadline line was "${filedDeadline.lineA}".`);
  }
  if (filedDeadline.key !== "A" || filedDeadline.picks[0]?.choice !== "A") {
    throw new Error("The matching seed pick does not equal the key.");
  }
  if (filedDeadline.filing !== MATCH_LINE) {
    throw new Error(`Match filing was "${filedDeadline.filing}".`);
  }
  if (filedNotes.key !== "B" || filedNotes.picks[0]?.choice !== "A") {
    throw new Error("The miss seed pick should differ from the key.");
  }
  if (filedNotes.filing !== MISS_LINE) {
    throw new Error(`Miss filing was "${filedNotes.filing}".`);
  }

  const filingLines = new Set((await prisma.sceneFiling.findMany({ select: { line: true } })).map((row) => row.line));
  if (!filingLines.has(MATCH_LINE)) throw new Error(`Missing filing sentence "${MATCH_LINE}".`);
  if (!filingLines.has(MISS_LINE)) throw new Error(`Missing filing sentence "${MISS_LINE}".`);
  if ((await prisma.scenePick.count()) !== 2) throw new Error("Seed should store one matching pick and one miss.");

  const quiet = await prisma.scene.findFirst({ where: { title: "Move the standup" } });
  if (!quiet || quiet.filing !== "") throw new Error("A scene with no pick was filed.");

  const enabled = await prisma.setting.findUnique({ where: { key: "sceneEnabled" } });
  if (enabled?.value !== "true") throw new Error("sceneEnabled was not true.");

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff role includes a permission the server actions refuse.");
  }
  if (!staffKeys.has("scenes.write.all")) throw new Error("Staff cannot add scenes.");
  if ((await prisma.job.count({ where: { status: "failed" } })) !== 0) throw new Error("Seed left a failed job.");
  const completed = await prisma.job.count({ where: { type: "AIM_FILE", status: "completed" } });
  if (completed !== 1) throw new Error("AIM_FILE did not complete.");

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "the-slate-column-holds-the-aim",
        title: "The slate column holds the aim",
        excerpt: "An aim on Scene Choice is one sentence that names a workplace task, such as asking for the date a draft is due.",
        authorName: "Nia Okonkwo",
        published: true,
        content: article([
          "The left column of a Scene Choice scene is slate. It holds one sentence: the aim. The aim says what the speaker needs to get done. Ask a colleague for the date the draft is due. Tell the group you will send the meeting notes today. Offer to cover the front desk during lunch. Each of those is an aim because a reader can point at the work.",
          "A slogan is not an aim. A single adjective is not an aim. The slate column is not a place for a mood or a private story. Write the task in plain words and end the sentence. If you cannot tell whether a line finished the task, the aim is still too vague.",
          "Keep the two candidate lines out of the slate column. They belong on the clay side. The learner should be able to read the aim once, then compare it with line A and line B without hunting through a paragraph.",
          "When you change the aim, the current filing clears. AIM_FILE can write a fresh sentence after the next pick. The letters you saved are the letters that come back.",
        ]),
      },
      {
        slug: "two-ordinary-workplace-lines",
        title: "Two ordinary workplace lines",
        excerpt: "Line A and line B are sentences you could say at work, such as asking for a deadline or saying where you parked.",
        authorName: "Harun Rahman",
        published: true,
        content: article([
          "The clay column holds two lines. Both should sound like ordinary workplace sentences. Could you tell me the deadline for the draft? I will send the meeting notes this afternoon. Could we start the standup fifteen minutes later tomorrow? I can cover the front desk from noon until one. Those lines name a task, a time, or a person.",
          "The other line in the pair is ordinary too. It just does not do the aim. The coffee machine on the third floor is being cleaned. I parked in the visitor bay this morning. The lobby plants were watered yesterday. A learner who is rushing can pick the familiar sentence that does not answer the aim. That is the practice.",
          "Do not write a line that insults a colleague or invents a private fact. Do not paste a policy manual into the box. Four words is the floor, and a full stop or a question mark is the end. The two lines must differ from each other and from the aim.",
          "The stored key is A or B. It is the line that matches the aim. The practice view does not print that letter. Editors see it on the admin scene and on the edit form.",
        ]),
      },
      {
        slug: "what-the-filing-sentence-means",
        title: "What the filing sentence means",
        excerpt: "AIM_FILE writes one of two sentences, and sceneEnabled has to be on before either sentence is stored.",
        authorName: "June Pell",
        published: true,
        content: article([
          "A pick stores the letter A or the letter B and clears the current filing. Nothing about a match is written at the moment of the click. The sentence arrives when AIM_FILE runs.",
          "If the latest pick equals the stored key, the job files: That line matches the aim. If the latest pick is the other letter, the job files: The other line matches the aim. Those are the only two sentences. A scene with no pick is skipped.",
          "sceneEnabled is the flag on the settings screen. When it is on, the job writes the sentence and can leave a desk notice for the learner. When it is off, the job reports how many scenes it saw and writes nothing. You can run the queue with the admin button or with npm run jobs. There is no separate worker and no Redis.",
          "The filing sentence says whether a letter matched a stored key. It does not score a person, and it does not tell a manager what to do next. Read it, then write the next scene if you want more practice.",
        ]),
      },
      {
        slug: "staff-and-the-two-refusals",
        title: "Staff and the two refusals",
        excerpt: "Staff can add scenes and run the job. The server refuses role edits and account deletion from a staff session.",
        authorName: "June Pell",
        published: true,
        content: article([
          "Scene Choice has three roles. ADMIN can change roles, delete accounts, and turn sceneEnabled on or off. STAFF can add scenes for any learner, edit the journal, read the inbox, and run AIM_FILE. USER keeps their own scenes and picks a line.",
          "Two actions stay with an admin even if someone builds a form by hand. Saving a role checks that the signed-in role is ADMIN. Deleting a user checks the same thing. A staff session is sent to the forbidden page and the database is left as it was.",
          "The seed also withholds the users.delete and roles.write permissions from staff. The action check is the second lock. Granting the permission in the role screen does not let a staff account through, because the action looks at the role name.",
          "Keep at least one active admin. The desk will not let you demote or delete the last one. That rule is there so a floor cannot lock itself out of the settings and the job button.",
        ]),
      },
      {
        slug: "editor-notes-for-friday",
        title: "Editor notes for Friday",
        excerpt: "A short draft for editors preparing the Friday handover scenes. It stays off the public journal until it is published.",
        authorName: "Harun Rahman",
        published: false,
        content: article([
          "Friday handover scenes should stay concrete. Ask for the deadline. Confirm the notes will go out. Ask to move the standup by fifteen minutes. Offer the lunch cover. Ask for a status before Friday. Ask for a quiet room at three.",
          "Write the aim first. Then write the line that does it. Then write a second workplace sentence that a busy person might pick by mistake. Store the key. Leave the pick to the learner.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Priya Sen",
        role: "Operations lead",
        quote: "I write the aim on the slate side before a handover, then I pick the line that actually asks for the deadline.",
        sortOrder: 1,
      },
      {
        name: "Carl Nguyen",
        role: "Team coordinator",
        quote: "The clay column keeps both sentences ordinary. One offers to cover the front desk. The other talks about a folder.",
        sortOrder: 2,
      },
      {
        name: "Adele Frost",
        role: "Office manager",
        quote: "We run AIM_FILE after the picks. The filing sentence is either a match or a pointer to the other line.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Practice",
        price: "$0",
        period: "for a learner",
        description: "One account, your own scenes, and a CSV of your picks and filings.",
        features: "Write aims and two lines\nPick A or B\nDownload your own CSV",
        sortOrder: 1,
      },
      {
        name: "Floor",
        price: "$16",
        period: "per month, listed",
        description: "A staff seat that can add scenes for a team and run the filing job.",
        features: "Scenes for any learner\nAIM_FILE from the admin button\nJournal edits",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "House",
        price: "$42",
        period: "per month, listed",
        description: "The admin install: roles, the sceneEnabled flag, and the full account directory.",
        features: "Role edits\nAccount deletion\nsceneEnabled and the audit trail",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Slate and clay mark",
        path: "/icon",
        mime: "image/png",
        note: "Generated icon. Left half slate, right half clay. No file is uploaded.",
      },
      {
        name: "Sample scene",
        path: "/sample",
        mime: "text/html",
        note: "Public sample with an aim about a deadline and two workplace lines.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "June Pell",
      email: "june.pell@scenechoice.test",
      subject: "Scenes for the Friday handover",
      message: "Please add six scenes about asking for a deadline, moving a standup, and sending notes. This is for the Friday handover practice on Clay Court.",
      userId: admin.id,
    },
  });
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
