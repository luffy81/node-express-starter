/**
 * ! LOG UPDATE LIBRARY
 *
 * * 2023-03-26 - created
 * * 2025-06-26 - Refactored by Gemini
 * * v3 Final   - Made constructor and convertTo fully flexible.
 * * v4 Corrected - Removed unnecessary utcOffset plugin require, as it's included in the 'utc' plugin.
 *
 **/

import dayjs from 'dayjs';
async function loadPlugins() {
    const utc = (await import('dayjs/plugin/utc.js')).default;
    const timezone = (await import('dayjs/plugin/timezone.js')).default;
    const isSameOrBefore = (await import('dayjs/plugin/isSameOrBefore.js')).default;
    const relativeTime = (await import('dayjs/plugin/relativeTime.js')).default;

    dayjs.extend(utc);
    dayjs.extend(timezone);
    dayjs.extend(isSameOrBefore);
    dayjs.extend(relativeTime);
}
await loadPlugins();

export default class DateTimeZone {
    /**
     * @param {object} conf - Configuration object.
     * @param {string} [conf.timeZone='utc'] - The flexible timezone string.
     * Accepts IANA names (e.g., 'Asia/Jakarta'), 'utc', or UTC offsets (e.g., '+7', '-05:00').
     */
    constructor(conf = {}) {
        const { timeZone = 'utc' } = conf;
        const initialized = this.#initializeDayjs(timeZone);
        this.now = initialized.dayjsObj;
        this.timeZone = initialized.zoneName;

        if (!this.now.isValid()) {
            throw new Error(`[DateTimeZone] Failed to initialize valid date in timezone: ${this.timeZone}`);
        }
    }

    /**
     * Private helper to initialize a dayjs object based on a flexible zone string.
     * This is the single source of truth for creating zoned dayjs objects.
     * @param {string} zone - The zone string ('Asia/Jakarta', 'utc', '+7').
     * @param {string|Date|dayjs.Dayjs} [date=null] - The date to initialize with.
     * @param {string} [format=null] - The format of the date string.
     * @returns {{dayjsObj: dayjs.Dayjs, zoneName: string}}
     * @private
     */
    #initializeDayjs(zone, date = null, format = null) {
        let dayjsObj;
        let zoneName;

        if (/^([+-])\d/.test(zone)) {
            const offsetHours = parseInt(zone, 10);
            dayjsObj = dayjs(date || undefined, format).utcOffset(offsetHours);
            zoneName = dayjsObj.format('Z');
        } else if (zone.toLowerCase() === 'utc') {
            // ✅ Perbaikan: jangan lewatkan null
            dayjsObj = date === null ? dayjs.utc() : dayjs.utc(date, format);
            zoneName = 'utc';
        } else {
            dayjsObj = dayjs.tz(date || undefined, format, zone);
            zoneName = zone;
        }

        return { dayjsObj, zoneName };
    }

    /**
     * Sets the internal date object using the instance's timezone.
     * @param {string|Date|dayjs.Dayjs} date - The date to set.
     * @param {string} [format] - The format of the input date string.
     * @returns {DateTimeZone} The instance for chaining.
     */
    set(date, format) {
        const initialized = this.#initializeDayjs(this.timeZone, date, format);
        this.now = initialized.dayjsObj;
        return this;
    }

    #parseTimeInput(input) {
        if (typeof input === 'string') {
            const match = input.match(/^(\d+)([a-zA-Z]+)$/);
            if (match) {
                const amount = parseInt(match[1], 10);
                const unit = match[2].toLowerCase();

                const unitMap = {
                    'd': 'day',
                    'days': 'day',
                    'h': 'hour',
                    'hours': 'hour',
                    'm': 'minute',
                    'minutes': 'minute',
                    's': 'second',
                    'seconds': 'second',
                    'ms': 'millisecond',
                    'milliseconds': 'millisecond',
                    'w': 'week',
                    'weeks': 'week',
                    'M': 'month',
                    'months': 'month',
                    'y': 'year',
                    'years': 'year'
                };

                return {
                    amount,
                    unit: unitMap[unit] || unit
                };
            }
        }
        return null;
    }

    add(val, type) {
        const parsed = this.#parseTimeInput(val);
        if (parsed) {
            this.now = this.now.add(parsed.amount, parsed.unit);
        } else {
            this.now = this.now.add(val, type);
        }
        return this;
    }

    subtract(val, type) {
        const parsed = this.#parseTimeInput(val);
        if (parsed) {
            this.now = this.now.subtract(parsed.amount, parsed.unit);
        } else {
            this.now = this.now.subtract(val, type);
        }
        return this;
    }

    /**
     * Converts the current date object to a different timezone or UTC offset.
     * @param {string} targetZone - The target timezone (e.g., 'Asia/Jakarta', 'utc', '+7', '-05:00').
     * @returns {DateTimeZone} The instance for chaining.
     */
    convertTo(targetZone) {
        if (/^([+-])\d/.test(targetZone)) {
            const offsetHours = parseInt(targetZone, 10);
            this.now = this.now.utcOffset(offsetHours);
            this.timeZone = this.now.format('Z');
        } else if (targetZone.toLowerCase() === 'utc') {
            this.now = this.now.utc();
            this.timeZone = 'utc';
        } else {
            this.now = this.now.tz(targetZone);
            this.timeZone = targetZone;
        }
        return this;
    }

    format(format = 'YYYY-MM-DD HH:mm:ss') {
        return format.toLowerCase() === 'unix'
            ? this.now.valueOf()
            : this.now.format(format);
    }

    get() {
        return this.now;
    }

    /**
     * Calculates age and returns it as an object or a formatted string.
     * @param {string|Date|dayjs.Dayjs} birthDate - The date of birth.
     * @param {string} [birthDateFormat] - The format of the birthDate string (e.g., 'DD-MM-YYYY').
     * @param {string} [outputFormat] - A template for string output. Use Y for years, M for months, D for days.
     * @returns {object|string|null} The age as an object, a formatted string, or null on error.
     */
    calculateAge(birthDate, birthDateFormat, outputFormat) {
        const today = this.now;
        const birth = dayjs(birthDate, birthDateFormat);

        if (!birth.isValid()) {
            console.error('Invalid birthDate or format provided to calculateAge.');
            return null;
        }

        const years = today.diff(birth, 'year');
        const birthAfterYears = birth.add(years, 'year');

        const months = today.diff(birthAfterYears, 'month');
        const birthAfterMonths = birthAfterYears.add(months, 'month');

        const days = today.diff(birthAfterMonths, 'day');

        const ageObject = { years, months, days };

        if (outputFormat && typeof outputFormat === 'string') {
            return outputFormat
                .replace('Y', ageObject.years)
                .replace('M', ageObject.months)
                .replace('D', ageObject.days);
        }

        return ageObject;
    }

    /**
     * Get array of dates between start and end date.
     * @param {string|Date|dayjs.Dayjs} startDate
     * @param {string|Date|dayjs.Dayjs} endDate
     * @param {string} [format='YYYY-MM-DD']
     * @param {string} [stepType='day']
     * @returns {string[]}
     */
    getBetweenDates(startDate, endDate, format = 'YYYY-MM-DD', stepType = 'day') {
        let current = dayjs(startDate).clone();
        const end = dayjs(endDate);
        const dates = [];

        while (current.isSameOrBefore(end)) {
            dates.push(current.format(format));
            current = current.add(1, stepType);
        }

        return dates;
    }
}
