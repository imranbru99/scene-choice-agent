# Scene Choice

Scene Choice is a workplace writing desk. A scene has an aim sentence on a slate column and two ordinary workplace lines on a clay column. The stored key is A or B, the line that does the aim. A learner picks one letter. The AIM_FILE job compares that pick with the key.

If the pick equals the key, the desk files **That line matches the aim.** Otherwise it files **The other line matches the aim.**

The `sceneEnabled` flag must be on before AIM_FILE writes either sentence. When the flag is off, the job reports the scenes it saw and leaves filings untouched.

This is a writing desk for choosing a sentence, such as asking for a deadline. It is not therapy.

Website: https://imrandev.bd

## Features

- **Slate and clay.** Every scene is two columns. The left column is slate and holds the aim. The right column is clay and holds line A and line B.
- **Stored key.** The key is the letter A or the letter B. It names the line that matches the aim. Learners pick without the letter printed on the practice view.
- **A pick.** The learner presses Pick A or Pick B. The desk stores that letter and clears the current filing so the next job writes a fresh sentence.
- **AIM_FILE.** The job reads the latest pick, compares it with the key, and files one sentence. Run it with npm run jobs or the admin button.
- **sceneEnabled.** When the flag is on, AIM_FILE writes filings. When it is off, the job reports the scenes it saw and writes nothing.
- **CSV.** Download scenes, picks, and filings. Staff and admins see the stored key in the scene export. Learners download their own rows.
- **Dark and light.** The desk toggle stores a local preference and paints the same slate and clay columns in either theme.
- **Journal.** The public journal explains aims, workplace lines, and the two filing sentences in ordinary language.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and an httpOnly JWT signed with jose using HS256. Middleware protects the desk, the admin, and the CSV routes. Roles are ADMIN, STAFF, and USER.

There is no Redis, no outbound email, no checkout, no file upload, and no live model.

## Roles

- ADMIN can edit roles, delete accounts, change `sceneEnabled`, and run jobs.
- STAFF can add scenes, edit account details, edit the journal, and run AIM_FILE. Staff cannot edit roles or delete users. Those server actions check for an admin and refuse a staff request.
- USER can write and pick on their own scenes and download their own CSV. Learner scene exports omit the stored key.

## Jobs

Queue AIM_FILE from the admin Jobs screen, then press **Run due jobs**. The same queue runs from the shell:

```bash
npm run jobs
```

## Scripts

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
npm run build
npm run jobs
```

## Seeded sign-in

- admin@scenechoice.test / Admin12345!
- staff@scenechoice.test / Staff12345!
- user@scenechoice.test / User12345!

The seed stores one pick that matches the key on “Ask for the deadline” and one pick that misses on “Send the notes”. After AIM_FILE, those scenes hold the two filing sentences. `sceneEnabled` is true.

## Theme

The header toggle switches a dark desk and a light desk. The choice is stored in this browser. The page background is split: slate on the left, clay on the right. A scene uses the same two columns.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
