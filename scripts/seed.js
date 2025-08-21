import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectMongo } from '../src/config/mongo.js';
import User from '../src/repositories/user.model.js';
import Task from '../src/repositories/task.model.js';
import Plan from '../src/repositories/plan.model.js';
import Activity from '../src/repositories/activity.model.js';
async function run() {
  await connectMongo();


    await Promise.all([
    Task.syncIndexes(),
    Plan.syncIndexes(),
    Activity.syncIndexes(),
  ]);

  const email = 'me@example.com';
  const password = 'Password123!';

  let user = await User.findOne({ email });
  if (!user) {
    const passwordHash = await bcrypt.hash(password, 10);
    user = await User.create({
      email,
      passwordHash,
      timezone: process.env.DEFAULT_TIMEZONE || 'Asia/Hebron',
      workHours: { start: '09:00', end: '17:00', days: [1,2,3,4,5] },
      energyProfile: 'normal'
    });
    console.log('User created:', email);
  } else {
    console.log('User exists:', email);
  }

  // === مهم: عرّف created هنا ===
  const created = {};

  const sample = [
    { key: 'checkout-core', title: 'Implement checkout page (core)', importance: 5, difficulty: 3, estimateMinutes: 90, labels: ['frontend','urgent'], dueAt: new Date(Date.now()+36*3600*1000) },
    { key: 'login-bug',     title: 'Fix login bug on mobile',        importance: 4, difficulty: 2, estimateMinutes: 30, labels: ['bug'],                           dueAt: new Date(Date.now()+12*3600*1000) },
    { key: 'emails',        title: 'Write user onboarding emails',    importance: 3, difficulty: 2, estimateMinutes: 60, labels: ['marketing'] },
    { key: 'idx-review',    title: 'Database index review',           importance: 4, difficulty: 4, estimateMinutes: 50, labels: ['backend'],                      dueAt: new Date(Date.now()+72*3600*1000) },
    { key: 'task-svc-refactor', title: 'Refactor task service',       importance: 3, difficulty: 3, estimateMinutes: 120, labels: ['backend','refactor'] },
    { key: 'weekly-report', title: 'Prepare weekly report',           importance: 4, difficulty: 2, estimateMinutes: 40, labels: ['ops'],                          dueAt: new Date(Date.now()+24*3600*1000) }
  ];

  for (const data of sample) {
    const exists = await Task.findOne({ userId: user._id, title: data.title });
    if (exists) {
      created[data.key] = exists;
      console.log('Task exists:', data.title);
      continue;
    }
    const t = await Task.create({ userId: user._id, status: 'todo', ...data });
    created[data.key] = t;
    console.log('Task created:', data.title);
  }

  // تبعية: checkout-core يعتمد على idx-review (لو الاثنين موجودين)
  const checkout = created['checkout-core'];
  const idx = created['idx-review'];
  if (checkout && idx) {
    await Task.updateOne(
      { _id: checkout._id },
      { $addToSet: { dependsOn: idx._id } }
    );
    console.log('Dependency added: checkout-core -> idx-review');
  } else {
    console.warn('Dependency skipped: missing checkout-core or idx-review');
  }

  console.log('\nLogin with:\n- email:', email, '\n- password:', password);
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
