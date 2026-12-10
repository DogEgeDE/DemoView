import { activities, currentActivityRegionId } from './demo-data.js';

const dayMilliseconds = 24 * 60 * 60 * 1000;

function registrationDateDay(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const deadline = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(deadline) || new Date(deadline).toISOString().slice(0, 10) !== date) return null;
  return deadline / dayMilliseconds;
}

export function registrationDaysRemaining(activity, now = Date.now()) {
  const deadlineDay = registrationDateDay(activity.registrationEndDate);
  if (deadlineDay === null) return null;
  const today = Math.floor((now + 8 * 60 * 60 * 1000) / dayMilliseconds);
  return deadlineDay - today;
}

export function sortActivitiesByDeadline(records, now = Date.now()) {
  return records.map((activity, index) => ({
    activity, index, remaining: registrationDaysRemaining(activity, now),
  })).sort((a, b) => {
    if (a.remaining === b.remaining) return a.index - b.index;
    if (a.remaining === null) return 1;
    if (b.remaining === null) return -1;
    return a.remaining - b.remaining;
  }).map(item => item.activity);
}

export function formatRegistrationPeriod(activity) {
  if (registrationDateDay(activity.registrationStartDate) === null
    || registrationDateDay(activity.registrationEndDate) === null) return '待公布';
  const formatDate = date => {
    const [, month, day] = date.split('-');
    return `${Number(month)}月${Number(day)}日`;
  };
  return `${formatDate(activity.registrationStartDate)}至${formatDate(activity.registrationEndDate)}`;
}

export function recommendedActivities(records = activities, regionId = currentActivityRegionId) {
  return sortActivitiesByDeadline(records.filter(activity => activity.regionId === regionId
    && activity.approvalStatus === 'approved'
    && activity.listingStatus === 'listed'));
}
