import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Goal, Log, TimerState, GoalUnit, GoalPeriod } from '../types';
import { getStartOfDay, getStartOfWeek } from '../utils/time';

interface GlobalContextType {
    goals: Goal[];
    logs: Log[];
    timer: TimerState;
    addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'isArchived'>) => void;
    deleteGoal: (id: string) => void;
    addLog: (log: Omit<Log, 'id' | 'timestamp'> & { timestamp?: number }) => void;
    startTimer: (goalId: string) => void;
    stopTimer: () => void;
    getGoalProgress: (goalId: string) => { current: number; target: number; remaining: number; percentage: number };
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const useGlobal = () => {
    const context = useContext(GlobalContext);
    if (!context) throw new Error("useGlobal must be used within GlobalProvider");
    return context;
};

export const GlobalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [goals, setGoals] = useState<Goal[]>([]);
    const [logs, setLogs] = useState<Log[]>([]);
    const [timer, setTimer] = useState<TimerState>({ activeGoalId: null, startTime: null });

    // Load Data
    useEffect(() => {
        const loadedGoals = localStorage.getItem('mylife_goals');
        const loadedLogs = localStorage.getItem('mylife_logs');
        const loadedTimer = localStorage.getItem('mylife_timer');

        if (loadedGoals) setGoals(JSON.parse(loadedGoals));
        if (loadedLogs) setLogs(JSON.parse(loadedLogs));
        if (loadedTimer) setTimer(JSON.parse(loadedTimer));
        
        // Mock data if empty for demo
        if (!loadedGoals) {
            const initialGoals: Goal[] = [
                { id: '1', title: '阅读', color: 'bg-emerald-500', icon: 'book', unit: GoalUnit.TIME, period: GoalPeriod.DAILY, targetValue: 30, isArchived: false, createdAt: Date.now() },
                { id: '2', title: '健身', color: 'bg-blue-500', icon: 'dumbbell', unit: GoalUnit.COUNT, period: GoalPeriod.WEEKLY, targetValue: 4, isArchived: false, createdAt: Date.now() }
            ];
            setGoals(initialGoals);
            localStorage.setItem('mylife_goals', JSON.stringify(initialGoals));
        }
    }, []);

    // Save Data Helpers
    const saveGoals = (newGoals: Goal[]) => {
        setGoals(newGoals);
        localStorage.setItem('mylife_goals', JSON.stringify(newGoals));
    };

    const saveLogs = (newLogs: Log[]) => {
        setLogs(newLogs);
        localStorage.setItem('mylife_logs', JSON.stringify(newLogs));
    };

    const saveTimer = (newTimer: TimerState) => {
        setTimer(newTimer);
        localStorage.setItem('mylife_timer', JSON.stringify(newTimer));
    };

    const addGoal = (goalData: Omit<Goal, 'id' | 'createdAt' | 'isArchived'>) => {
        const newGoal: Goal = {
            ...goalData,
            id: Date.now().toString(),
            createdAt: Date.now(),
            isArchived: false
        };
        saveGoals([...goals, newGoal]);
    };

    const deleteGoal = (id: string) => {
        saveGoals(goals.filter(g => g.id !== id));
    };

    const addLog = (logData: Omit<Log, 'id' | 'timestamp'> & { timestamp?: number }) => {
        const newLog: Log = {
            id: Date.now().toString() + Math.random().toString().slice(2, 5),
            goalId: logData.goalId,
            value: logData.value,
            timestamp: logData.timestamp || Date.now(),
            note: logData.note
        };
        saveLogs([...logs, newLog]);
    };

    const startTimer = (goalId: string) => {
        if (timer.activeGoalId) return; // Already running
        saveTimer({ activeGoalId: goalId, startTime: Date.now() });
    };

    const stopTimer = () => {
        if (!timer.activeGoalId || !timer.startTime) return;
        
        const now = Date.now();
        const durationMs = now - timer.startTime;
        const minutes = Math.round(durationMs / 60000);

        if (minutes > 0) {
            addLog({
                goalId: timer.activeGoalId,
                value: minutes,
                timestamp: now,
                note: 'Timer Session'
            });
        }
        
        saveTimer({ activeGoalId: null, startTime: null });
    };

    const getGoalProgress = (goalId: string) => {
        const goal = goals.find(g => g.id === goalId);
        if (!goal) return { current: 0, target: 0, remaining: 0, percentage: 0 };

        const now = Date.now();
        const start = goal.period === GoalPeriod.DAILY ? getStartOfDay(now) : getStartOfWeek(now);
        
        const relevantLogs = logs.filter(l => l.goalId === goalId && l.timestamp >= start);
        const current = relevantLogs.reduce((acc, log) => acc + log.value, 0);
        
        const remaining = Math.max(0, goal.targetValue - current);
        const percentage = Math.min(100, Math.round((current / goal.targetValue) * 100));

        return { current, target: goal.targetValue, remaining, percentage };
    };

    return (
        <GlobalContext.Provider value={{ goals, logs, timer, addGoal, deleteGoal, addLog, startTimer, stopTimer, getGoalProgress }}>
            {children}
        </GlobalContext.Provider>
    );
};
