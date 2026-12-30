import { useState, FormEvent } from 'react';
import { Credentials } from '../../types/chat';
import { DEFAULT_API_URL } from '../../api/greenApi';
import styles from './styles.module.css';

interface AuthFormProps {
  onLogin: (creds: Credentials) => void;
}

export function AuthForm({ onLogin }: AuthFormProps) {
  const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
  const [idInstance, setIdInstance] = useState('');
  const [apiTokenInstance, setApiTokenInstance] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!idInstance.trim() || !apiTokenInstance.trim()) return;

    onLogin({
      apiUrl: apiUrl.trim() || DEFAULT_API_URL,
      idInstance: idInstance.trim(),
      apiTokenInstance: apiTokenInstance.trim(),
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h2 className={styles.title}>Вход в MAX (GREEN-API)</h2>
        <label className={styles.field}>
          API URL
          <input
            className={styles.input}
            type="url"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            placeholder={DEFAULT_API_URL}
            required
          />
        </label>
        <label className={styles.field}>
          idInstance
          <input
            className={styles.input}
            type="text"
            value={idInstance}
            onChange={(e) => setIdInstance(e.target.value)}
            placeholder="Например: 1101800001"
            required
          />
        </label>
        <label className={styles.field}>
          apiTokenInstance
          <input
            className={styles.input}
            type="password"
            value={apiTokenInstance}
            onChange={(e) => setApiTokenInstance(e.target.value)}
            placeholder="Ваш токен инстанса"
            required
          />
        </label>
        <button className={styles.submitBtn} type="submit">
          Войти
        </button>
      </form>
    </div>
  );
}
