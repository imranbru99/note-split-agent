import { loadEnvFile } from "../src/lib/load-env";
import { BINDERY_NOTE, BINDERY_TITLE, LECTURE_NOTE, LECTURE_TITLE, RULE_NOTE, RULE_TITLE, SHELF_NOTE, SHELF_TITLE } from "../src/lib/samples";

async function main() {
  loadEnvFile();
  const bcrypt = (await import("bcryptjs")).default;
  const { prisma } = await import("../src/lib/prisma");
  const { filedLine, SPLIT_COUNT } = await import("../src/lib/split");
  const { enqueueJob, processPendingJobs } = await import("../src/lib/jobs");

  if (SPLIT_COUNT("Only a single line") !== 1) {
    throw new Error("A note with no blank line must be 1 block.");
  }
  if (SPLIT_COUNT("Same block\nstill the same block") !== 1) {
    throw new Error("A single line break is not a blank line.");
  }
  if (SPLIT_COUNT("One\n\nTwo\n\n\nThree\n\n") !== 3) {
    throw new Error("Blank lines must leave three non-empty blocks.");
  }
  if (SPLIT_COUNT("One\r\n\r\nTwo\r\n\r\nThree") !== 3) {
    throw new Error("Windows blank lines must leave three blocks.");
  }
  if (SPLIT_COUNT("   ") !== 0) {
    throw new Error("Whitespace-only text must be 0 blocks.");
  }
  if (BINDERY_NOTE.includes("\n") || SPLIT_COUNT(BINDERY_NOTE) !== 1) {
    throw new Error("The bindery note must be one line and count as 1 block.");
  }
  if (SPLIT_COUNT(LECTURE_NOTE) !== 3) {
    throw new Error("The lecture note must count as 3 blocks.");
  }
  if (SPLIT_COUNT(SHELF_NOTE) !== 2) {
    throw new Error("The shelf card must count as 2 blocks.");
  }

  await prisma.filing.deleteMany();
  await prisma.note.deleteMany();
  await prisma.pad.deleteMany();
  await prisma.job.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();

  const hash = (password: string) => bcrypt.hash(password, 10);
  const leila = await prisma.user.create({
    data: {
      name: "Leila Voss",
      email: "admin@notesplit.test",
      passwordHash: await hash("Admin12345!"),
      role: "ADMIN",
      title: "Desk editor",
    },
  });
  const owen = await prisma.user.create({
    data: {
      name: "Owen Blake",
      email: "staff@notesplit.test",
      passwordHash: await hash("Staff12345!"),
      role: "STAFF",
      title: "Copy reader",
    },
  });
  const jonah = await prisma.user.create({
    data: {
      name: "Jonah Pell",
      email: "user@notesplit.test",
      passwordHash: await hash("User12345!"),
      role: "USER",
      title: "Notebook keeper",
    },
  });

  const field = await prisma.pad.create({
    data: {
      name: "Field notebook",
      detail: "Cream paper torn from the pad after the Thursday lecture.",
      ownerId: jonah.id,
    },
  });
  const blotter = await prisma.pad.create({
    data: {
      name: "Desk blotter",
      detail: "One-line reminders that sit above the blotter.",
      ownerId: jonah.id,
    },
  });
  const press = await prisma.pad.create({
    data: {
      name: "Press copy",
      detail: "Lines waiting for a reader. Split stays off until the spacing is settled.",
      ownerId: owen.id,
    },
  });
  const archive = await prisma.pad.create({
    data: {
      name: "Archive shelf",
      detail: "Closed cards for boxes that already have a spine label.",
      ownerId: leila.id,
    },
  });

  const lecture = await prisma.note.create({
    data: {
      title: LECTURE_TITLE,
      body: LECTURE_NOTE,
      margin: "Three blocks, separated by blank lines. Do not summarize.",
      splitEnabled: true,
      ownerId: jonah.id,
      padId: field.id,
    },
  });
  const lectureCount = SPLIT_COUNT(lecture.body);
  if (lectureCount !== 3 || !lecture.splitEnabled) {
    throw new Error(`Lecture note filed the wrong count: ${lectureCount}`);
  }
  await prisma.filing.create({
    data: {
      noteId: lecture.id,
      actorId: jonah.id,
      blockCount: lectureCount,
      line: filedLine(lectureCount),
      source: "seed",
    },
  });

  const bindery = await prisma.note.create({
    data: {
      title: BINDERY_TITLE,
      body: BINDERY_NOTE,
      margin: "One line. No blank line, so the count is 1.",
      splitEnabled: true,
      ownerId: jonah.id,
      padId: blotter.id,
    },
  });
  const binderyCount = SPLIT_COUNT(bindery.body);
  if (binderyCount !== 1) {
    throw new Error(`Bindery note filed the wrong count: ${binderyCount}`);
  }
  await prisma.filing.create({
    data: {
      noteId: bindery.id,
      actorId: jonah.id,
      blockCount: binderyCount,
      line: filedLine(binderyCount),
      source: "seed",
    },
  });

  const rule = await prisma.note.create({
    data: {
      title: RULE_TITLE,
      body: RULE_NOTE,
      margin: "Split is off, so the job must skip this line.",
      splitEnabled: false,
      ownerId: owen.id,
      padId: press.id,
    },
  });

  const shelf = await prisma.note.create({
    data: {
      title: SHELF_TITLE,
      body: SHELF_NOTE,
      margin: "Closed. The job must leave the filed count alone.",
      splitEnabled: true,
      closed: true,
      ownerId: leila.id,
      padId: archive.id,
    },
  });
  const shelfCount = SPLIT_COUNT(shelf.body);
  await prisma.filing.create({
    data: {
      noteId: shelf.id,
      actorId: leila.id,
      blockCount: shelfCount,
      line: filedLine(shelfCount),
      source: "seed",
    },
  });

  const posts = [
    {
      slug: "a-blank-line-is-the-split",
      title: "A blank line is the split",
      excerpt: "Note Split counts the non-empty blocks that remain after a blank line. It does not rewrite the note.",
      body: [
        "Paste the note the way you wrote it. A blank line, including a line that holds only spaces, is the cut. Everything between cuts is one block, even if that block has ordinary line breaks inside it.",
        "After the Thursday lecture is three blocks. The graphite margin is the first. The question Mira asked in the room is the second. The question still owed is the third. SPLIT_COUNT files that as 3. There is no summary model and no second pass that shortens the sentences.",
        "Leave the blank line where the next thought actually starts. If you press return once, the two lines stay in the same block. Press return twice when you mean a split.",
      ].join("\n\n"),
    },
    {
      slug: "one-line-is-one-block",
      title: "One line is one block",
      excerpt: "A note with no blank line is 1 block. Bindery before noon is that note.",
      body: [
        "Call the bindery before noon about the spare cream stock. That sentence has no blank line, so the filed count is 1. Adding a period or a comma does not create a block. Only a blank line does.",
        "This is the rule for a reminder that should stay a reminder. If you later add a second thought, leave a blank line under the first. The live count on the sheet moves at once. The filed count stays until you file again or the job runs.",
        "An empty paste is zero blocks and cannot be filed. A sheet of spaces is empty. The desk will ask you to paste a note before it writes a count.",
      ].join("\n\n"),
    },
    {
      slug: "when-split-stays-off",
      title: "When split stays off",
      excerpt: "The flag is splitEnabled. Off means the note stays on the pad and the count is not filed.",
      body: [
        "Graphite rule check is one line with splitEnabled turned off. The words remain. The header says Off. File the count is refused, and FILE_BLOCK_COUNTS skips the note.",
        "Use the flag when the paste is still a draft of the spacing, or when you are holding a line you do not want in the filing list yet. Turn it back on when a blank line means a real block again. The next filing uses the text as it stands.",
        "Closed notes are skipped by the job even when split is on. The shelf card for the 2019 rulings is closed so its filed count stays the one already written.",
      ].join("\n\n"),
    },
    {
      slug: "file-the-count",
      title: "File the count, do not summarize",
      excerpt: "The number on the sheet is live. The filed count is the snapshot you stored.",
      body: [
        "The sheet shows how many non-empty blocks remain right now. That number is calculated from the paste. It is not saved until you press File the count, or until the job writes a filing.",
        "A filing stores the integer and a short line such as 3 blocks or 1 block. Earlier filings stay on the note. The newest one is the filed count the desk quotes.",
        "Run the job from the admin button File open notes, or from npm run jobs. It writes one filing for each open note that has split on and at least one block. It does not call a model. It does not email anyone. It does not shorten the paste.",
      ].join("\n\n"),
    },
    {
      slug: "a-pad-is-a-place",
      title: "A pad is a place on the desk",
      excerpt: "Field notebook holds the lecture. Desk blotter holds the one-line reminder. The count still belongs to the note.",
      body: [
        "A pad groups notes the way a physical pad sits in one spot: field notebook, desk blotter, press copy, archive shelf. Moving a note to another pad does not change SPLIT_COUNT.",
        "Delete a pad and the notes remain, unassigned, with their filings intact. Keep the paste concrete. A pad named Office is not a reason to hide a blank line.",
        "Keepers see their own pads. Staff and administrators see every pad, can file open splits, and can answer messages. Staff cannot edit roles or delete users. Those checks run in the server actions.",
      ].join("\n\n"),
    },
  ];

  for (const post of posts) {
    await prisma.blogPost.create({
      data: {
        ...post,
        published: true,
        publishedAt: new Date("2026-11-18T04:00:00.000Z"),
        authorId: leila.id,
      },
    });
  }

  await prisma.contactMessage.create({
    data: {
      name: "Helena Crowe",
      email: "helena@marginroom.example",
      topic: "Reading room",
      body: "Four of us share a reading room. Can a staff reader see every pad and file a count without being able to change who is an administrator or delete a keeper?",
      status: "open",
    },
  });

  await prisma.plan.createMany({
    data: [
      {
        name: "Pocket",
        priceLabel: "No charge",
        audience: "One keeper and the notes they paste",
        detail: "A private desk for field notes, blotter lines, and the blank lines you already type.",
        features: "Unlimited notes\nBlank-line block counts\nFiled snapshots\nCSV of your own notes",
        sortOrder: 1,
        active: true,
      },
      {
        name: "Reading room",
        priceLabel: "16 USD a month, arranged outside this app",
        audience: "A reader and the keepers on one desk",
        detail: "Staff can read every pad, file open splits, and answer messages. Staff cannot edit roles or delete users.",
        features: "Everything in Pocket\nStaff console\nShared filings\nCSV of every note",
        sortOrder: 2,
        active: true,
      },
      {
        name: "Archive",
        priceLabel: "36 USD a month, arranged outside this app",
        audience: "An administrator plus the reading room",
        detail: "Administrators change roles, remove empty accounts, and run File open notes. Payment still happens outside Note Split.",
        features: "Everything in Reading room\nRole changes\nUser deletion\nAudit log and the filing job",
        sortOrder: 3,
        active: true,
      },
    ],
  });

  await prisma.setting.createMany({
    data: [
      { key: "tagline", value: "Paste a note. Blank lines become the split. The filed number is the block count." },
      { key: "supportNote", value: "Messages stay on this desk. Note Split does not send email." },
    ],
  });

  const shelfFilingsBefore = await prisma.filing.count({ where: { noteId: shelf.id } });
  await enqueueJob("FILE_BLOCK_COUNTS", { note: "Seed filing" }, leila.id);
  const summary = await processPendingJobs();
  if (summary.processed !== 1 || summary.jobs[0]?.status !== "completed") {
    throw new Error(`Seed filing job did not complete: ${JSON.stringify(summary)}`);
  }

  const lectureFiled = await prisma.filing.findFirst({
    where: { noteId: lecture.id },
    orderBy: { createdAt: "desc" },
  });
  const binderyFiled = await prisma.filing.findFirst({
    where: { noteId: bindery.id },
    orderBy: { createdAt: "desc" },
  });
  if (!lectureFiled || lectureFiled.blockCount !== 3 || lectureFiled.line !== "3 blocks") {
    throw new Error(`Lecture filed count was ${lectureFiled?.blockCount ?? "missing"}.`);
  }
  if (!binderyFiled || binderyFiled.blockCount !== 1 || binderyFiled.line !== "1 block") {
    throw new Error(`Bindery filed count was ${binderyFiled?.blockCount ?? "missing"}.`);
  }
  const ruleFilings = await prisma.filing.count({ where: { noteId: rule.id } });
  if (ruleFilings !== 0) {
    throw new Error("A note with split off must not be filed.");
  }
  const shelfFilingsAfter = await prisma.filing.count({ where: { noteId: shelf.id } });
  if (shelfFilingsAfter !== shelfFilingsBefore) {
    throw new Error("A closed note must not be refiled by the job.");
  }

  console.log(`Seeded ${LECTURE_TITLE}. Filed count: ${lectureFiled.blockCount}.`);
  console.log(`Seeded ${BINDERY_TITLE}. Filed count: ${binderyFiled.blockCount}.`);
  await prisma.$disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
