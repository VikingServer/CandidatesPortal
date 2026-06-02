import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './Candidates.css';
import CandidateStats from '../CandidateStats/CandidateStats';

const initialFormData = {
    fullName: '',
    birthDate: '',
    experienceYears: 0,
    desiredSalary: '',
    email: '',
};

const Candidates = ({ onLogout }) => {
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [showAnalytics, setShowAnalytics] = useState(false);
    const [pageMessage, setPageMessage] = useState({text: '', type: ''});

    const [modalMessage, setModalMessage] = useState({ text: '', type: ''});

    const [formData, setFormData] = useState(initialFormData);

    const loadCandidates = useCallback(async () => {
        try {
            const response = await axios.get('/api/candidates');
            setCandidates(response.data);
        } catch (error) {
            console.error('Ошибка загрузки кандидатов:', error);
            setPageMessage({
                text: 'Ошибка загрузки кандидатов',
                type: 'error',
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const response = await axios.get('/api/candidates');

                if (isMounted) {
                    setCandidates(response.data);
                    setLoading(false);
                }
            } catch (error) {
                console.error('Ошибка загрузки:', error);
                if (isMounted) {
                    setPageMessage({ text: 'Ошибка загрузки кандидатов', type: 'error' });
                    setLoading(false);
                }
            }
        };

        fetchData();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (fieldErrors[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const errors = {};

        if (!formData.fullName.trim()) {
            errors.fullName = 'ФИО обязательно для заполнения';
        }else if (formData.fullName.trim().split(' ').length < 2) {
            errors.fullName = 'Введите полное ФИО (Имя и Фамилию)';
        }

        if (formData.birthDate) {
            const birthDate = new Date(formData.birthDate);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();

            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            if (age < 16) {
                errors.birthDate = `Кандидат должен быть старше 16 лет (сейчас ${age} лет)`;
            }
        }

        const salary = parseFloat(formData.desiredSalary);

        if (isNaN(salary) || salary <= 0) {
            errors.desiredSalary = 'Укажите желаемую зарплату';
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const openModal = () => {
        setFormData(initialFormData);
        setFieldErrors({});
        setModalMessage({text: '',type: '',});

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setFieldErrors({});
        setModalMessage({text: '',type: '',});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            const newCandidate = {
                fullName: formData.fullName.trim(),
                birthDate: formData.birthDate || new Date().toISOString().split('T')[0],
                experienceYears: parseInt(formData.experienceYears, 10) || 0,
                desiredSalary: parseFloat(formData.desiredSalary) || 0,
                email: formData.email.trim() || null,
            };

            const response = await axios.post('/api/candidates', newCandidate);

            if (response.status === 201) {
                setModalMessage({text: 'Кандидат успешно добавлен',type: 'success',});

                await loadCandidates();

                setTimeout(() => {
                    closeModal();
                }, 1500);
            }
        } catch (error) {
            console.error('Ошибка добавления кандидата:', error);

            setModalMessage({
                text: 'Ошибка при добавлении кандидата',
                type: 'error',
            });
        }
    };

    const handleDelete = async (id, fullName) => {
        const confirmed = window.confirm(
            `Удалить кандидата "${fullName}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await axios.delete(`/api/candidates/${id}`);

            setPageMessage({
                text: 'Кандидат удалён',
                type: 'success',
            });

            await loadCandidates();

            setTimeout(() => {
                setPageMessage({
                    text: '',
                    type: '',
                });
            }, 3000);
        } catch (error) {
            console.error('Ошибка удаления кандидата:', error);

            setPageMessage({
                text: 'Ошибка при удалении кандидата',
                type: 'error',
            });
        }
    };

    const goToAnalytics = () => {
        setShowAnalytics(true);
    };

    if (showAnalytics) {
        return <CandidateStats onBack={() => setShowAnalytics(false)} />;
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ru-RU');
    };

    const calculateAge = (birthDate) => {
        const birth = new Date(birthDate);
        const today = new Date();

        let age =
            today.getFullYear() - birth.getFullYear();

        const monthDiff =
            today.getMonth() - birth.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }

        return age;
    };

    const formatSalary = (salary) => {
        return (
            new Intl.NumberFormat('ru-RU').format(salary) +
            ' ₽'
        );
    };

    if (loading) {

        return (
            <div className="candidates-container">
                <div className="loading">
                    Загрузка...
                </div>
            </div>
        );
    }

    return (
        <div className="candidates-container">
            <div className="candidates-header">
                <h1>Управление кандидатами</h1>
                <div className="header-buttons">
                    <button className="analytics-btn" onClick={goToAnalytics}>
                        <span className="material-icons">analytics</span>
                        Аналитика
                    </button>
                    <button className="add-btn" onClick={openModal}>
                        <span className="material-icons">person_add</span>
                        Добавить кандидата
                    </button>
                    <button className="logout-btn-header" onClick={onLogout}>
                        <span className="material-icons">logout</span>
                        Выйти
                    </button>
                </div>
            </div>

            {pageMessage.text && (
                <div
                    className={`message ${pageMessage.type}`}
                >
                    {pageMessage.text}
                </div>
            )}

            <div className="candidates-table-wrapper">
                <table className="candidates-table">
                    <thead>
                        <tr>
                            <th>ФИО</th>
                            <th>Дата рождения</th>
                            <th>Возраст</th>
                            <th>Опыт</th>
                            <th>Желаемая ЗП</th>
                            <th>Email</th>
                            <th>Действия</th>
                        </tr>
                    </thead>

                    <tbody>
                        {candidates.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="7"
                                    className="no-data"
                                >
                                    Нет данных
                                </td>
                            </tr>
                        ) : (
                            candidates.map((candidate) => (
                                <tr key={candidate.id}>
                                    <td>
                                        {candidate.fullName}
                                    </td>

                                    <td>
                                        {formatDate(
                                            candidate.birthDate
                                        )}
                                    </td>

                                    <td>
                                        {calculateAge(
                                            candidate.birthDate
                                        )}{' '}
                                        лет
                                    </td>

                                    <td>
                                        {
                                            candidate.experienceYears
                                        }{' '}
                                        лет
                                    </td>

                                    <td className="salary">
                                        {formatSalary(
                                            candidate.desiredSalary
                                        )}
                                    </td>

                                    <td>
                                        {candidate.email ||
                                            '—'}
                                    </td>

                                    <td>
                                        <button
                                            className="delete-btn"
                                            onClick={() =>
                                                handleDelete(
                                                    candidate.id,
                                                    candidate.fullName
                                                )
                                            }
                                        >
                                            <span className="material-icons-outlined"></span>
                                            🗑️
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Новый кандидат</h2>
                            <button className="modal-close" onClick={closeModal}>✕</button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>ФИО *</label>

                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    placeholder="Иванов Иван Иванович"
                                    className={fieldErrors.fullName ? 'input-error' : ''}
                                />
                                {fieldErrors.fullName && (
                                    <div className="field-error">{fieldErrors.fullName}</div>
                                )}
                            </div>

                            <div className="form-group">
                                <label>
                                    Дата рождения *
                                </label>

                                <input
                                    type="date"
                                    name="birthDate"
                                    value={formData.birthDate}
                                    onChange={handleInputChange}
                                    max={new Date().toISOString().split('T')[0]}
                                    className={fieldErrors.birthDate ? 'input-error' : ''}
                                />
                                {fieldErrors.birthDate && (
                                    <div className="field-error">{fieldErrors.birthDate}</div>
                                )}
                            </div>

                            <div className="form-group">
                                <label>
                                    Опыт (лет) *
                                </label>

                                <input
                                    type="number"
                                    name="experienceYears"
                                    value={formData.experienceYears}
                                    onChange={handleInputChange}
                                    min="0"
                                    max="50"
                                    className={fieldErrors.experienceYears ? 'input-error' : ''}
                                    required
                                />
                                {fieldErrors.experienceYears && (
                                    <div className="field-error">{fieldErrors.experienceYears}</div>
                                )}
                            </div>

                            <div className="form-group">
                                <label>
                                    Желаемая ЗП *
                                </label>

                                <input
                                    type="number"
                                    name="desiredSalary"
                                    value={formData.desiredSalary}
                                    onChange={handleInputChange}
                                    className={fieldErrors.desiredSalary ? 'input-error' : ''}
                                    required
                                />
                                {fieldErrors.desiredSalary && (
                                    <div className="field-error">{fieldErrors.desiredSalary}</div>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Email</label>

                                <input
                                    type="email"
                                    name="email"
                                    value={
                                        formData.email
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    placeholder="ivanov@example.com"
                                />
                            </div>

                            {modalMessage.text && (
                                <div className={`modal-message ${modalMessage.type}`}>
                                    {modalMessage.text}
                                </div>
                            )}

                            <div className="form-buttons">
                                <button type="submit" className="submit-btn">
                                    Сохранить
                                </button>
                                <button type="button" className="cancel-btn" onClick={closeModal}>
                                    Отмена
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Candidates;