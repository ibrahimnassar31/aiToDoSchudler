import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import tz from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(tz);

const DEFAULT_TZ = process.env.DEFAULT_TIMEZONE || 'Asia/Hebron';
dayjs.tz.setDefault(DEFAULT_TZ);

export { dayjs, DEFAULT_TZ };
