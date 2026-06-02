import { useState, useEffect } from 'react';
import axios from 'axios';
import './CandidateStats.css';

const CandidateStats = ({ onBack }) => {
    const [setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState(null);
    const [topSalary, setTopSalary] = useState([]);
    const [topExperience, setTopExperience] = useState([]);

    useEffect(() => {
        const controller = new AbortController();

        const fetchAll = async () => {
            try {
                const [summaryRes, salaryRes, expRes, candidatesRes] = await Promise.all([
                    axios.get('/api/analytics/summary', { signal: controller.signal }),
                    axios.get('/api/analytics/topsalary', { signal: controller.signal }),
                    axios.get('/api/analytics/topexperience', { signal: controller.signal }),
                    axios.get('/api/candidates', { signal: controller.signal }),
                ]);
                setSummary(summaryRes.data);
                setTopSalary(salaryRes.data);
                setTopExperience(expRes.data);
                setCandidates(candidatesRes.data);
            } catch (err) {
                if (!axios.isCancel(err)) {
                    console.error(err);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchAll();
        return () => controller.abort();
    }, []);

    const formatSalary = (salary) => {
        return new Intl.NumberFormat('ru-RU').format(salary) + ' ₽';
    };

    if (loading) {
        return (
            <div className="analytics-container">
                <div className="loading">Загрузка данных...</div>
            </div>
        );
    }

    return (
        <div className="analytics-container">
            <div className="analytics-header">
                <h1>
                    <span className="material-icons">analytics</span>
                    Аналитика кандидатов
                </h1>
                <button className="back-btn" onClick={onBack}>
                    <span className="material-icons">arrow_back</span>
                    Назад к кандидатам
                </button>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">
                        <span className="material-icons">people</span>
                    </div>
                    <div className="stat-value">{summary?.totalCandidates || 0}</div>
                    <div className="stat-label">Всего кандидатов</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">
                        <span className="material-icons">attach_money</span>
                    </div>
                    <div className="stat-value">{formatSalary(summary?.avgSalary || 0)}</div>
                    <div className="stat-label">Средняя ЗП</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">
                        <span className="material-icons">trending_up</span>
                    </div>
                    <div className="stat-value">{formatSalary(summary?.maxSalary || 0)}</div>
                    <div className="stat-label">Макс. ЗП</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">
                        <span className="material-icons">trending_down</span>
                    </div>
                    <div className="stat-value">{formatSalary(summary?.minSalary || 0)}</div>
                    <div className="stat-label">Мин. ЗП</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">
                        <span className="material-icons">schedule</span>
                    </div>
                    <div className="stat-value">{summary?.avgExperience || 0} лет</div>
                    <div className="stat-label">Средний опыт</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">
                        <span className="material-icons">emoji_events</span>
                    </div>
                    <div className="stat-value">{summary?.maxExperience || 0} лет</div>
                    <div className="stat-label">Макс. опыт</div>
                </div>
            </div>

            <div className="charts-grid">
                <div className="stats-card">
                    <h2>
                        <span className="material-icons">attach_money</span>
                        Топ-10 кандидатов по желаемой ЗП
                    </h2>
                    <div className="stats-list">
                        {topSalary.map((c, index) => (
                            <div key={c.id} className="stats-item">
                                <span className="stats-label">{index + 1}. {c.fullName}</span>
                                <span className="stats-value">{formatSalary(c.desiredSalary)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="stats-card">
                    <h2>
                        <span className="material-icons">work_history</span>
                        Топ-10 кандидатов по годам опыта
                    </h2>
                    <div className="stats-list">
                        {topExperience.map((c, index) => (
                            <div key={c.id} className="stats-item">
                                <span className="stats-label">{index + 1}. {c.fullName}</span>
                                <span className="stats-value">{c.experienceYears} лет</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="stats-card">
                    <h2>
                        <span className="material-icons">pie_chart</span>
                        Распределение по уровню опыта
                    </h2>
                    <div className="stats-list">
                        {summary?.experienceDistribution?.map((item, index) => (
                            <div key={index} className="stats-item">
                                <span className="stats-label">{item.range}</span>
                                <span className="stats-value">{item.count} чел.</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="stats-card">
                    <h2>
                        <span className="material-icons">bar_chart</span>
                        Распределение по желаемой ЗП
                    </h2>
                    <div className="stats-list">
                        {summary?.salaryDistribution?.map((item, index) => (
                            <div key={index} className="stats-item">
                                <span className="stats-label">{item.range}</span>
                                <span className="stats-value">{item.count} чел.</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CandidateStats;