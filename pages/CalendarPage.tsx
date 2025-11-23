import React, { useState } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { getStartOfWeek, getWeekDays, formatDateCN, formatDuration, getStartOfDay } from '../utils/time';
import { Card, Modal } from '../components/ui';
import { GoalUnit } from '../types';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';

const CalendarPage: React.FC = () => {
    const { logs, goals } = useGlobal();
    const [selectedDate, setSelectedDate] = useState<number | null>(null);

    // Weekly Summary Calculation
    const startOfCurrentWeek = getStartOfWeek(Date.now());
    const weeklyLogs = logs.filter(l => l.timestamp >= startOfCurrentWeek);
    
    const totalTime = weeklyLogs
        .filter(l => goals.find(g => g.id === l.goalId)?.unit === GoalUnit.TIME)
        .reduce((acc, l) => acc + l.value, 0);

    // Calendar Grid Logic
    const weekDays = getWeekDays(Date.now());

    const getDayStatus = (timestamp: number) => {
        const start = getStartOfDay(timestamp);
        const end = start + 86400000;
        const dayLogs = logs.filter(l => l.timestamp >= start && l.timestamp < end);
        if (dayLogs.length === 0) return 'bg-slate-800 text-slate-500'; // No activity
        
        // Simple logic: Green if any activity, Yellow/Green logic could be more complex based on goal completion
        const hasSignificantActivity = dayLogs.length > 2 || dayLogs.some(l => l.value > 30);
        return hasSignificantActivity ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50';
    };

    const getDayLogs = (timestamp: number) => {
        const start = getStartOfDay(timestamp);
        const end = start + 86400000;
        return logs.filter(l => l.timestamp >= start && l.timestamp < end).sort((a, b) => b.timestamp - a.timestamp);
    };

    return (
        <div className="space-y-6 pb-24">
            <header>
                <h1 className="text-2xl font-bold text-white">数据回顾</h1>
            </header>

            {/* Weekly Summary */}
            <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-emerald-500/20">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-emerald-500/20 rounded-lg">
                        <Clock className="text-emerald-400" size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-slate-400">本周总专注时长</p>
                        <p className="text-2xl font-bold text-white">{formatDuration(totalTime)}</p>
                    </div>
                </div>
                <div className="space-y-2">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">活跃项目 TOP 3</p>
                    {/* Logic to find top 3 goals would go here, simplified for display */}
                    {goals.slice(0, 3).map(g => (
                        <div key={g.id} className="flex justify-between text-sm items-center">
                            <span className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${g.color}`}></span>
                                {g.title}
                            </span>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Calendar Grid (Weekly View for simplicity in this demo) */}
            <section>
                 <div className="flex justify-between items-center mb-3">
                    <h2 className="text-slate-400 text-sm font-semibold uppercase tracking-wider">本周概况</h2>
                    <span className="text-xs text-slate-500">{formatDateCN(startOfCurrentWeek)} - 现在</span>
                 </div>
                 <div className="grid grid-cols-7 gap-2">
                    {weekDays.map((date, idx) => {
                        const ts = date.getTime();
                        const isToday = getStartOfDay(Date.now()) === getStartOfDay(ts);
                        return (
                            <button 
                                key={idx}
                                onClick={() => setSelectedDate(ts)}
                                className={`aspect-[3/4] rounded-lg flex flex-col items-center justify-center p-1 transition-all ${getDayStatus(ts)} ${isToday ? 'ring-2 ring-white' : ''}`}
                            >
                                <span className="text-xs opacity-60 mb-1">{['日','一','二','三','四','五','六'][date.getDay()]}</span>
                                <span className="text-lg font-bold">{date.getDate()}</span>
                                {isToday && <span className="w-1 h-1 bg-white rounded-full mt-1"></span>}
                            </button>
                        );
                    })}
                 </div>
            </section>
            
            <section className="pt-4">
                 <h2 className="text-slate-400 text-sm font-semibold mb-3 uppercase tracking-wider">最近记录</h2>
                 <div className="space-y-3 pl-4 border-l-2 border-slate-800 ml-2">
                    {weeklyLogs.sort((a,b) => b.timestamp - a.timestamp).slice(0, 5).map(log => {
                        const goal = goals.find(g => g.id === log.goalId);
                        return (
                             <div key={log.id} className="relative pl-6 pb-2">
                                <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-slate-700 border-2 border-slate-950"></div>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-medium text-slate-200">{goal?.title}</p>
                                        <p className="text-xs text-slate-500">{formatDateCN(log.timestamp)}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-mono font-bold text-emerald-400">
                                            {log.value} {goal?.unit === GoalUnit.TIME ? 'm' : 'x'}
                                        </span>
                                    </div>
                                </div>
                             </div>
                        );
                    })}
                 </div>
            </section>

            {/* Day Detail Modal */}
            <Modal isOpen={!!selectedDate} onClose={() => setSelectedDate(null)} title={selectedDate ? `${formatDateCN(selectedDate)} 详情` : ''}>
                <div className="space-y-4">
                    {selectedDate && getDayLogs(selectedDate).length === 0 ? (
                        <p className="text-center text-slate-500 py-8">当日无记录</p>
                    ) : (
                        selectedDate && getDayLogs(selectedDate).map(log => {
                            const goal = goals.find(g => g.id === log.goalId);
                            return (
                                <div key={log.id} className="bg-slate-800 p-3 rounded-lg border border-slate-700 flex justify-between items-center">
                                    <div>
                                        <p className="font-bold text-white">{goal?.title}</p>
                                        <p className="text-xs text-slate-400">{log.note || '无备注'}</p>
                                    </div>
                                    <div className="text-emerald-400 font-mono font-bold">
                                        {log.value} {goal?.unit === GoalUnit.TIME ? '分' : '次'}
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default CalendarPage;
