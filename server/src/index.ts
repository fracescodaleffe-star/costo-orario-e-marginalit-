import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { unlinkSync, copyFileSync } from 'fs';
import { join } from 'path';
import { createDb, initializeSchema } from './db/database';
import { sql } from 'kysely';
import { addDays, eachDayOfInterval, startOfWeek, endOfWeek, startOfYear, differenceInCalendarWeeks } from 'date-fns';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const db = createDb();
await initializeSchema(db);

const upload = multer({ dest: join(process.cwd(), 'tmp') });
const DATA_DIR = join(process.cwd(), '..', 'data');
const DB_FILE = join(DATA_DIR, 'database.sqlite');

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/collaborators', async (_req, res) => {
  const collaborators = await db.selectFrom('collaborators').selectAll().orderBy('name').execute();
  res.json(collaborators);
});

app.post('/api/collaborators', async (req, res) => {
  const { name, email, phone, price_percentage = 100 } = req.body;
  if (!name) {
    return res.status(400).send('Nome obbligatorio');
  }
  const result = await db
    .insertInto('collaborators')
    .values({ name, email: email ?? null, phone: phone ?? null, price_percentage })
    .returningAll()
    .executeTakeFirst();
  res.status(201).json(result);
});

app.put('/api/collaborators/:id/percentage', async (req, res) => {
  const { id } = req.params;
  const { percentage } = req.body;
  const result = await db
    .updateTable('collaborators')
    .set({ price_percentage: percentage })
    .where('id', '=', Number(id))
    .returningAll()
    .executeTakeFirst();
  res.json(result);
});

app.get('/api/services', async (_req, res) => {
  const services = await db.selectFrom('services').selectAll().orderBy('name').execute();
  res.json(services);
});

app.post('/api/services', async (req, res) => {
  const { name, description, base_price = 0 } = req.body;
  if (!name) return res.status(400).send('Nome obbligatorio');
  const result = await db
    .insertInto('services')
    .values({ name, description: description ?? null, base_price })
    .returningAll()
    .executeTakeFirst();
  res.status(201).json(result);
});

app.put('/api/services/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, base_price } = req.body;
  const result = await db
    .updateTable('services')
    .set({ name, description: description ?? null, base_price })
    .where('id', '=', Number(id))
    .returningAll()
    .executeTakeFirst();
  res.json(result);
});

app.delete('/api/services/:id', async (req, res) => {
  const { id } = req.params;
  const serviceId = Number(id);
  const dependency = await db
    .selectFrom('daily_performances')
    .select((eb) => eb.fn.countAll().as('count'))
    .where('service_id', '=', serviceId)
    .executeTakeFirst();
  if ((dependency?.count as number) > 0) {
    return res.status(400).send('Prestazione utilizzata, impossibile eliminare');
  }
  await db.deleteFrom('services').where('id', '=', serviceId).execute();
  res.status(204).end();
});

app.post('/api/services/import', async (req, res) => {
  const { services } = req.body as { services: Array<Record<string, any>> };
  if (!Array.isArray(services)) {
    return res.status(400).send('Formato non valido');
  }
  const inserted: any[] = [];
  for (const service of services) {
    const name = service.nome ?? service.Name ?? service.Nome ?? service.name;
    if (!name) continue;
    const description = service.descrizione ?? service.Description ?? service.Descrizione ?? service.description ?? null;
    const base_price = Number(service.prezzo ?? service.Price ?? service.Prezzo ?? service.base_price ?? 0);
    const result = await db
      .insertInto('services')
      .values({ name, description, base_price })
      .onConflict((oc) => oc.column('name').doUpdateSet({ description, base_price }))
      .returningAll()
      .executeTakeFirst();
    if (result) inserted.push(result);
  }
  res.json(inserted);
});

app.get('/api/collaborator-services/:collaboratorId', async (req, res) => {
  const { collaboratorId } = req.params;
  const rows = await db
    .selectFrom('collaborator_services')
    .selectAll()
    .where('collaborator_id', '=', Number(collaboratorId))
    .execute();
  res.json(rows);
});

app.post('/api/collaborator-services', async (req, res) => {
  const { collaborator_id, service_id, price } = req.body;
  const result = await db
    .insertInto('collaborator_services')
    .values({ collaborator_id, service_id, price })
    .onConflict((oc) =>
      oc
        .columns(['collaborator_id', 'service_id'])
        .doUpdateSet({ price, created_at: sql`CURRENT_TIMESTAMP` })
    )
    .returningAll()
    .executeTakeFirst();
  res.json(result);
});

app.get('/api/daily-performances', async (req, res) => {
  const { date } = req.query;
  let query = db
    .selectFrom('daily_performances as dp')
    .innerJoin('services as s', 's.id', 'dp.service_id')
    .select(['dp.*', 's.name as service_name']);
  if (typeof date === 'string') {
    query = query.where('dp.date', '=', date);
  }
  const rows = await query.orderBy('dp.created_at desc').execute();
  res.json(rows);
});

app.post('/api/daily-performances', async (req, res) => {
  const { collaborator_id, service_id, date, quantity = 1, notes, patient_code } = req.body;
  const result = await db
    .insertInto('daily_performances')
    .values({ collaborator_id, service_id, date, quantity, notes: notes ?? null, patient_code: patient_code ?? null })
    .returningAll()
    .executeTakeFirst();
  res.status(201).json(result);
});

app.delete('/api/daily-performances/:id', async (req, res) => {
  await db.deleteFrom('daily_performances').where('id', '=', Number(req.params.id)).execute();
  res.status(204).end();
});

app.get('/api/orthodontic-performances', async (req, res) => {
  const { date } = req.query;
  let query = db.selectFrom('orthodontic_performances').selectAll();
  if (typeof date === 'string') {
    query = query.where('date', '=', date);
  }
  const rows = await query.orderBy('date desc').execute();
  res.json(rows);
});

app.post('/api/orthodontic-performances', async (req, res) => {
  const { patient_first_name, patient_last_name, fee, date, notes } = req.body;
  const result = await db
    .insertInto('orthodontic_performances')
    .values({ patient_first_name, patient_last_name, fee, date, notes: notes ?? null })
    .returningAll()
    .executeTakeFirst();
  res.status(201).json(result);
});

app.delete('/api/orthodontic-performances/:id', async (req, res) => {
  await db.deleteFrom('orthodontic_performances').where('id', '=', Number(req.params.id)).execute();
  res.status(204).end();
});

app.get('/api/employees', async (_req, res) => {
  const employees = await db.selectFrom('employees').selectAll().orderBy('last_name').execute();
  res.json(employees);
});

app.post('/api/employees', async (req, res) => {
  const result = await db.insertInto('employees').values(req.body).returningAll().executeTakeFirst();
  res.status(201).json(result);
});

app.get('/api/employee-time-entries/:employeeId', async (req, res) => {
  const { employeeId } = req.params;
  const { year, month } = req.query;
  let query = db.selectFrom('employee_time_entries').selectAll().where('employee_id', '=', Number(employeeId));
  if (year) {
    query = query.where('date', '>=', `${year}-01-01`).where('date', '<=', `${year}-12-31`);
  }
  if (month) {
    const monthStr = String(month).padStart(2, '0');
    query = query.where('date', 'like', `${year ?? new Date().getFullYear()}-${monthStr}-%`);
  }
  const entries = await query.orderBy('date').execute();
  res.json(entries);
});

app.post('/api/employee-time-entries', async (req, res) => {
  const payload = { ...req.body, source: 'manual' };
  const result = await db.insertInto('employee_time_entries').values(payload).returningAll().executeTakeFirst();
  res.status(201).json(result);
});

app.put('/api/employee-time-entries/:id', async (req, res) => {
  const { id } = req.params;
  const result = await db.updateTable('employee_time_entries').set(req.body).where('id', '=', Number(id)).returningAll().executeTakeFirst();
  res.json(result);
});

async function ensureAutomaticEntries() {
  const employees = await db.selectFrom('employees').selectAll().execute();
  if (!employees.length) return;
  const today = new Date();
  const start = startOfYear(today);
  for (const employee of employees) {
    const schedule: Record<number, number> = {
      0: employee.sunday_hours,
      1: employee.monday_hours,
      2: employee.tuesday_hours,
      3: employee.wednesday_hours,
      4: employee.thursday_hours,
      5: employee.friday_hours,
      6: employee.saturday_hours
    };
    const intervalDays = eachDayOfInterval({ start, end: addDays(today, -1) });
    for (const day of intervalDays) {
      const hours = schedule[day.getDay()];
      if (!hours) continue;
      const iso = day.toISOString().slice(0, 10);
      const existing = await db
        .selectFrom('employee_time_entries')
        .select('id')
        .where('employee_id', '=', employee.id)
        .where('date', '=', iso)
        .executeTakeFirst();
      if (existing) continue;
      await db
        .insertInto('employee_time_entries')
        .values({
          employee_id: employee.id,
          date: iso,
          entry_type: 'work',
          hours_worked: hours,
          source: 'automatic',
          original_hours_worked: hours
        })
        .execute();
    }
  }
}

app.get('/api/employees/summary', async (_req, res) => {
  await ensureAutomaticEntries();
  const employees = await db.selectFrom('employees').selectAll().execute();
  const currentYear = new Date().getFullYear();
  const startYear = `${currentYear}-01-01`;
  const endYear = `${currentYear}-12-31`;
  const summaries = [];
  for (const employee of employees) {
    const entries = await db
      .selectFrom('employee_time_entries')
      .selectAll()
      .where('employee_id', '=', employee.id)
      .where('date', '>=', startYear)
      .where('date', '<=', endYear)
      .execute();
    const workedHours = entries
      .filter((entry) => entry.entry_type === 'work' || entry.entry_type === 'overtime')
      .reduce((sum, entry) => sum + Number(entry.hours_worked), 0);
    const overtimeHours = entries
      .filter((entry) => entry.entry_type === 'overtime')
      .reduce((sum, entry) => sum + Number(entry.hours_worked), 0);
    const vacationHours = entries
      .filter((entry) => entry.entry_type === 'vacation')
      .reduce((sum, entry) => sum + Number(entry.hours_worked), 0);
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    const weekHours = entries
      .filter((entry) => {
        const d = new Date(entry.date);
        return d >= weekStart && d <= weekEnd && entry.entry_type !== 'vacation';
      })
      .reduce((sum, entry) => sum + Number(entry.hours_worked), 0);
    const weeklySchedule =
      Number(employee.monday_hours) +
      Number(employee.tuesday_hours) +
      Number(employee.wednesday_hours) +
      Number(employee.thursday_hours) +
      Number(employee.friday_hours) +
      Number(employee.saturday_hours) +
      Number(employee.sunday_hours);
    const weeksElapsed = differenceInCalendarWeeks(new Date(), startOfYear(new Date())) + 1;
    const expectedHours = weeklySchedule * weeksElapsed;

    summaries.push({
      employee,
      expectedHours,
      workedHours,
      overtimeHours,
      vacationDays: employee.vacation_days_per_year,
      vacationUsed: vacationHours / 8,
      weekHours
    });
  }
  res.json(summaries);
});

const computeReport = async (startDate: string, endDate: string) => {
  const rows = await db
    .selectFrom('daily_performances as dp')
    .innerJoin('collaborators as c', 'c.id', 'dp.collaborator_id')
    .innerJoin('services as s', 's.id', 'dp.service_id')
    .leftJoin('collaborator_services as cs', (join) =>
      join.onRef('cs.collaborator_id', '=', 'dp.collaborator_id').onRef('cs.service_id', '=', 'dp.service_id')
    )
    .select([
      'dp.collaborator_id as collaboratorId',
      'dp.service_id as serviceId',
      'dp.quantity',
      'c.name as collaboratorName',
      'c.price_percentage',
      's.name as serviceName',
      's.base_price',
      'cs.price as customPrice'
    ])
    .where('dp.date', '>=', startDate)
    .where('dp.date', '<=', endDate)
    .execute();

  const grouped = new Map<number, ReportItem>();
  for (const row of rows) {
    const price = row.customPrice ?? (Number(row.base_price) * Number(row.price_percentage)) / 100;
    const total = price * Number(row.quantity);
    let item = grouped.get(row.collaboratorId);
    if (!item) {
      item = {
        collaborator: {
          id: row.collaboratorId,
          name: row.collaboratorName,
          email: '',
          phone: '',
          price_percentage: Number(row.price_percentage)
        },
        services: [],
        total: 0
      };
      grouped.set(row.collaboratorId, item);
    }
    item.total += total;
    const existing = item.services.find((service) => service.service.id === row.serviceId);
    if (existing) {
      existing.quantity += Number(row.quantity);
      existing.total += total;
    } else {
      item.services.push({
        service: { id: row.serviceId, name: row.serviceName, description: '', base_price: Number(row.base_price) },
        quantity: Number(row.quantity),
        total
      });
    }
  }
  const items = Array.from(grouped.values());
  const grandTotal = items.reduce((sum, item) => sum + item.total, 0);
  return { items, grandTotal };
};

type ReportItem = {
  collaborator: { id: number; name: string; email: string; phone: string; price_percentage: number };
  services: Array<{ service: { id: number; name: string; description: string; base_price: number }; quantity: number; total: number }>;
  total: number;
};

app.get('/api/monthly-report', async (req, res) => {
  const { year, month } = req.query;
  if (!year || !month) return res.status(400).send('Parametri mancanti');
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(Number(year), Number(month), 0).toISOString().slice(0, 10);
  const report = await computeReport(startDate, endDate);
  res.json({ ...report, month: Number(month), year: Number(year) });
});

app.get('/api/annual-report', async (req, res) => {
  const { year, yearToDate } = req.query;
  if (!year) return res.status(400).send('Anno mancante');
  const startDate = `${year}-01-01`;
  let endDate = `${year}-12-31`;
  if (yearToDate === 'true') {
    const today = new Date();
    endDate = today.toISOString().slice(0, 10);
  }
  const report = await computeReport(startDate, endDate);
  res.json({ ...report, year: Number(year) });
});

app.get('/api/performance-stats', async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const startWeek = startOfWeek(new Date(), { weekStartsOn: 1 }).toISOString().slice(0, 10);
  const startMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  const [todayCount, weekCount, monthCount] = await Promise.all([
    db.selectFrom('daily_performances').select((eb) => eb.fn.countAll().as('count')).where('date', '=', today).executeTakeFirst(),
    db
      .selectFrom('daily_performances')
      .select((eb) => eb.fn.countAll().as('count'))
      .where('date', '>=', startWeek)
      .where('date', '<=', new Date().toISOString().slice(0, 10))
      .executeTakeFirst(),
    db
      .selectFrom('daily_performances')
      .select((eb) => eb.fn.countAll().as('count'))
      .where('date', '>=', startMonth)
      .where('date', '<=', new Date().toISOString().slice(0, 10))
      .executeTakeFirst()
  ]);
  res.json({ today: Number(todayCount?.count ?? 0), week: Number(weekCount?.count ?? 0), month: Number(monthCount?.count ?? 0) });
});

app.get('/api/collaborator-performance-stats', async (_req, res) => {
  const startMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  const rows = await db
    .selectFrom('daily_performances as dp')
    .innerJoin('collaborators as c', 'c.id', 'dp.collaborator_id')
    .select((eb) => [eb.ref('c.name').as('collaborator'), eb.fn.sum<number>('dp.quantity').as('count')])
    .where('dp.date', '>=', startMonth)
    .where('dp.date', '<=', new Date().toISOString().slice(0, 10))
    .groupBy('c.id')
    .execute();
  res.json(rows);
});

app.get('/api/backup', (_req, res) => {
  res.download(DB_FILE, 'database.sqlite');
});

app.post('/api/restore', upload.single('database'), (req, res) => {
  if (!req.file) return res.status(400).send('File mancante');
  copyFileSync(req.file.path, DB_FILE);
  unlinkSync(req.file.path);
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
