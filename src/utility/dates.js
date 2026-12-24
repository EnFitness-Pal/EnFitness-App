import moment from 'moment-timezone';

// Tracking is kept per calendar day of the user. toISOString() is in UTC, which
// is still the previous day until 7 am in Vietnam.
export const toDay = (date) => moment(date).format('YYYY-MM-DD');

// Without an offset, so the server does not convert it to another day.
export const toLocalDateTime = (date) => moment(date).format('YYYY-MM-DDTHH:mm:ss');


// For example "Thu, 24 Dec".
export const toDayLabel = (date) => moment(date).format('ddd, DD MMM');

// For example "Dec 24", or nothing without a date.
export const toShortDate = (date) => date ? moment(date).format('MMM D') : '';
