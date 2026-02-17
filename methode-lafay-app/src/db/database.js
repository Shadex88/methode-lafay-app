import Dexie from 'dexie';

const db = new Dexie('LafayTrainingDB');

db.version(1).stores({
  sessions: '++id, date, profileId',
  settings: 'key'
});

export const getSettings = async () => {
  const setting = await db.settings.get('appSettings');
  if (!setting) {
    const defaults = {
      key: 'appSettings',
      restDuration: 60,
      enableSound: true,
      enableVibration: true
    };
    await db.settings.add(defaults);
    return defaults;
  }
  return setting;
};

export const saveSettings = async (settings) => {
  const key = 'appSettings';
  const existing = await db.settings.get(key);
  if (existing) {
    return db.settings.update(key, settings);
  } else {
    return db.settings.add({ key, ...settings });
  }
};

export const saveSession = async (session) => {
  return db.sessions.add({
    ...session,
    date: new Date().toISOString()
  });
};

export const getSessions = async () => {
  return db.sessions.orderBy('date').reverse().toArray();
};

export const getSessionsByDate = async (startDate, endDate) => {
  return db.sessions
    .where('date')
    .between(startDate, endDate)
    .reverse()
    .toArray();
};

export const deleteSession = async (id) => {
  return db.sessions.delete(id);
};

export default db;
