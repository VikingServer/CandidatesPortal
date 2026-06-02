import { useState } from 'react';
import axios from 'axios';
import './Login.css';

const Login = ({ onLoginSuccess }) => {
    const [formData, setFormData] = useState({login: '', password: ''});
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (message.text) {
            setMessage({ text: '', type: '' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.login.trim() || !formData.password.trim()) {
            setMessage({text: 'Пожалуйста, заполните все поля', type: 'error'});

            return;
        }

        setIsLoading(true);

        try {
            const response = await axios.post('/api/auth/login', {
                login: formData.login,
                password: formData.password
            });

            if (response.data.success) {
                setMessage({text: 'Вход выполнен успешно! Перенаправление...', type: 'success'});

                localStorage.setItem('userId', response.data.userId);
                localStorage.setItem('userLogin', formData.login);

                setTimeout(() => {
                    if (onLoginSuccess) {
                        onLoginSuccess(response.data.userId);
                    }
                }, 1500);
            }
        } catch (error) {
            console.error('Ошибка входа:', error);
            if (error.response && error.response.status === 401) {
                setMessage({text: 'Неверный логин или пароль', type: 'error'});
            }
            else {
                setMessage({text: 'Ошибка сервера. Попробуйте позже.', type: 'error'});
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h1>Добро пожаловать</h1>
                    <p>Войдите в систему оценки кандидатов</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="input-group">
                        <label htmlFor="login">Логин</label>
                        <input
                            type="text"
                            id="login"
                            name="login"
                            value={formData.login}
                            onChange={handleChange}
                            placeholder="Введите ваш логин"
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Пароль</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Введите ваш пароль"
                        />
                    </div>

                    {message.text && (
                        <div className={`message ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Вход...' : 'Войти'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;