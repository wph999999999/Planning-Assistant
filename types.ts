// Dimension 1: Measurement Unit
export enum GoalUnit {
    TIME = 'TIME',   // Tracked in minutes
    COUNT = 'COUNT'  // Tracked in times
}

// Dimension 2: Evaluation Period
export enum GoalPeriod {
    DAILY = 'DAILY',   // Resets every 00:00
    WEEKLY = 'WEEKLY'  // Resets every Monday 00:00
}

export interface Goal {
    id: string;
    title: string;
    color: string; // Tailwind class
    icon: string;  // Lucide icon name placeholder
    unit: GoalUnit;
    period: GoalPeriod;
    targetValue: number;
    isArchived: boolean;
    createdAt: number;
}

export interface Log {
    id: string;
    goalId: string;
    timestamp: number;
    value: number; // Minutes OR Count
    note?: string;
}

export interface TimerState {
    activeGoalId: string | null;
    startTime: number | null;
}

export interface DayStats {
    dateStr: string;
    totalTime: number;
    totalCount: number;
    completedGoals: number;
}
