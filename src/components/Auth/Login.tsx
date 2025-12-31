
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const { login, register: registerUser, user } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(yup.object({
      username: yup.string().required('Username is required'),
      password: yup.string().when('$isRegister', {
        is: false,
        then: (schema) => schema.required('Password is required'),
        otherwise: (schema) => schema.notRequired(),
      }),
      email: yup.string().when('$isRegister', {
        is: true,
        then: (schema) => schema.email('Invalid email').required('Email is required'),
        otherwise: (schema) => schema.notRequired(),
      }),
    })),
  });

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const onSubmit = async (data: any) => {
    try {
      setError('');
      if (isRegister) {
        await registerUser({ username: data.username, email: data.email });
      } else {
        await login(data.username, data.password);
      }
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    }
  };

  const toggleForm = () => {
    setIsRegister(!isRegister);
    setError('');
    reset();
  };


  const getErrorMessage = (field: any) => {
    return field?.message || '';
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
        <p className="auth-sub">
          {isRegister 
            ? 'Join to start tracking your finances' 
            : 'Sign in to access your dashboard'
          }
        </p>

        {error && (
          <div className="auth-error">{error}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="input-group">
            <label>Username</label>
            <input 
              placeholder="e.g. admin" 
              {...register('username')} 
            />
            {errors.username && (
              <small>{getErrorMessage(errors.username)}</small>
            )}
          </div>

          {!isRegister && (
            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                placeholder="Enter your password" 
                {...register('password')} 
              />
              {errors.password && (
                <small>{getErrorMessage(errors.password)}</small>
              )}
            </div>
          )}

          {isRegister && (
            <div className="input-group">
              <label>Email</label>
              <input 
                type="email" 
                placeholder="user@example.com" 
                {...register('email')} 
              />
              {errors.email && (
                <small>{getErrorMessage(errors.email)}</small>
              )}
            </div>
          )}

          <button type="submit" className="btn auth-btn">
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <button
          className="ghost-btn"
          type="button"
          onClick={toggleForm}
        >
          {isRegister 
            ? 'Already have an account? Sign In' 
            : "Don't have an account? Create one"
          }
        </button>

        {!isRegister && (
          <p className="auth-hint">
            Demo: <strong>admin</strong> / <strong>123</strong>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
