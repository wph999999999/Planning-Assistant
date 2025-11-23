import { GoalPeriod } from "../types";

export const getStartOfDay = (timestamp: number): number => {
    const date = new Date(timestamp);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
};

export const getStartOfWeek = (timestamp: number): number => {
    const date = new Date(timestamp);
    const day = date.getDay(); // 0 (Sun) to 6 (Sat)
    // Adjust to make Monday index 0, Sunday index 6
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(date.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday.getTime();
};

export const formatDateCN = (timestamp: number): string => {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
};

export const formatTimeCN = (timestamp: number): string => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
};

export const formatDuration = (minutes: number): string => {
    if (minutes < 60) return `${minutes}分钟`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}小时${m}分` : `${h}小时`;
};

export const getWeekDays = (currentTimestamp: number): Date[] => {
    const start = getStartOfWeek(currentTimestamp);
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
        days.push(new Date(start + i * 24 * 60 * 60 * 1000));
    }
    return days;
};
