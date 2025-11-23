import React, { useState, useEffect } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { GoalPeriod, GoalUnit } from '../types';
import { Card, Button, ProgressBar, Modal } from '../components/ui';
import { Play, Square, Plus, CheckCircle2 } from 'lucide-react';
import { formatDuration } from '../utils/time';

const Dashboard: React.FC = () => {
    const { goals, timer, startTimer, stopTimer, addLog, getGoalProgress } = useGlobal();
    const [elapsed, setElapsed] = useState(0);
    const [manualLogGoal, setManualLogGoal] = useState<string | null>(null);
    const [manualValue, setManualValue] = useState<string>('');

    // Timer Interval
    useEffect(() => {
        let interval: any;
        if (timer.activeGoalId && timer.startTime) {
            interval = setInterval(() => {
                const now = Date.now();
                setElapsed(Math.floor((now - timer.startTime!) / 1000));
            }, 1000);
        } else {
            setElapsed(0);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const formatElapsed = (seconds: number) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const dailyGoals = goals.filter(g => g.period === GoalPeriod.DAILY && !g.isArchived);
    const weeklyGoals = goals.filter(g => g.period === GoalPeriod.WEEKLY && !g.isArchived);

    const handleManualSubmit = () => {
        if (manualLogGoal && manualValue) {
            addLog({
                goalId: manualLogGoal,
                value: parseFloat(manualValue),
                note: 'Manual Entry'
            });
            setManualLogGoal(null);
            setManualValue('');
        }
    };

    return (
        <div className="space-y-6 pb-24">
            <header className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white">今日概览</h1>
                {timer.activeGoalId && (
                    <div className="bg-emerald-500/10 border border-emerald-500/50 px-3 py-1 rounded-full flex items-center gap-2">
                        <span className="animate-pulse w-2 h-2 bg-emerald-500 rounded-full"></span>
                        <span className="text-emerald-500 font-mono font-bold">{formatElapsed(elapsed)}</span>
                    </div>
                )}
            </header>

            {/* Daily Goals Grid */}
            <section>
                <h2 className="text-slate-400 text-sm font-semibold mb-3 uppercase tracking-wider">今日任务</h2>
                <div className="grid grid-cols-2 gap-3">
                    {dailyGoals.map(goal => {
                        const { current, target, percentage } = getGoalProgress(goal.id);
                        const isTimerActive = timer.activeGoalId === goal.id;
                        
                        return (
                            <Card key={goal.id} className="relative overflow-hidden flex flex-col justify-between aspect-square">
                                <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                                    <div className="w-24 h-24 rounded-full border-8 border-slate-500" 
                                         style={{ 
                                             clipPath: `polygon(0 0, 100% 0, 100% ${percentage}%, 0 ${percentage}%)` // Simple visual hack, for real production use SVG
                                         }} 
                                    />
                                </div>
                                
                                <div>
                                    <h3 className="font-bold truncate">{goal.title}</h3>
                                    <p className="text-xs text-slate-400 mt-1">
                                        {current} / {target} {goal.unit === GoalUnit.TIME ? '分' : '次'}
                                    </p>
                                </div>

                                <div className="flex justify-center mt-2">
                                    {/* Circular Progress (CSS based) */}
                                    <div className="relative w-16 h-16 flex items-center justify-center">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-700" />
                                            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" 
                                                className={percentage >= 100 ? "text-emerald-500" : "text-blue-500"}
                                                strokeDasharray={175}
                                                strokeDashoffset={175 - (percentage / 100) * 175}
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                             {goal.unit === GoalUnit.TIME ? (
                                                isTimerActive ? (
                                                    <button onClick={stopTimer} className="bg-red-500/20 p-2 rounded-full text-red-500 hover:bg-red-500 hover:text-white transition">
                                                        <Square size={16} fill="currentColor" />
                                                    </button>
                                                ) : (
                                                    <button onClick={() => startTimer(goal.id)} className="bg-emerald-500/20 p-2 rounded-full text-emerald-500 hover:bg-emerald-500 hover:text-white transition">
                                                        <Play size={16} fill="currentColor" />
                                                    </button>
                                                )
                                             ) : (
                                                <button onClick={() => addLog({ goalId: goal.id, value: 1 })} className="bg-blue-500/20 p-2 rounded-full text-blue-500 hover:bg-blue-500 hover:text-white transition">
                                                    <Plus size={16} />
                                                </button>
                                             )}
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    className="absolute top-2 right-2 text-slate-600 hover:text-white"
                                    onClick={() => setManualLogGoal(goal.id)}
                                >
                                    <span className="text-xs">:::</span>
                                </button>
                            </Card>
                        );
                    })}
                    {dailyGoals.length === 0 && (
                        <div className="col-span-2 text-center py-8 text-slate-500 bg-slate-800/50 rounded-xl border border-dashed border-slate-700">
                            暂无今日目标
                        </div>
                    )}
                </div>
            </section>

            {/* Weekly Goals List */}
            <section>
                <h2 className="text-slate-400 text-sm font-semibold mb-3 uppercase tracking-wider">本周目标</h2>
                <div className="space-y-3">
                    {weeklyGoals.map(goal => {
                        const { current, target, remaining, percentage } = getGoalProgress(goal.id);
                        return (
                            <Card key={goal.id}>
                                <div className="flex justify-between items-end mb-1">
                                    <div>
                                        <h3 className="font-bold">{goal.title}</h3>
                                        <p className="text-xs text-slate-400">本周进度: {current} / {target}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs text-emerald-400 font-medium bg-emerald-400/10 px-2 py-0.5 rounded">
                                            还需: {remaining} {goal.unit === GoalUnit.TIME ? '分' : '次'}
                                        </span>
                                    </div>
                                </div>
                                <ProgressBar percentage={percentage} colorClass={goal.color.replace('bg-', 'bg-')} />
                                <div className="mt-3 flex justify-end gap-2">
                                     <Button variant="secondary" className="text-xs py-1 px-2 h-8" onClick={() => setManualLogGoal(goal.id)}>记录进度</Button>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </section>

            <Modal isOpen={!!manualLogGoal} onClose={() => setManualLogGoal(null)} title="手动记录">
                <div className="space-y-4">
                    <p className="text-sm text-slate-400">
                        {goals.find(g => g.id === manualLogGoal)?.title}
                    </p>
                    <div>
                        <label className="block text-xs mb-1">数值 ({goals.find(g => g.id === manualLogGoal)?.unit === GoalUnit.TIME ? '分钟' : '次数'})</label>
                        <input 
                            type="number" 
                            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white focus:border-emerald-500 outline-none"
                            autoFocus
                            value={manualValue}
                            onChange={(e) => setManualValue(e.target.value)}
                        />
                    </div>
                    <Button onClick={handleManualSubmit} className="w-full justify-center">确认添加</Button>
                </div>
            </Modal>
        </div>
    );
};

export default Dashboard;