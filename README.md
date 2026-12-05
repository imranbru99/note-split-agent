# Note Split

Note Split stores a note you paste. SPLIT_COUNT splits that text on blank lines and files how many non-empty blocks remain. A note with no blank line is 1 block. The flag is splitEnabled. There is no summary model.

The sheet is a torn notebook page with graphite rules and a margin line. A dark and light toggle sits in the header. There is no checkout, no email delivery, no file upload, and no live model.

Website: https://imrandev.bd

## Features

- **Notebook keeper.** Cream paper torn from the pad after the Thursday lecture.

## Setup

```bash
cd apps/note-split-agent
npm install
npx prisma db push
npm run db:seed
npm run build
npm run dev
```

The database is SQLite at `prisma/dev.db`. Copy `.env.example` to `.env` if you need a fresh file. `JWT_SECRET` must be at least 32 characters. Sessions are httpOnly cookies signed with HS256.

## Accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | admin@notesplit.test | Admin12345! |
| Staff | staff@notesplit.test | Staff12345! |
| Keeper | user@notesplit.test | User12345! |

Staff can open the admin desk, file open notes, edit pastes, and answer messages. Staff cannot edit roles or delete users. Those checks live in the server actions, so a hidden form field does not bypass them.

## What the seed proves

Jonah Pell owns **After the Thursday lecture** on the Field notebook. Split is on. The paste is three real blocks separated by blank lines. The filed count is **3**.

Jonah also owns **Bindery before noon** on the Desk blotter. The paste is one line with no blank line. The filed count is **1**.

The seed writes both filings, queues `FILE_BLOCK_COUNTS`, and runs it. The newest filing for each note is still 3 and 1. **Graphite rule check** keeps splitEnabled off, so the job does not file it. **Shelf card for the 2019 rulings** is closed, so the job leaves its filed count of 2 alone.

## Jobs

`npm run jobs` processes pending jobs with no Redis. The admin button **File open notes** queues `FILE_BLOCK_COUNTS` and runs the same worker. The job writes one filing for each open note that has split on and at least one block.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
